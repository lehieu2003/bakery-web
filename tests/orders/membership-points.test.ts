import test from 'node:test';
import assert from 'node:assert/strict';
import { pointsForOrderTotal, raisedMemberLevel } from '@/lib/membership/points';
import type { MembershipRulesConfig } from '@/lib/membership/rules';

const config: MembershipRulesConfig = {
  pointsPerOrder: 10000,
  levels: [
    { level: 'SILVER', label: 'Bạc', minPoints: 0, discountPercent: 3 },
    { level: 'GOLD', label: 'Vàng', minPoints: 300, discountPercent: 7 },
    { level: 'PLATINUM', label: 'Bạch kim', minPoints: 900, discountPercent: 12 },
  ],
};

test('an order earns one point for every full pointsPerOrder VND of its total', () => {
  assert.equal(pointsForOrderTotal(799000, 10000), 79);
  assert.equal(pointsForOrderTotal(10000, 10000), 1);
  assert.equal(pointsForOrderTotal(9999, 10000), 0);
});

test('a total that is not a positive number earns nothing', () => {
  assert.equal(pointsForOrderTotal(0, 10000), 0);
  assert.equal(pointsForOrderTotal(-5000, 10000), 0);
  assert.equal(pointsForOrderTotal(Number.NaN, 10000), 0);
});

test('reaching a higher tier raises the member to it', () => {
  assert.equal(raisedMemberLevel(config, 'SILVER', 300), 'GOLD');
  assert.equal(raisedMemberLevel(config, 'SILVER', 950), 'PLATINUM');
  assert.equal(raisedMemberLevel(config, 'GOLD', 900), 'PLATINUM');
});

test('points short of the next tier leave the level as it is', () => {
  assert.equal(raisedMemberLevel(config, 'SILVER', 299), null);
  assert.equal(raisedMemberLevel(config, 'PLATINUM', 5000), null);
});

test('a member is never moved down, even with fewer points than their tier', () => {
  assert.equal(raisedMemberLevel(config, 'PLATINUM', 10), null);
  assert.equal(raisedMemberLevel(config, 'GOLD', 299), null);
});

test('tier thresholds are read in point order whatever order they are listed in', () => {
  const shuffled = { ...config, levels: [...config.levels].reverse() };
  assert.equal(raisedMemberLevel(shuffled, 'SILVER', 300), 'GOLD');
});
