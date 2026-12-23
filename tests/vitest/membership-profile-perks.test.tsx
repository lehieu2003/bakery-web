import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from '@testing-library/react';

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    ...props
  }: React.PropsWithChildren<
    { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>
  >) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/hooks/use-membership-benefits', () => ({
  useMembershipBenefits: () => ({
    data: {
      benefits: {
        pointsPerOrder: 10000,
        tiers: [
          { level: 'SILVER', label: 'Bạc', minPoints: 0, discountPercent: 4 },
          { level: 'GOLD', label: 'Vàng', minPoints: 300, discountPercent: 8 },
          { level: 'PLATINUM', label: 'Bạch kim', minPoints: 900, discountPercent: 13 },
        ],
      },
    },
  }),
}));

import MembershipBenefitsCard from '@/components/screens/profile/MembershipBenefitsCard';
import ProfileGuestView from '@/components/screens/profile/ProfileGuestView';
import AuthPerksTeaser from '@/components/screens/auth/AuthPerksTeaser';

const UNBUILT = [
  'sinh nhật',
  'khuyến mãi sớm',
  'Viết chữ trên bánh',
  'tại cửa hàng',
  'Hộp dùng thử',
  'chăm sóc đơn riêng',
  'độc quyền',
];

function expectNoUnbuiltPerks(text: string) {
  for (const perk of UNBUILT) {
    expect(text.toLowerCase()).not.toContain(perk.toLowerCase());
  }
}

describe('membership perks outside the membership page', () => {
  test('profile card shows the discounts the shop has set', () => {
    const { container } = render(<MembershipBenefitsCard userLevel='gold' />);
    const text = container.textContent ?? '';

    expect(text).toContain('Giảm 4%');
    expect(text).toContain('Giảm 8%');
    expect(text).toContain('Giảm 13%');
    expect(text).not.toContain('Giảm 15%');
    expectNoUnbuiltPerks(text);
  });

  test('guest profile view shows the real top discount and no unbuilt perks', () => {
    const { container } = render(<ProfileGuestView />);
    const text = container.textContent ?? '';

    expect(text).toContain('đến 13%');
    expect(text).not.toContain('15%');
    expectNoUnbuiltPerks(text);
  });

  test('sign-in teaser shows the real top discount', () => {
    const { container } = render(<AuthPerksTeaser />);
    const text = container.textContent ?? '';

    expect(text).toContain('Giảm đến 13%');
    expectNoUnbuiltPerks(text);
  });
});
