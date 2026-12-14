'use client';

import type { CheckoutInfoState } from './useCheckoutInfoState';

export default function CheckoutPickupNotice({
  ctx,
}: {
  ctx: CheckoutInfoState;
}) {
  const {
    cakeItems,
    pickupDates,
  } = ctx;
  return (
    <>
          {cakeItems.length > 0 && pickupDates.length > 0 && (
            <div className='bg-primary/8 border border-primary/20 rounded-2xl p-5'>
              <p className='text-xs font-semibold text-primary uppercase tracking-widest mb-3'>
                Xác nhận ngày nhận bánh
              </p>
              {pickupDates.map((d) => (
                <p key={d} className='text-sm text-foreground font-medium'>
                  {d}
                </p>
              ))}
              <p className='text-xs text-muted-foreground mt-2'>
                Vui lòng đến nhận bánh trong khung giờ bạn đã chọn.
              </p>
            </div>
          )}
    </>
  );
}
