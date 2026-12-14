'use client';

import { Loader2, TicketPercent } from 'lucide-react';
import type { AvailableIncentive } from '@/services/incentive-discovery.service';
import type { CheckoutPaymentState } from './useCheckoutPaymentState';

export default function PaymentMethodSelector({
  ctx,
}: {
  ctx: CheckoutPaymentState;
}) {
  const {
    cart,
    incentiveCodeInput,
    setIncentiveCodeInput,
    selectedIncentiveCodes,
    incentiveAssistMessage,
    incentiveError,
    isApplyingIncentive,
    availableIncentivesQuery,
    availableIncentives,
    handleApplyIncentive,
    handleRemoveIncentive,
  } = ctx;
  return (
    <>
          <div className='rounded-2xl border border-border bg-card px-5 py-4 space-y-3'>
            <div className='flex items-center gap-2'>
              <TicketPercent size={16} className='text-primary' />
              <p className='text-xs font-semibold text-muted-foreground uppercase tracking-widest'>
                Mã giảm giá
              </p>
            </div>
            <input
              type='text'
              value={incentiveCodeInput}
              onChange={(e) => {
                setIncentiveCodeInput(e.target.value.toUpperCase());
              }}
              placeholder='Nhập mã giảm giá (không bắt buộc)'
              className='w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:border-primary transition-colors'
            />
            <button
              type='button'
              onClick={() => {
                void handleApplyIncentive();
              }}
              disabled={isApplyingIncentive || cart.length === 0}
              className='w-full px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
            >
              {isApplyingIncentive ? (
                <>
                  <Loader2 size={15} className='animate-spin' />
                  Đang áp dụng...
                </>
              ) : (
                'Áp dụng'
              )}
            </button>
            {selectedIncentiveCodes.length > 0 && (
              <div className='space-y-2'>
                <p className='text-xs font-semibold text-muted-foreground uppercase tracking-widest'>
                  Mã đã áp dụng
                </p>
                <div className='flex flex-wrap gap-2'>
                  {selectedIncentiveCodes.map((code) => (
                    <button
                      key={code}
                      type='button'
                      onClick={() => {
                        void handleRemoveIncentive(code);
                      }}
                      className='text-xs px-3 py-1.5 rounded-full border border-primary/30 text-primary hover:bg-primary/10 transition-colors'
                    >
                      {code} ×
                    </button>
                  ))}
                </div>
              </div>
            )}
            {availableIncentivesQuery.isLoading && (
              <p className='text-xs text-muted-foreground' aria-live='polite'>
                Đang tải ưu đãi...
              </p>
            )}
            {!availableIncentivesQuery.isLoading && availableIncentivesQuery.isError && (
              <p className='text-xs text-muted-foreground' aria-live='polite'>
                Tạm thời không tải được ưu đãi. Bạn vẫn có thể nhập mã thủ công.
              </p>
            )}
            {!availableIncentivesQuery.isLoading &&
              !availableIncentivesQuery.isError &&
              availableIncentives.length === 0 && (
                <p className='text-xs text-muted-foreground' aria-live='polite'>
                  Chưa có ưu đãi phù hợp với giỏ hàng này.
                </p>
              )}
            {!availableIncentivesQuery.isLoading &&
              !availableIncentivesQuery.isError &&
              availableIncentives.length > 0 && (
                <div className='space-y-2'>
                  <p className='text-xs font-semibold text-muted-foreground uppercase tracking-widest'>
                    Ưu đãi có sẵn
                  </p>
                  <ul className='space-y-2'>
                    {availableIncentives.map((offer: AvailableIncentive) => {
                      const valueLabel =
                        offer.type === 'PERCENTAGE'
                          ? `giảm ${offer.value}%`
                          : `-${offer.value.toLocaleString('vi-VN')}đ`;
                      const minOrderLabel = offer.minOrder
                        ? `Đơn tối thiểu ${offer.minOrder.toLocaleString('vi-VN')}đ`
                        : 'Không giới hạn';
                      const maxDiscountLabel = offer.maxDiscount
                        ? `, max ${offer.maxDiscount.toLocaleString('vi-VN')}đ`
                        : '';
                      const expiresLabel = new Date(offer.endAt).toLocaleDateString('vi-VN');

                      return (
                        <li
                          key={offer.code}
                          className='rounded-xl border border-border/80 bg-background px-3 py-2 flex items-start justify-between gap-3'
                        >
                          <div>
                            <p className='text-sm font-semibold text-foreground'>{offer.code}</p>
                            <p className='text-xs text-muted-foreground'>
                              {valueLabel} · {minOrderLabel}
                              {maxDiscountLabel} · HSD {expiresLabel}
                            </p>
                          </div>
                          <button
                            type='button'
                            onClick={() => {
                              void handleApplyIncentive(offer.code);
                            }}
                            disabled={selectedIncentiveCodes.includes(offer.code)}
                            className='text-xs px-3 py-1.5 rounded-lg border border-primary/30 text-primary hover:bg-primary/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                          >
                            {selectedIncentiveCodes.includes(offer.code)
                              ? 'Đã áp dụng'
                              : 'Áp dụng'}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            {incentiveError && (
              <p className='text-xs text-destructive' aria-live='polite'>
                {incentiveError}
              </p>
            )}
            {incentiveAssistMessage && (
              <p className='text-xs text-primary' aria-live='polite'>
                {incentiveAssistMessage}
              </p>
            )}
            <p className='text-xs text-muted-foreground' aria-live='polite'>
              Bạn có thể dùng nhiều mã cùng lúc. Điều kiện và tổng tiền cuối cùng được hệ thống xác nhận.
            </p>
          </div>
    </>
  );
}
