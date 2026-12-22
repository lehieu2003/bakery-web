import type { MemberLevel } from '@prisma/client';

export type IncentiveAssignmentReadModel = {
  userId: string | null;
  targetSegment: MemberLevel | null;
  isActive: boolean;
  expiresAt: Date | null;
};

export type IncentiveReadModel = {
  id: string;
  code: string;
  sourceType: 'PUBLIC' | 'TARGETED' | 'TRIGGERED';
  type: 'PERCENTAGE' | 'FIXED';
  value: unknown;
  minOrder: unknown | null;
  maxDiscount: unknown | null;
  usageLimit: number | null;
  perUserLimit: number | null;
  scopeProductIds: string[];
  scopeCategoryIds: string[];
  startAt: Date;
  endAt: Date;
  isActive: boolean;
  assignments?: IncentiveAssignmentReadModel[];
};

export type IncentiveCartItem = {
  productId: string;
  lineSubtotal: number;
  categoryIds: string[];
};

export type IncentiveUserContext = {
  id: string | null;
  memberLevel?: MemberLevel | string | null;
};

type IneligibleResult = {
  ok: false;
  reasonCode:
    | 'INVALID_OR_INACTIVE'
    | 'NOT_ACTIVE_YET'
    | 'EXPIRED'
    | 'NOT_ASSIGNED'
    | 'USAGE_LIMIT_REACHED'
    | 'PER_USER_LIMIT_REACHED'
    | 'MIN_ORDER_NOT_REACHED'
    | 'OUT_OF_SCOPE'
    | 'NO_DISCOUNT'
    | 'MEMBERSHIP_CONFLICT';
  message: string;
};

type EligibleResult = {
  ok: true;
  discount: number;
  discountBase: number;
};

export type IncentiveEligibilityResult = EligibleResult | IneligibleResult;

// Reasons that would tell a caller an unlisted code exists (and when it runs).
const EXISTENCE_REVEALING_REASONS: ReadonlySet<IneligibleResult['reasonCode']> = new Set([
  'INVALID_OR_INACTIVE',
  'NOT_ACTIVE_YET',
  'EXPIRED',
  'NOT_ASSIGNED',
]);

/**
 * Messages about a code that the checkout and the preview both send. The
 * customer reads them as they are (web toast, app snack bar).
 */
export const incentiveMessages = {
  invalid: (code: string) =>
    `Mã giảm giá "${code}" không hợp lệ hoặc đã ngừng áp dụng.`,
  noExtraDiscount: (code: string) =>
    `Mã giảm giá "${code}" không giảm thêm cho đơn này.`,
  /** The last use went to another order while this one was being placed. */
  soldOutDuringCheckout: 'Mã giảm giá vừa hết lượt sử dụng. Vui lòng thử mã khác.',
  perUserLimitDuringCheckout:
    'Bạn đã dùng hết lượt của mã giảm giá này. Vui lòng thử mã khác.',
};

/**
 * The message shown for an ineligible code. TARGETED/TRIGGERED codes are
 * unlisted, so their lifecycle failures read exactly like an unknown code;
 * otherwise the codes could be enumerated through these messages.
 */
export function incentiveFailureMessage(
  incentive: Pick<IncentiveReadModel, 'code' | 'sourceType'>,
  failure: IneligibleResult,
): string {
  if (
    incentive.sourceType !== 'PUBLIC' &&
    EXISTENCE_REVEALING_REASONS.has(failure.reasonCode)
  ) {
    return incentiveMessages.invalid(incentive.code);
  }
  return failure.message;
}

export function asNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (
    value &&
    typeof value === 'object' &&
    'toNumber' in value &&
    typeof (value as { toNumber?: unknown }).toNumber === 'function'
  ) {
    const parsed = (value as { toNumber: () => number }).toNumber();
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function normalizeIncentiveCode(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') return '';
  return value.trim().toUpperCase();
}

export function formatCurrencyVnd(value: number): string {
  return `${Math.round(value).toLocaleString('vi-VN')}đ`;
}

export function calculateIncentiveDiscount(
  incentive: Pick<IncentiveReadModel, 'type' | 'value' | 'maxDiscount'>,
  subtotal: number,
): number {
  const rawValue = Math.max(asNumber(incentive.value), 0);

  if (incentive.type === 'FIXED') {
    return Math.min(Math.round(rawValue), subtotal);
  }

  const percent = Math.min(Math.max(rawValue, 0), 100);
  const uncapped = Math.round(subtotal * (percent / 100));
  const maxDiscount = asNumber(incentive.maxDiscount);

  if (maxDiscount > 0) {
    return Math.min(uncapped, Math.round(maxDiscount), subtotal);
  }

  return Math.min(uncapped, subtotal);
}

export function isIncentiveVisibleToUser(
  incentive: Pick<IncentiveReadModel, 'sourceType' | 'assignments'>,
  user: IncentiveUserContext | null,
  now: Date,
): boolean {
  if (incentive.sourceType === 'PUBLIC') {
    return true;
  }

  if (!user?.id) {
    return false;
  }

  const assignments = incentive.assignments ?? [];
  return assignments.some((assignment) => {
    if (!assignment.isActive) return false;
    if (assignment.expiresAt && now > assignment.expiresAt) return false;
    if (assignment.userId && assignment.userId === user.id) return true;
    if (
      assignment.targetSegment &&
      user.memberLevel &&
      assignment.targetSegment === user.memberLevel
    ) {
      return true;
    }
    return false;
  });
}

function resolveScopedDiscountBase(
  incentive: Pick<IncentiveReadModel, 'scopeProductIds' | 'scopeCategoryIds'>,
  cartItems: IncentiveCartItem[],
  cartSubtotal: number,
): { base: number; hasScopeRestriction: boolean } {
  const scopeProductIds = incentive.scopeProductIds ?? [];
  const scopeCategoryIds = incentive.scopeCategoryIds ?? [];
  const hasScopeRestriction =
    scopeProductIds.length > 0 || scopeCategoryIds.length > 0;

  if (!hasScopeRestriction) {
    return { base: cartSubtotal, hasScopeRestriction: false };
  }

  const scopedSubtotal = cartItems.reduce((sum, item) => {
    const productMatch = scopeProductIds.includes(item.productId);
    const categoryMatch = item.categoryIds.some((categoryId) =>
      scopeCategoryIds.includes(categoryId),
    );
    return productMatch || categoryMatch ? sum + item.lineSubtotal : sum;
  }, 0);

  return { base: scopedSubtotal, hasScopeRestriction: true };
}

export function evaluateIncentiveEligibility(args: {
  incentive: IncentiveReadModel;
  now: Date;
  user: IncentiveUserContext | null;
  cartSubtotal: number;
  cartItems: IncentiveCartItem[];
  membershipDiscount: number;
  userCommittedUsageCount: number;
  ignoreMembershipConflict?: boolean;
}): IncentiveEligibilityResult {
  const {
    incentive,
    now,
    user,
    cartSubtotal,
    cartItems,
    membershipDiscount,
    userCommittedUsageCount,
    ignoreMembershipConflict = false,
  } = args;
  const code = incentive.code;

  if (!incentive.isActive) {
    return {
      ok: false,
      reasonCode: 'INVALID_OR_INACTIVE',
      message: incentiveMessages.invalid(code),
    };
  }

  if (now < incentive.startAt) {
    return {
      ok: false,
      reasonCode: 'NOT_ACTIVE_YET',
      message: `Mã giảm giá "${code}" chưa đến thời gian áp dụng.`,
    };
  }

  if (now > incentive.endAt) {
    return {
      ok: false,
      reasonCode: 'EXPIRED',
      message: `Mã giảm giá "${code}" đã hết hạn.`,
    };
  }

  if (!isIncentiveVisibleToUser(incentive, user, now)) {
    return {
      ok: false,
      reasonCode: 'NOT_ASSIGNED',
      message: `Mã giảm giá "${code}" không áp dụng cho tài khoản của bạn.`,
    };
  }

  if (incentive.usageLimit !== null && incentive.usageLimit <= 0) {
    return {
      ok: false,
      reasonCode: 'USAGE_LIMIT_REACHED',
      message: `Mã giảm giá "${code}" đã hết lượt sử dụng.`,
    };
  }

  if (
    incentive.perUserLimit !== null &&
    incentive.perUserLimit > 0 &&
    userCommittedUsageCount >= incentive.perUserLimit
  ) {
    return {
      ok: false,
      reasonCode: 'PER_USER_LIMIT_REACHED',
      message: `Bạn đã dùng hết lượt của mã giảm giá "${code}".`,
    };
  }

  const minOrder = asNumber(incentive.minOrder);
  if (minOrder > 0 && cartSubtotal < minOrder) {
    return {
      ok: false,
      reasonCode: 'MIN_ORDER_NOT_REACHED',
      message: `Mã giảm giá "${code}" áp dụng cho đơn từ ${formatCurrencyVnd(minOrder)}.`,
    };
  }

  const { base: discountBase, hasScopeRestriction } = resolveScopedDiscountBase(
    incentive,
    cartItems,
    cartSubtotal,
  );

  if (hasScopeRestriction && discountBase <= 0) {
    return {
      ok: false,
      reasonCode: 'OUT_OF_SCOPE',
      message: `Mã giảm giá "${code}" không áp dụng cho sản phẩm trong giỏ hàng.`,
    };
  }

  const discount = calculateIncentiveDiscount(incentive, discountBase);
  if (discount <= 0) {
    return {
      ok: false,
      reasonCode: 'NO_DISCOUNT',
      message: `Mã giảm giá "${code}" không giảm được cho đơn này.`,
    };
  }

  if (!ignoreMembershipConflict && membershipDiscount > 0 && discount <= membershipDiscount) {
    return {
      ok: false,
      reasonCode: 'MEMBERSHIP_CONFLICT',
      message: `Mã giảm giá "${code}" giảm ít hơn ưu đãi thành viên bạn đang có. Bỏ mã hoặc mua thêm để dùng mã.`,
    };
  }

  return {
    ok: true,
    discount,
    discountBase,
  };
}
