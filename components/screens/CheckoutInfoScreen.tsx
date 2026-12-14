'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import OrderSidebar from './checkout-info/OrderSidebar';

import { useCheckoutInfoState } from './checkout-info/useCheckoutInfoState';
import CheckoutContactFields from './checkout-info/CheckoutContactFields';
import CheckoutAddressSection from './checkout-info/CheckoutAddressSection';
import CheckoutPickupNotice from './checkout-info/CheckoutPickupNotice';
import CheckoutGuestNotice from './checkout-info/CheckoutGuestNotice';
import CheckoutContinueButton from './checkout-info/CheckoutContinueButton';

export default function CheckoutInfoScreen() {
  const ctx = useCheckoutInfoState();
  const {
    discountPercent,
    memberLabel,
    membershipPoints,
    eligibilityMessage,
    name,
    setName,
  } = ctx;


  return (
    <div className='bg-background'>
      <div className='border-b border-border/60 bg-card'>
        <div className='max-w-7xl mx-auto px-6 lg:px-8 py-8'>
          <Link
            href='/cart'
            className='flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4'
          >
            <ChevronLeft size={16} />
            Về giỏ hàng
          </Link>
          <h1 className='font-serif text-3xl font-semibold text-foreground'>
            Thanh toán
          </h1>
        </div>
      </div>

      <div className='max-w-7xl mx-auto px-6 lg:px-8 py-10 flex flex-col lg:flex-row gap-10'>
        {/* Form */}
        <div className='flex-1 min-w-0 space-y-6'>
          <div>
            <label className='text-xs font-semibold text-muted-foreground uppercase tracking-widest block mb-2.5'>
              Họ và tên
            </label>
            <input
              type='text'
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='Họ và tên của bạn'
              className='w-full px-5 py-3.5 rounded-2xl border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:border-primary transition-colors'
            />
          </div>

          <CheckoutContactFields ctx={ctx} />

          <CheckoutAddressSection ctx={ctx} />

          <CheckoutPickupNotice ctx={ctx} />

          <CheckoutGuestNotice ctx={ctx} />

          <CheckoutContinueButton ctx={ctx} />
        </div>

        {/* Summary sidebar */}
        <aside className='w-full lg:w-80 flex-shrink-0'>
          <OrderSidebar
            step={1}
            discountPercent={discountPercent}
            memberLabel={memberLabel}
            points={membershipPoints}
            eligibilityMessage={eligibilityMessage}
          />
        </aside>
      </div>
    </div>
  );
}
