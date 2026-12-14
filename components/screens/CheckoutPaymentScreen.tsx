'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

import { useCheckoutPaymentState } from './checkout-payment/useCheckoutPaymentState';
import PaymentMembershipNotice from './checkout-payment/PaymentMembershipNotice';
import PaymentMethodSelector from './checkout-payment/PaymentMethodSelector';
import PaymentIncentiveSection from './checkout-payment/PaymentIncentiveSection';
import PaymentSubmitSection from './checkout-payment/PaymentSubmitSection';
import PaymentSummarySidebar from './checkout-payment/PaymentSummarySidebar';

export default function CheckoutPaymentScreen() {
  const ctx = useCheckoutPaymentState();

  return (
    <div className='bg-background'>
      <div className='border-b border-border/60 bg-card'>
        <div className='max-w-7xl mx-auto px-6 lg:px-8 py-8'>
          <Link
            href='/checkout/info'
            className='flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4'
          >
            <ChevronLeft size={16} />
            Về bước thông tin
          </Link>
          <h1 className='font-serif text-3xl font-semibold text-foreground'>
            Thanh toán
          </h1>
        </div>
      </div>

      <div className='max-w-7xl mx-auto px-6 lg:px-8 py-10 flex flex-col lg:flex-row gap-10'>
        {/* Payment method selection */}
        <div className='flex-1 min-w-0 space-y-6'>
          <PaymentMembershipNotice ctx={ctx} />

          <PaymentMethodSelector ctx={ctx} />

          <PaymentIncentiveSection ctx={ctx} />

          <PaymentSubmitSection ctx={ctx} />
        </div>

        <PaymentSummarySidebar ctx={ctx} />
      </div>
    </div>
  );
}
