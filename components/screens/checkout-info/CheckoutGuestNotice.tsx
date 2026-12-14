'use client';

import Link from 'next/link';
import type { CheckoutInfoState } from './useCheckoutInfoState';

export default function CheckoutGuestNotice({
  ctx,
}: {
  ctx: CheckoutInfoState;
}) {
  const {
    user,
  } = ctx;
  return (
    <>
          {!user && (
            <div className='rounded-2xl border border-border bg-card p-5'>
              <p className='text-sm text-muted-foreground'>
                <Link
                  href='/profile'
                  className='text-primary font-medium underline underline-offset-2'
                >
                  Tạo tài khoản
                </Link>{' '}
                để tích điểm cho đơn hàng này.
              </p>
            </div>
          )}
    </>
  );
}
