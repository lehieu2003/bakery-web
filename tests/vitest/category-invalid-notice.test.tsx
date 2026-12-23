import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import CategoryInvalidNotice from '@/components/screens/category-screen/CategoryInvalidNotice';

describe('CategoryInvalidNotice', () => {
  test('tells the customer in Vietnamese and links home', () => {
    render(<CategoryInvalidNotice />);

    expect(
      screen.getByRole('heading', { name: 'Không tìm thấy danh mục' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Về trang chủ' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.queryByText(/Category Not Found/i)).toBeNull();
  });
});
