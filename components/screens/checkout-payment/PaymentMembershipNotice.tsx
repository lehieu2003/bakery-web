'use client';

import type { CheckoutPaymentState } from './useCheckoutPaymentState';

export default function PaymentMembershipNotice({
  ctx,
}: {
  ctx: CheckoutPaymentState;
}) {
  const {
    user,
    memberLabel,
    membershipPoints,
    eligibilityMessage,
    membershipDiscountApplied,
  } = ctx;
  return (
    <>
          {user && membershipDiscountApplied > 0 && (
            <div className='flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-primary/10 border border-primary/20'>
              <span className='text-primary text-lg font-serif'>✦</span>
              <p className='text-sm font-medium text-primary'>
                Ưu đãi hạng {memberLabel} — tiết kiệm{' '}
                {membershipDiscountApplied.toLocaleString('vi-VN')}đ cho đơn này
              </p>
              <p className='text-xs text-primary' aria-live='polite'>
                Điểm tích luỹ: {membershipPoints.toLocaleString('vi-VN')}.{' '}
                {eligibilityMessage}
              </p>
            </div>
          )}
    </>
  );
}
