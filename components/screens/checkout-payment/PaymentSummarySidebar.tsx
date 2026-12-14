'use client';

import type { CheckoutPaymentState } from './useCheckoutPaymentState';

export default function PaymentSummarySidebar({
  ctx,
}: {
  ctx: CheckoutPaymentState;
}) {
  const {
    cart,
    memberLabel,
    subtotal,
    isDelivery,
    deliveryFee,
    couponDiscount,
    total,
    appliedIncentiveCodes,
    membershipDiscountApplied,
    membershipDiscountPercentShown,
  } = ctx;
  return (
    <>
        {/* Summary sidebar */}
        <aside className='w-full lg:w-80 flex-shrink-0'>
          <div className='bg-card rounded-2xl border border-border/50 p-6 sticky top-24'>
            {/* Step progress */}
            <div className='flex items-center gap-2 mb-2'>
              <div className='flex-1 h-1.5 rounded-full bg-primary' />
              <div className='flex-1 h-1.5 rounded-full bg-primary' />
            </div>
            <p className='text-xs text-muted-foreground mb-6'>
              Bước 2/2 – Thanh toán
            </p>

            <h3 className='font-serif text-base font-semibold text-foreground mb-5'>
              Tóm tắt đơn hàng
            </h3>
            <div className='space-y-3 mb-4'>
              {cart.map((item) => (
                <div key={item.id} className='flex justify-between text-sm'>
                  <span className='text-muted-foreground truncate flex-1 mr-2'>
                    {item.name} ×{item.quantity}
                  </span>
                  <span className='text-foreground font-medium flex-shrink-0'>
                    {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                  </span>
                </div>
              ))}
            </div>
            <div className='h-px bg-border mb-4' />
            <div className='space-y-2.5 mb-4'>
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Tạm tính</span>
                <span className='text-foreground font-medium'>
                  {subtotal.toLocaleString('vi-VN')}đ
                </span>
              </div>
              {membershipDiscountApplied > 0 && (
                <div className='flex justify-between text-sm'>
                  <span className='text-primary'>
                    Ưu đãi hạng {memberLabel} ({membershipDiscountPercentShown}%)
                  </span>
                  <span className='text-primary font-semibold'>
                    -{membershipDiscountApplied.toLocaleString('vi-VN')}đ
                  </span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className='flex justify-between text-sm'>
                  <span className='text-primary'>Mã giảm giá</span>
                  <span className='text-primary font-semibold'>
                    -{couponDiscount.toLocaleString('vi-VN')}đ
                  </span>
                </div>
              )}
              {appliedIncentiveCodes.length > 0 && (
                <div className='flex justify-between text-sm'>
                  <span className='text-muted-foreground'>Mã đã dùng</span>
                  <span className='text-foreground font-medium text-right'>
                    {appliedIncentiveCodes.join(', ')}
                  </span>
                </div>
              )}
              <div className='flex justify-between text-sm'>
                <span className='text-muted-foreground'>Phí giao hàng</span>
                <span className='text-foreground font-medium'>
                  {deliveryFee > 0
                    ? `${deliveryFee.toLocaleString('vi-VN')}đ`
                    : isDelivery
                      ? 'Miễn phí'
                      : '0đ'}
                </span>
              </div>
            </div>
            <div className='h-px bg-border mb-4' />
            <div className='flex justify-between items-center bg-secondary/70 rounded-xl px-4 py-3'>
              <span className='font-serif text-sm font-bold text-foreground'>
                Tổng cộng
              </span>
              <span className='font-serif text-lg font-bold text-accent'>
                {total.toLocaleString('vi-VN')}đ
              </span>
            </div>
          </div>
        </aside>
    </>
  );
}
