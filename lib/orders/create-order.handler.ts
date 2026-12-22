import { NextRequest } from 'next/server';
import { validateEmail } from '@/lib/rate-limit';
import { normalizeVnPhone } from '@/lib/orders/customer-contact';
import { getDiscountPercentForLevel } from '@/lib/membership/rules';
import { evaluateIncentiveEligibility, incentiveFailureMessage } from '@/lib/incentives/policy';
import { INCENTIVE_PER_USER_LIMIT_REACHED, INCENTIVE_USAGE_LIMIT_REACHED } from '@/lib/incentives/redemption-lifecycle';
import { OUT_OF_STOCK, sumQuantitiesBy, type StockDecrement } from '@/lib/orders/stock';
import { Prisma } from '@prisma/client';
import { type CreateOrderPayload, type AppliedIncentive, type CreateOrderRouteDeps } from '@/lib/orders/create-order.types';
import { VALID_PAYMENT_METHODS, VN_PHONE_REGEX, IDEMPOTENCY_KEY_REGEX } from '@/lib/orders/create-order.constants';
import { generateOrderNumber, buildOrderSuccessData, resolveNormalizedIncentiveCodes, startOnlinePayment, respondToRetry } from '@/lib/orders/create-order.helpers';
import { createOrderDeps } from '@/lib/orders/create-order.deps';

/**
 * Explicit so the response keeps the same shape the handler had when it was
 * inferred inside route.ts (error/data are optional on each branch).
 */
export type CreateOrderResult = {
  status: number;
  body:
    | { success: boolean; error: string; data?: undefined }
    | {
        success: boolean;
        data: ReturnType<typeof buildOrderSuccessData> & { replayed?: boolean };
        error?: undefined;
      };
};

export async function handleCreateOrderRequest(
  body: unknown,
  deps: CreateOrderRouteDeps = createOrderDeps,
  request?: NextRequest,
  idempotencyKey?: string | null,
): Promise<CreateOrderResult> {
  if (!body || typeof body !== 'object') {
    return {
      status: 400,
      body: { success: false, error: 'Thiếu trường bắt buộc' },
    };
  }

  if (idempotencyKey != null && !IDEMPOTENCY_KEY_REGEX.test(idempotencyKey)) {
    return {
      status: 400,
      body: { success: false, error: 'Mã chống gửi trùng không hợp lệ' },
    };
  }

  const user = await deps.getCurrentUser(request);

  // Replay before any validation: the first attempt already took the stock,
  // so re-checking it could wrongly reject that attempt's own retry.
  if (idempotencyKey) {
    const existing = await deps.findOrderByIdempotencyKey(idempotencyKey);
    if (existing) return respondToRetry(deps, existing, user);
  }

  const payload = body as CreateOrderPayload;
  const {
    customerName,
    customerPhone,
    customerEmail,
    customerAddress,
    paymentMethod,
    deliveryMethod,
    items,
    incentiveCode: incentiveCodeInput,
    incentiveCodes: incentiveCodesInput,
    pickupDate: pickupDateInput,
    addressId,
  } = payload;

  if (!customerName || !customerPhone || !paymentMethod || !items?.length) {
    return {
      status: 400,
      body: { success: false, error: 'Thiếu trường bắt buộc' },
    };
  }

  const cleanPhone = normalizeVnPhone(customerPhone);
  if (!VN_PHONE_REGEX.test(cleanPhone)) {
    return {
      status: 400,
      body: { success: false, error: 'Số điện thoại không hợp lệ' },
    };
  }

  // The address receives the order emails, so it must be exactly one valid
  // recipient — no lists or display-name syntax.
  let orderEmail: string | null = null;
  if (customerEmail !== undefined && customerEmail !== null && customerEmail !== '') {
    const emailCheck =
      typeof customerEmail === 'string' && !/[,;<>"]/.test(customerEmail)
        ? validateEmail(customerEmail.trim())
        : { valid: false as const };
    if (!emailCheck.valid || !emailCheck.normalized) {
      return {
        status: 400,
        body: { success: false, error: 'Email không hợp lệ' },
      };
    }
    orderEmail = emailCheck.normalized;
  }

  if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
    return {
      status: 400,
      body: { success: false, error: 'Phương thức thanh toán không hợp lệ' },
    };
  }

  // Bank transfer was dropped from checkout: no account details are shown
  // and nobody confirms the money, so such an order would only expire.
  // BANK_TRANSFER stays a valid value for orders placed before.
  if (paymentMethod === 'BANK_TRANSFER') {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Tiệm không còn nhận chuyển khoản. Vui lòng chọn tiền mặt, MoMo hoặc VNPay.',
      },
    };
  }

  if (
    deliveryMethod !== undefined &&
    deliveryMethod !== 'pickup' &&
    deliveryMethod !== 'delivery'
  ) {
    return {
      status: 400,
      body: { success: false, error: 'Phương thức nhận hàng không hợp lệ' },
    };
  }

  for (const item of items) {
    if (!item.productId || !item.name || !item.price || !item.quantity) {
      return {
        status: 400,
        body: { success: false, error: 'Dữ liệu món không hợp lệ' },
      };
    }
    if (item.quantity < 1 || item.quantity > 100) {
      return {
        status: 400,
        body: { success: false, error: 'Số lượng món không hợp lệ' },
      };
    }
    if (
      (typeof item.message === 'string' ? item.message.trim() : '').length > 200
    ) {
      return {
        status: 400,
        body: { success: false, error: 'Ghi chú món không hợp lệ' },
      };
    }
  }

  let pickupDate: Date | null = null;
  if (pickupDateInput) {
    const parsedPickupDate = new Date(pickupDateInput);
    if (Number.isNaN(parsedPickupDate.getTime())) {
      return {
        status: 400,
        body: { success: false, error: 'Ngày nhận không hợp lệ' },
      };
    }
    pickupDate = parsedPickupDate;
  }

  const normalizedIncentiveCodesResult = resolveNormalizedIncentiveCodes({
    incentiveCodeInput,
    incentiveCodesInput,
  });
  if (normalizedIncentiveCodesResult.error) {
    return {
      status: 400,
      body: {
        success: false,
        error: normalizedIncentiveCodesResult.error,
      },
    };
  }
  const normalizedIncentiveCodes = normalizedIncentiveCodesResult.codes;

  const products = await deps.findProducts(items.map((i) => i.productId!));
  const productMap = new Map(products.map((p) => [p.id, p]));

  for (const item of items) {
    const product = productMap.get(item.productId!);
    if (!product) {
      return {
        status: 400,
        body: {
          success: false,
          error: `Sản phẩm "${item.name}" hiện không khả dụng`,
        },
      };
    }
  }

  const variantIds = Array.from(
    new Set(
      items
        .map((item) => item.variantId)
        .filter((id): id is string => Boolean(id)),
    ),
  );
  const variantMap = new Map<
    string,
    { id: string; productId: string; name: string; price: number; stock: number }
  >();
  if (variantIds.length > 0) {
    const variants = await deps.findVariants(variantIds);
    for (const variant of variants) {
      variantMap.set(variant.id, variant);
    }
  }

  for (const item of items) {
    if (!item.variantId) continue;
    const variant = variantMap.get(item.variantId);
    if (!variant || variant.productId !== item.productId) {
      return {
        status: 400,
        body: {
          success: false,
          error: `Selected variant for "${item.name}" is not available`,
        },
      };
    }
  }

  // Stock is checked on totals across lines: two variants of one product are
  // separate lines drawing on the same product stock.
  const stockLines = items.map((item) => ({
    productId: item.productId!,
    variantId: item.variantId || null,
    quantity: item.quantity!,
  }));
  const stockDecrements: StockDecrement[] = [];
  for (const [productId, quantity] of sumQuantitiesBy(
    stockLines,
    (line) => line.productId,
  )) {
    const product = productMap.get(productId)!;
    const enforce = product.trackStock !== false;
    if (enforce && product.stock < quantity) {
      return {
        status: 400,
        body: {
          success: false,
          error: `"${product.name}" is out of stock (available: ${product.stock})`,
        },
      };
    }
    stockDecrements.push({ kind: 'product', id: productId, quantity, enforce });
  }
  for (const [variantId, quantity] of sumQuantitiesBy(
    stockLines,
    (line) => line.variantId,
  )) {
    const variant = variantMap.get(variantId)!;
    const product = productMap.get(variant.productId)!;
    const enforce = product.trackStock !== false;
    if (enforce && variant.stock < quantity) {
      return {
        status: 400,
        body: {
          success: false,
          error: `Variant "${product.name}" is not available`,
        },
      };
    }
    stockDecrements.push({ kind: 'variant', id: variantId, quantity, enforce });
  }

  let addressSnapshot: string | null = null;
  if (addressId) {
    if (!user) {
      return {
        status: 400,
        body: { success: false, error: 'Địa chỉ không hợp lệ' },
      };
    }
    const address = await deps.findUserAddress(user.id, addressId);
    if (!address) {
      return {
        status: 400,
        body: { success: false, error: 'Địa chỉ không hợp lệ' },
      };
    }
    addressSnapshot = `${address.street}, ${address.ward}, ${address.district}, ${address.province}`;
  }

  const orderItems = items.map((item) => {
    const product = productMap.get(item.productId!)!;
    const variant = item.variantId ? variantMap.get(item.variantId) : undefined;
    const price = variant ? variant.price : Number(product.price);
    const name = variant ? `${product.name} - ${variant.name}` : product.name;
    return {
      productId: item.productId!,
      variantId: item.variantId || null,
      name,
      price,
      quantity: item.quantity!,
      subtotal: price * item.quantity!,
      message: (typeof item.message === 'string' ? item.message.trim() : '') || null,
      categoryIds: product.categoryIds,
    };
  });

  const subtotal = orderItems.reduce((sum, i) => sum + i.subtotal, 0);
  const membershipConfig = await deps.getMembershipConfig();
  const membershipDiscountPercent = user
    ? getDiscountPercentForLevel(membershipConfig, user.memberLevel)
    : 0;
  const membershipDiscount = Math.round(
    subtotal * (membershipDiscountPercent / 100),
  );

  let couponDiscount = 0;
  const appliedIncentives: AppliedIncentive[] = [];
  const cartItemsForEligibility = orderItems.map((item) => ({
    productId: item.productId,
    lineSubtotal: item.subtotal,
    categoryIds: item.categoryIds,
  }));
  const ignoreMembershipConflict = normalizedIncentiveCodes.length >= 1;

  for (const code of normalizedIncentiveCodes) {
    const incentive = await deps.findIncentiveByCode(code, {
      id: user?.id ?? null,
      memberLevel: user?.memberLevel ?? null,
    });

    if (!incentive) {
      return {
        status: 400,
        body: {
          success: false,
          error: `Incentive code "${code}" is invalid or inactive.`,
        },
      };
    }

    const userCommittedUsageCount = user?.id
      ? await deps.countUserCommittedIncentiveUsage(incentive.id, user.id)
      : 0;

    const evaluation = evaluateIncentiveEligibility({
      incentive,
      now: deps.now(),
      user: {
        id: user?.id ?? null,
        memberLevel: user?.memberLevel ?? null,
      },
      cartSubtotal: subtotal,
      cartItems: cartItemsForEligibility,
      membershipDiscount,
      userCommittedUsageCount,
      ignoreMembershipConflict,
    });

    if (!evaluation.ok) {
      return {
        status: 400,
        body: {
          success: false,
          error: incentiveFailureMessage(incentive, evaluation),
        },
      };
    }

    const remainingDiscountBudget = Math.max(
      subtotal - membershipDiscount - couponDiscount,
      0,
    );
    const appliedDiscount = Math.min(evaluation.discount, remainingDiscountBudget);
    if (appliedDiscount <= 0) {
      return {
        status: 400,
        body: {
          success: false,
          error: `Incentive code "${code}" does not provide additional discount.`,
        },
      };
    }

    couponDiscount += appliedDiscount;
    appliedIncentives.push({
      couponId: incentive.id,
      code,
      type: incentive.type,
      usageLimit: incentive.usageLimit,
      perUserLimit: incentive.perUserLimit,
      discount: appliedDiscount,
    });
  }

  const finalDiscount = membershipDiscount + couponDiscount;

  const deliveryAddress =
    addressSnapshot ?? (customerAddress?.trim() || null);
  // Only an explicit 'delivery' pays the fee — the same rule as
  // /api/incentives/preview. Clients that omit deliveryMethod were shown a
  // fee-less preview, so charging a fee here would exceed the displayed total.
  const isDelivery = deliveryMethod === 'delivery';
  const deliverySettings = await deps.getDeliverySettings();
  let deliveryFee = 0;
  if (isDelivery) {
    deliveryFee =
      deliverySettings.freeDeliveryThreshold > 0 &&
      subtotal >= deliverySettings.freeDeliveryThreshold
        ? 0
        : deliverySettings.deliveryFee;
  }

  const total = subtotal + deliveryFee - finalDiscount;

  if (total <= 0) {
    return {
      status: 400,
      body: { success: false, error: 'Tổng tiền đơn hàng không hợp lệ' },
    };
  }

  const totalInt = Math.round(total);
  const orderNumber = generateOrderNumber();
  const persistableOrderItems = orderItems.map((item) => ({
    productId: item.productId,
    variantId: item.variantId,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
    subtotal: item.subtotal,
    message: item.message,
  }));
  let order: Awaited<ReturnType<CreateOrderRouteDeps['createOrderWithItems']>>;
  try {
    order = await deps.createOrderWithItems({
      orderNumber,
      userId: user?.id || null,
      customerName,
      customerPhone: cleanPhone,
      customerEmail: orderEmail || user?.email || null,
      customerAddress: deliveryAddress,
      pickupDate,
      subtotal,
      deliveryFee,
      discount: finalDiscount,
      total,
      paymentMethod,
      idempotencyKey: idempotencyKey || null,
      appliedIncentives,
      appliedIncentive: appliedIncentives[0] ?? null,
      orderItems: persistableOrderItems,
      stockDecrements,
    });
  } catch (error) {
    // A concurrent request with the same key won the race on the unique
    // index; this one rolled back, so answer with the winner's order.
    if (
      idempotencyKey &&
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const existing = await deps.findOrderByIdempotencyKey(idempotencyKey);
      if (existing) return respondToRetry(deps, existing, user);
    }
    // A concurrent order took the stock between the check above and the
    // transaction.
    if (error instanceof Error && error.message === OUT_OF_STOCK) {
      return {
        status: 400,
        body: {
          success: false,
          error: 'Có món vừa hết hàng. Vui lòng kiểm tra lại giỏ hàng.',
        },
      };
    }
    if (
      error instanceof Error &&
      error.message === INCENTIVE_USAGE_LIMIT_REACHED &&
      appliedIncentives.length > 0
    ) {
      return {
        status: 400,
        body: {
          success: false,
          error:
            'Incentive code is no longer available. Please try another code.',
        },
      };
    }
    if (
      error instanceof Error &&
      error.message === INCENTIVE_PER_USER_LIMIT_REACHED &&
      appliedIncentives.length > 0
    ) {
      return {
        status: 400,
        body: {
          success: false,
          error:
            'Incentive code has reached your personal usage limit. Please try another code.',
        },
      };
    }

    throw error;
  }

  const appUrl = deps.getAppUrl();
  const orderStatus = 'PENDING';
  if (deps.dispatchNotificationEvent) {
    void deps
      .dispatchNotificationEvent({
        eventType: 'ORDER_STATUS_CHANGED',
        entityId: order.id,
        correlationKey: `order:${order.id}:status:${orderStatus}`,
        targetUserId: user?.id ?? null,
        targetEmail: orderEmail || user?.email || null,
        payload: {
          orderId: order.id,
          orderNumber,
          orderStatus,
          paymentMethod,
          occurredAt: deps.now().toISOString(),
          linkUrl: `${appUrl}/orders/${orderNumber}`,
        },
      })
      .catch((error) => {
        console.error('Order notification dispatch error:', error);
      });
  }

  const payment =
    paymentMethod === 'MOMO' || paymentMethod === 'VNPAY'
      ? await startOnlinePayment(deps, {
          order: { id: order.id, orderNumber },
          provider: paymentMethod,
          amount: totalInt,
          createRecord: true,
        })
      : { paymentUrl: null };

  return {
    status: 200,
    body: {
      success: true,
      data: buildOrderSuccessData({
        order,
        orderNumber,
        paymentUrl: payment.paymentUrl,
        paymentError: payment.paymentError,
        appliedIncentives,
      }),
    },
  };
}

