import type { Prisma } from '@prisma/client';
import type { MemberLevel } from '@/types/api.types';
import {
  getMembershipRulesConfig,
  normalizeMembershipLevel,
  type MembershipRulesConfig,
} from '@/lib/membership/rules';

/** One point for every full `pointsPerOrder` VND of the order total. */
export function pointsForOrderTotal(total: number, pointsPerOrder: number): number {
  if (!Number.isFinite(total) || total <= 0 || pointsPerOrder <= 0) return 0;
  return Math.floor(total / pointsPerOrder);
}

/**
 * The tier a member with `points` should move up to, or null when they stay
 * where they are. Members are never moved down: a level set by an admin, or
 * reached earlier, is kept even when the points fall short of it.
 */
export function raisedMemberLevel(
  config: MembershipRulesConfig,
  currentLevel: string | null | undefined,
  points: number,
): MemberLevel | null {
  const levels = [...config.levels].sort((a, b) => a.minPoints - b.minPoints);
  const current = normalizeMembershipLevel(currentLevel);
  const currentRank = current ? levels.findIndex((item) => item.level === current) : -1;

  let reachedRank = -1;
  levels.forEach((item, index) => {
    if (points >= item.minPoints) reachedRank = index;
  });

  return reachedRank > currentRank ? levels[reachedRank].level : null;
}

export type PointsAward = {
  pointsAwarded: number;
  points: number;
  memberLevel: MemberLevel | null;
  levelRaised: boolean;
};

/**
 * Credits a completed order's points to its customer and raises their tier
 * when the new balance reaches one. Runs inside the transaction that moves the
 * order to COMPLETED, which happens at most once per order, so the order is
 * credited once.
 */
export async function awardPointsForCompletedOrder(
  tx: Prisma.TransactionClient,
  order: { userId: string | null; total: number },
): Promise<PointsAward | null> {
  if (!order.userId) return null;

  const config = await getMembershipRulesConfig({
    findSettings: (keys) =>
      tx.setting.findMany({
        where: { key: { in: keys } },
        select: { key: true, value: true },
      }),
  });
  const pointsAwarded = pointsForOrderTotal(order.total, config.pointsPerOrder);
  if (pointsAwarded === 0) return null;

  // An atomic increment, so two orders completed at once both count.
  const user = await tx.user.update({
    where: { id: order.userId },
    data: { points: { increment: pointsAwarded } },
    select: { points: true, memberLevel: true },
  });

  const raised = raisedMemberLevel(config, user.memberLevel, user.points);
  if (raised) {
    await tx.user.update({
      where: { id: order.userId },
      data: { memberLevel: raised },
    });
  }

  return {
    pointsAwarded,
    points: user.points,
    memberLevel: raised ?? normalizeMembershipLevel(user.memberLevel),
    levelRaised: raised !== null,
  };
}
