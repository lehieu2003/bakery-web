'use client';

import Link from 'next/link';
import { ChevronLeft, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/admin-data';
import type { OrderStatus } from '@/types/api.types';
import type { OrderDetailState } from './useOrderDetailState';
import type { OrderDetailDerived } from './deriveOrderDetail';

export default function OrderDetailHeader({
  ctx,
  derived,
  order,
}: {
  ctx: OrderDetailState;
  derived: OrderDetailDerived;
  order: NonNullable<OrderDetailState['order']>;
}) {
  const {
    handlePrint,
  } = ctx;
  const {
    createdDate,
  } = derived;
  return (
    <>
      {/* Header */}
      <div className='flex items-center gap-3 mb-6'>
        <Link href='/admin/orders'>
          <button className='p-1.5 rounded-lg hover:bg-muted text-muted-foreground'>
            <ChevronLeft size={16} />
          </button>
        </Link>
        <div className='flex-1'>
          <div className='flex items-center gap-3 flex-wrap'>
            <h1 className='font-serif text-xl font-semibold text-foreground'>
              {order.orderNumber}
            </h1>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${ORDER_STATUS_COLORS[order.status as OrderStatus]}`}
            >
              {ORDER_STATUS_LABELS[order.status as OrderStatus]}
            </span>
          </div>
          <p className='text-xs text-muted-foreground mt-0.5'>
            Created {createdDate}
          </p>
        </div>
        <Button
          variant='outline'
          size='sm'
          className='h-8 text-xs gap-1.5 hidden sm:flex'
          onClick={handlePrint}
        >
          <Printer size={12} />
          Print
        </Button>
      </div>
    </>
  );
}
