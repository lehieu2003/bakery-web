'use client';

import Image from 'next/image';
import { formatVND } from '@/lib/admin-data';
import type { OrderItem } from '@/types/api.types';
import { getProductImage } from '@/lib/utils';
import type { OrderDetailState } from './useOrderDetailState';

export default function OrderDetailLeftColumn({
  order,
}: {
  order: NonNullable<OrderDetailState['order']>;
}) {
  return (
    <>
        {/* Left column */}
        <div className='lg:col-span-2 space-y-4'>
          {/* Items */}
          <div className='bg-card rounded-xl border border-border shadow-sm'>
            <div className='px-5 py-4 border-b border-border'>
              <p className='text-sm font-semibold text-foreground'>
                Items ({order.orderItems.length})
              </p>
            </div>
            <div className='divide-y divide-border'>
              {order.orderItems.map((item: OrderItem) => (
                <div key={item.id} className='flex gap-3 px-5 py-4'>
                  <div className='w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-muted'>
                    {item.product ? (
                      <Image
                        src={getProductImage(item.product)}
                        alt={item.product.name}
                        width={48}
                        height={48}
                        className='w-full h-full object-cover'
                      />
                    ) : (
                      <div className='w-full h-full bg-muted flex items-center justify-center text-muted-foreground text-xs'>
                        N/A
                      </div>
                    )}
                  </div>
                  <div className='flex-1 min-w-0'>
                    <p className='text-xs font-semibold text-foreground'>
                      {item.product?.name || item.name}
                    </p>
                    <p className='text-xs text-muted-foreground mt-0.5'>
                      Qty: {item.quantity} · {formatVND(Number(item.price))}{' '}
                      each
                    </p>
                  </div>
                  <p className='text-xs font-semibold text-foreground shrink-0'>
                    {formatVND(Number(item.subtotal))}
                  </p>
                </div>
              ))}
            </div>
            {/* Totals */}
            <div className='px-5 py-4 border-t border-border bg-muted/30'>
              <div className='max-w-xs ml-auto space-y-1.5'>
                <div className='flex justify-between text-xs'>
                  <span className='text-muted-foreground'>Subtotal</span>
                  <span className='text-foreground'>
                    {formatVND(Number(order.subtotal))}
                  </span>
                </div>
                {Number(order.deliveryFee) > 0 && (
                  <div className='flex justify-between text-xs'>
                    <span className='text-muted-foreground'>Delivery Fee</span>
                    <span className='text-foreground'>
                      {formatVND(Number(order.deliveryFee))}
                    </span>
                  </div>
                )}
                {Number(order.discount) > 0 && (
                  <div className='flex justify-between text-xs'>
                    <span className='text-muted-foreground'>Discount</span>
                    <span className='text-green-600'>
                      -{formatVND(Number(order.discount))}
                    </span>
                  </div>
                )}
                <div className='flex justify-between text-sm font-semibold pt-2 border-t border-border'>
                  <span className='text-foreground'>Total</span>
                  <span className='text-primary'>
                    {formatVND(Number(order.total))}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
    </>
  );
}
