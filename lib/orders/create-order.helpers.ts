import { normalizeIncentiveCode } from '@/lib/incentives/policy';
import { type AppliedIncentive, type CreateOrderRouteDeps, type IdempotentOrderSnapshot } from '@/lib/orders/create-order.types';

export function parsePositiveInt(value: string | null, fallback: number, max?: number) {
  const parsed = Number.parseInt(value ?? '', 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return typeof max === 'number' ? Math.min(parsed, max) : parsed;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(2, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BK${dateStr}${rand}`;
}

export function buildOrderSuccessData(args: {
  order: {
    id: string;
    orderNumber: string;
    orderItems: Array<{
      productId: string;
      name: string;
      price: number;
      quantity: number;
      subtotal: number;
    }>;
  };
  orderNumber: string;
  paymentUrl: string | null;
  paymentError?: string;
  appliedIncentives: AppliedIncentive[];
}) {
  return {
    order: { ...args.order, orderNumber: args.orderNumber },
    paymentUrl: args.paymentUrl,
    ...(args.paymentError ? { paymentError: args.paymentError } : {}),
    appliedIncentive: args.appliedIncentives.length > 0
      ? {
          code: args.appliedIncentives[0].code,
          type: args.appliedIncentives[0].type,
          discount: args.appliedIncentives[0].discount,
        }
      : null,
    appliedIncentives: args.appliedIncentives.map((incentive) => ({
      code: incentive.code,
      type: incentive.type,
      discount: incentive.discount,
    })),
  };
}


/**
 * A gateway init that throws (network error, timeout, malformed reply) is a
 * failed init like any other, so the caller cancels the order instead of
 * leaving it PENDING with its stock and coupons held.
 */
export async function settleGatewayInit(
  init: () => Promise<{ payUrl: string } | { error: string }>,
): Promise<{ payUrl: string } | { error: string }> {
  try {
    return await init();
  } catch (error) {
    console.error('Payment gateway init error:', error);
    return { error: 'Cổng thanh toán đang bận. Vui lòng thử lại.' };
  }
}

export function resolveNormalizedIncentiveCodes(args: {
  incentiveCodeInput: unknown;
  incentiveCodesInput: unknown;
}): { codes: string[]; error?: string } {
  const normalizedSingle = normalizeIncentiveCode(args.incentiveCodeInput);
  if (normalizedSingle === '') {
    return {
      codes: [],
      error: 'Mã ưu đãi không hợp lệ. Vui lòng nhập mã.',
    };
  }

  const codes: string[] = [];
  if (Array.isArray(args.incentiveCodesInput)) {
    for (const value of args.incentiveCodesInput) {
      const normalized = normalizeIncentiveCode(value);
      if (normalized === '') {
        return {
          codes: [],
          error: 'Có mã ưu đãi không hợp lệ.',
        };
      }
      if (normalized) {
        codes.push(normalized);
      }
    }
  }

  if (normalizedSingle) {
    codes.push(normalizedSingle);
  }

  const uniqueCodes = Array.from(new Set(codes));
  if (uniqueCodes.length > 5) {
    return {
      codes: [],
      error: 'Tối đa 5 mã ưu đãi cho mỗi đơn.',
    };
  }

  return { codes: uniqueCodes };
}

/**
 * Creates the gateway link for an order. A failed init cancels the order
 * (releasing its stock and coupons); a created link is stored so an
 * idempotent replay can hand out the same link — MoMo refuses a second
 * create for the same orderId.
 */
export async function startOnlinePayment(
  deps: CreateOrderRouteDeps,
  args: {
    order: { id: string; orderNumber: string };
    provider: 'MOMO' | 'VNPAY';
    amount: number;
    /** False on a replay whose payment row already exists. */
    createRecord: boolean;
  },
): Promise<{ paymentUrl: string | null; paymentError?: string }> {
  const { order, provider, amount } = args;
  const appUrl = deps.getAppUrl();
  const result = await settleGatewayInit(async () => {
    if (args.createRecord) {
      await deps.createPaymentRecord({ orderId: order.id, provider, amount });
    }
    const description = `Thanh toán đơn hàng #${order.orderNumber}`;
    return provider === 'MOMO'
      ? deps.createMoMoPayment({
          orderId: order.id,
          orderNumber: order.orderNumber,
          amount,
          orderInfo: description,
          redirectUrl: `${appUrl}/checkout/success?order=${order.orderNumber}`,
          ipnUrl: `${appUrl}/api/payment/momo/callback`,
        })
      : deps.createVNPayPayment({
          orderId: order.id,
          orderNumber: order.orderNumber,
          amount,
          description,
          redirectUrl: `${appUrl}/api/payment/vnpay/callback`,
        });
  });

  if ('error' in result) {
    try {
      await deps.handlePaymentInitFailure({
        orderId: order.id,
        provider,
        reason: 'PAYMENT_INIT_FAILED',
      });
    } catch (cleanupError) {
      console.error(`${provider} payment init failure cleanup error:`, cleanupError);
    }
    return { paymentUrl: null, paymentError: result.error };
  }

  try {
    await deps.savePaymentUrl({ orderId: order.id, payUrl: result.payUrl });
  } catch (error) {
    // The customer still gets the link now; only a later replay loses it.
    console.error(`${provider} payment URL save error:`, error);
  }
  return { paymentUrl: result.payUrl };
}

/** A key belongs to whoever created the order with it. */
export function respondToRetry(
  deps: CreateOrderRouteDeps,
  existing: IdempotentOrderSnapshot,
  user: { id: string } | null,
) {
  if ((existing.userId ?? null) !== (user?.id ?? null)) {
    return Promise.resolve({
      status: 409,
      body: {
        success: false,
        error: 'Yêu cầu đã được xử lý cho đơn hàng khác. Vui lòng thử lại.',
      },
    });
  }
  return replayIdempotentOrder(deps, existing);
}

/**
 * Answers a retried create with the order the first attempt made, so a
 * request that timed out client-side never produces a second order.
 */
export async function replayIdempotentOrder(
  deps: CreateOrderRouteDeps,
  existing: IdempotentOrderSnapshot,
) {
  let payment: { paymentUrl: string | null; paymentError?: string } = {
    paymentUrl: null,
  };
  const provider =
    existing.paymentMethod === 'MOMO' || existing.paymentMethod === 'VNPAY'
      ? existing.paymentMethod
      : null;

  if (existing.status === 'CANCELLED') {
    // Typically the first attempt's payment init failed and cancelled it.
    payment = {
      paymentUrl: null,
      paymentError: 'This order was cancelled. Please place a new order.',
    };
  } else if (provider && existing.payment?.status === 'PENDING' && existing.payment.payUrl) {
    payment = { paymentUrl: existing.payment.payUrl };
  } else if (provider && (!existing.payment || existing.payment.status === 'PENDING')) {
    // The first attempt died before its gateway link was stored.
    payment = await startOnlinePayment(deps, {
      order: { id: existing.id, orderNumber: existing.orderNumber },
      provider,
      amount: Math.round(existing.total),
      createRecord: !existing.payment,
    });
  }

  return {
    status: 200,
    body: {
      success: true,
      data: {
        ...buildOrderSuccessData({
          order: {
            id: existing.id,
            orderNumber: existing.orderNumber,
            orderItems: existing.orderItems,
          },
          orderNumber: existing.orderNumber,
          paymentUrl: payment.paymentUrl,
          paymentError: payment.paymentError,
          appliedIncentives: [],
        }),
        replayed: true,
      },
    },
  };
}

