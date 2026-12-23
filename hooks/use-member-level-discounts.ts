import type { MemberLevel } from '@/lib/cart-store';
import { useMembershipBenefits } from '@/hooks/use-membership-benefits';

/** The shop's default tier discounts, shown until the real ones load. */
const DEFAULT_LEVEL_DISCOUNTS: Record<MemberLevel, number> = {
  silver: 3,
  gold: 7,
  platinum: 12,
};

/**
 * Discount percent per member level, as the shop has set it in admin
 * (/api/membership/benefits), falling back to the defaults while loading.
 */
export function useMemberLevelDiscounts() {
  const { data } = useMembershipBenefits();
  const discounts = { ...DEFAULT_LEVEL_DISCOUNTS };
  for (const tier of data?.benefits.tiers ?? []) {
    const level = tier.level.toLowerCase() as MemberLevel;
    if (level in discounts) discounts[level] = tier.discountPercent;
  }
  const maxDiscount = Math.max(...Object.values(discounts));
  return { discounts, maxDiscount };
}
