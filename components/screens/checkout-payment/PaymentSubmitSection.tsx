'use client';

import { Loader2 } from 'lucide-react';
import type { CheckoutPaymentState } from './useCheckoutPaymentState';

export default function PaymentSubmitSection({
  ctx,
}: {
  ctx: CheckoutPaymentState;
}) {
  const {
    cart,
    isSubmitting,
    error,
    total,
    isFeePreviewPending,
    handlePlaceOrder,
  } = ctx;
  return (
    <>
          {error && (
            <div
              className='px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20'
              aria-live='polite'
            >
              <p className='text-sm text-destructive'>{error}</p>
            </div>
          )}

          <button
            onClick={handlePlaceOrder}
            disabled={isSubmitting || cart.length === 0 || isFeePreviewPending}
            className='w-full py-4 bg-primary text-white rounded-full font-medium text-sm shadow-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
          >
            {isSubmitting ? (
              <>
                <Loader2 size={17} className='animate-spin' />
                Đang xử lý...
              </>
            ) : (
              `Đặt bánh — ${total.toLocaleString('vi-VN')}đ`
            )}
          </button>
    </>
  );
}
