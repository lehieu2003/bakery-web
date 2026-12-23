import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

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
    data: { benefits: { pointsPerOrder: 20000, tiers: [] } },
  }),
}));

import MembershipScreen from '@/components/screens/MembershipScreen';

describe('membership page', () => {
  test('states the point rate the shop has set', () => {
    render(<MembershipScreen />);

    expect(screen.queryByText('10.000đ')).toBeNull();
    expect(screen.getByText('20.000đ')).toBeTruthy();
  });

  test('promises no point redemption and no yearly tier review', () => {
    const { container } = render(<MembershipScreen />);
    const text = container.textContent ?? '';

    expect(text).not.toContain('Đổi điểm lấy quà');
    expect(text).not.toContain('xét lại mỗi năm');
  });

  test('says tiers are kept once reached', () => {
    render(<MembershipScreen />);

    expect(screen.getAllByText(/không bị hạ/).length).toBeGreaterThan(0);
  });

  test('says Silver comes with the account, not with a first order', () => {
    const { container } = render(<MembershipScreen />);

    expect(container.textContent).not.toContain('ít nhất 1 đơn hàng để kích hoạt');
  });

  test('promises only the perks the shop actually gives', () => {
    const { container } = render(<MembershipScreen />);
    const text = container.textContent ?? '';

    for (const unbuilt of [
      'miễn phí vận chuyển',
      'giao hàng nhanh miễn phí',
      'giao hàng ưu tiên',
      'sinh nhật',
      'VIP',
      'Hỗ trợ khách hàng ưu tiên',
      'sự kiện ra mắt',
      'Thử sản phẩm mới',
      'Tư vấn thiết kế',
      'khuyến mãi sớm',
      'tại cửa hàng',
    ]) {
      expect(text.toLowerCase()).not.toContain(unbuilt.toLowerCase());
    }
  });
});
