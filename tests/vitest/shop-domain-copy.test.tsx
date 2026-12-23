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

vi.mock('@/hooks/use-products', () => ({
  useCategories: () => ({ data: [] }),
}));

import DieuKhoanSuDungScreen from '@/components/screens/DieuKhoanSuDungScreen';
import ChinhSachBaoMatScreen from '@/components/screens/ChinhSachBaoMatScreen';
import ChinhSachDoiTraScreen from '@/components/screens/ChinhSachDoiTraScreen';
import Footer from '@/components/web/footer';
import { metadata as termsMetadata } from '@/app/(web)/dieu-khoan-su-dung/page';

// phuongloan.vn belongs to another business: naming it sends customers, and
// their emails, to someone else.
describe('shop domain in customer-facing copy', () => {
  test.each([
    ['terms', <DieuKhoanSuDungScreen key='terms' />],
    ['privacy policy', <ChinhSachBaoMatScreen key='privacy' />],
    ['return policy', <ChinhSachDoiTraScreen key='returns' />],
    ['footer', <Footer key='footer' />],
  ])('%s never names phuongloan.vn', (_name, ui) => {
    const { container } = render(ui);

    expect(container.innerHTML).not.toContain('phuongloan.vn');
  });

  test('terms name the shop’s own website', () => {
    const { container } = render(<DieuKhoanSuDungScreen />);

    expect(container.textContent).toContain('bakery.lehieu.dev');
    expect(String(termsMetadata.description)).toContain('bakery.lehieu.dev');
  });
});
