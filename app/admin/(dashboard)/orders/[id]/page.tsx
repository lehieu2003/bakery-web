'use client';

import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

import { useOrderDetailState } from '@/components/admin/order-detail/useOrderDetailState';
import { deriveOrderDetail } from '@/components/admin/order-detail/deriveOrderDetail';
import OrderDetailHeader from '@/components/admin/order-detail/OrderDetailHeader';
import OrderDetailLeftColumn from '@/components/admin/order-detail/OrderDetailLeftColumn';
import OrderDetailRightColumn from '@/components/admin/order-detail/OrderDetailRightColumn';
import OrderAuditSection from '@/components/admin/order-detail/OrderAuditSection';
import OrderInvestigationSection from '@/components/admin/order-detail/OrderInvestigationSection';
import OrderPrintTemplate from '@/components/admin/order-detail/OrderPrintTemplate';
import OrderCancelDialog from '@/components/admin/order-detail/OrderCancelDialog';
import OrderRefundDialog from '@/components/admin/order-detail/OrderRefundDialog';

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = useOrderDetailState({ params });
  const {
    order,
    isLoading,
    error,
  } = ctx;


  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-100'>
        <Loader2 className='w-8 h-8 animate-spin text-primary' />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className='text-center py-20'>
        <p className='text-muted-foreground text-sm'>Order not found.</p>
        <Link href='/admin/orders'>
          <Button variant='outline' size='sm' className='mt-4 text-xs'>
            Back to Orders
          </Button>
        </Link>
      </div>
    );
  }

  const derived = deriveOrderDetail(ctx, order);

  return (
    <>
      <OrderDetailHeader ctx={ctx} derived={derived} order={order} />

      <div className='grid lg:grid-cols-3 gap-4'>
        <OrderDetailLeftColumn order={order} />

        <OrderDetailRightColumn ctx={ctx} derived={derived} order={order} />
      </div>

      <OrderAuditSection ctx={ctx} />

      <OrderInvestigationSection ctx={ctx} />

      <OrderPrintTemplate ctx={ctx} derived={derived} order={order} />

      <OrderCancelDialog ctx={ctx} derived={derived} order={order} />

      <OrderRefundDialog ctx={ctx} order={order} />
    </>
  );
}
