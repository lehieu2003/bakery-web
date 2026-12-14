'use client';

import Image from 'next/image';
import type { CheckoutPaymentState } from './useCheckoutPaymentState';
import { PAYMENT_METHODS } from './constants';

export default function PaymentIncentiveSection({
  ctx,
}: {
  ctx: CheckoutPaymentState;
}) {
  const {
    payMethod,
    setPayMethod,
    isDelivery,
  } = ctx;
  return (
    <>
          <div>
            <p className='text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4'>
              Chọn phương thức thanh toán
            </p>
            <div className='space-y-3'>
              {PAYMENT_METHODS.map(({ id, label, icon: Icon, desc, logo }) => {
                // COD wording depends on how the order is fulfilled.
                const isCod = id === 'COD';
                const displayLabel = isCod
                  ? isDelivery
                    ? 'Tiền mặt khi giao'
                    : 'Tiền mặt tại cửa hàng'
                  : label;
                const displayDesc = isCod
                  ? isDelivery
                    ? 'Thanh toán bằng tiền mặt khi nhận bánh'
                    : 'Thanh toán bằng tiền mặt tại cửa hàng'
                  : desc;
                return (
                <button
                  key={id}
                  onClick={() => setPayMethod(id)}
                  className={`w-full flex items-center gap-5 px-5 py-4 rounded-2xl border transition-colors text-left ${
                    payMethod === id
                      ? 'border-primary bg-primary/8'
                      : 'border-border bg-card hover:border-primary/30'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden ${
                      payMethod === id
                        ? 'bg-primary text-white'
                        : 'bg-secondary text-muted-foreground'
                    }`}
                  >
                    {logo ? (
                      <Image
                        src={logo}
                        alt={label}
                        width={24}
                        height={24}
                        className='object-contain'
                      />
                    ) : (
                      <Icon size={18} />
                    )}
                  </div>
                  <div className='flex-1'>
                    <p
                      className={`text-sm font-semibold ${payMethod === id ? 'text-primary' : 'text-foreground'}`}
                    >
                      {displayLabel}
                    </p>
                    <p className='text-xs text-muted-foreground mt-0.5'>
                      {displayDesc}
                    </p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                      payMethod === id ? 'border-primary' : 'border-border'
                    }`}
                  >
                    {payMethod === id && (
                      <div className='w-2.5 h-2.5 rounded-full bg-primary' />
                    )}
                  </div>
                </button>
                );
              })}
            </div>
          </div>
    </>
  );
}
