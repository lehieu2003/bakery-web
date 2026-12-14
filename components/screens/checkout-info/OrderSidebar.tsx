'use client';

import { useCart } from '@/lib/cart-store';

export default function OrderSidebar({
  step,
  discountPercent,
  memberLabel,
  points,
  eligibilityMessage,
}: {
  step: 1 | 2;
  discountPercent: number;
  memberLabel: string;
  points: number;
  eligibilityMessage: string;
}) {
  const { cart, user } = useCart();
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const discountRate = user ? discountPercent / 100 : 0;
  const discount = Math.round(subtotal * discountRate);
  const total = subtotal - discount;

  return (
    <div className='bg-card rounded-2xl border border-border/50 p-6 sticky top-24'>
      <h3 className='font-serif text-base font-semibold text-foreground mb-5'>
        Tóm tắt đơn hàng
      </h3>

      {/* Step progress */}
      <div className='flex items-center gap-2 mb-6'>
        <div
          className={`flex-1 h-1.5 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-border'}`}
        />
        <div
          className={`flex-1 h-1.5 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-border'}`}
        />
      </div>
      <p className='text-xs text-muted-foreground mb-5'>
        Bước {step}/2 – {step === 1 ? 'Thông tin' : 'Thanh toán'}
      </p>

      <div className='space-y-2.5 mb-4'>
        <div className='flex justify-between text-sm'>
          <span className='text-muted-foreground'>Tạm tính</span>
          <span className='text-foreground font-medium'>
            {subtotal.toLocaleString('vi-VN')}đ
          </span>
        </div>
        {user && discount > 0 && (
          <div className='flex justify-between text-sm'>
            <span className='text-primary capitalize'>
              Ưu đãi hạng {memberLabel}
            </span>
            <span className='text-primary font-semibold'>
              -{discount.toLocaleString('vi-VN')}đ
            </span>
          </div>
        )}
        {user && (
          <div className='rounded-xl bg-secondary/70 px-3 py-2' aria-live='polite'>
            <p className='text-xs text-muted-foreground'>
              Điểm tích luỹ: {points.toLocaleString('vi-VN')}
            </p>
            <p className='text-xs text-muted-foreground'>{eligibilityMessage}</p>
          </div>
        )}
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
  );
}

