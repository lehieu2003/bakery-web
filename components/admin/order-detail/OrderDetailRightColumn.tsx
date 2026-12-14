'use client';

import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ORDER_STATUS_LABELS } from '@/lib/admin-data';
import { isAwaitingRefund } from '@/lib/orders/presentation';
import type { OrderStatus } from '@/types/api.types';
import type { OrderDetailState } from './useOrderDetailState';
import type { OrderDetailDerived } from './deriveOrderDetail';

export default function OrderDetailRightColumn({
  ctx,
  derived,
  order,
}: {
  ctx: OrderDetailState;
  derived: OrderDetailDerived;
  order: NonNullable<OrderDetailState['order']>;
}) {
  const {
    updateMutation,
    setRefundOpen,
    selectedStatus,
    setSelectedStatus,
    setCancelOpen,
  } = ctx;
  const {
    nextStatuses,
    handleUpdateStatus,
  } = derived;
  return (
    <>
        {/* Right column */}
        <div className='space-y-4'>
          {/* Customer Info */}
          <div className='bg-card rounded-xl border border-border shadow-sm p-5'>
            <h2 className='text-sm font-semibold text-foreground mb-3 pb-2 border-b border-border'>
              Customer
            </h2>
            <div className='space-y-2.5'>
              <div>
                <p className='text-xs text-muted-foreground uppercase tracking-wide'>
                  Name
                </p>
                <p className='text-xs text-foreground font-medium'>
                  {order.customerName}
                </p>
              </div>
              <div>
                <p className='text-xs text-muted-foreground uppercase tracking-wide'>
                  Phone
                </p>
                <p className='text-xs text-foreground'>{order.customerPhone}</p>
              </div>
              {order.customerEmail && (
                <div>
                  <p className='text-xs text-muted-foreground uppercase tracking-wide'>
                    Email
                  </p>
                  <p className='text-xs text-foreground'>
                    {order.customerEmail}
                  </p>
                </div>
              )}
              {order.customerAddress && (
                <div>
                  <p className='text-xs text-muted-foreground uppercase tracking-wide'>
                    Address
                  </p>
                  <p className='text-xs text-foreground'>
                    {order.customerAddress}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Payment Info */}
          <div className='bg-card rounded-xl border border-border shadow-sm p-5'>
            <h2 className='text-sm font-semibold text-foreground mb-3 pb-2 border-b border-border'>
              Payment
            </h2>
            <div className='space-y-2.5'>
              <div>
                <p className='text-xs text-muted-foreground uppercase tracking-wide'>
                  Method
                </p>
                <p className='text-xs text-foreground font-medium'>
                  {order.paymentMethod || 'N/A'}
                </p>
              </div>
              <div>
                <p className='text-xs text-muted-foreground uppercase tracking-wide'>
                  Status
                </p>
                <p className='text-xs text-foreground'>
                  {order.payment?.status || order.paymentMethod || 'N/A'}
                </p>
              </div>
              {isAwaitingRefund(order.status, order.payment?.status) && (
                <div className='rounded-lg border border-rose-200 bg-rose-50 p-3 space-y-2'>
                  <p className='text-xs font-medium text-rose-700'>
                    Needs refund
                  </p>
                  <p className='text-xs text-rose-700/80'>
                    This order was cancelled after the customer paid. Refund it
                    on the {order.payment?.provider ?? 'gateway'} merchant portal,
                    then record it here.
                  </p>
                  <Button
                    size='sm'
                    variant='outline'
                    className='h-7 text-xs'
                    onClick={() => setRefundOpen(true)}
                  >
                    Mark as refunded
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          {nextStatuses.length > 0 && (
            <div className='bg-card rounded-xl border border-border shadow-sm p-5'>
              <h2 className='text-sm font-semibold text-foreground mb-3 pb-2 border-b border-border'>
                Update Status
              </h2>
              <div className='space-y-3'>
                <Select
                  value={selectedStatus}
                  onValueChange={(v) => setSelectedStatus(v as OrderStatus)}
                >
                  <SelectTrigger className='h-9 text-xs'>
                    <SelectValue placeholder='Select new status' />
                  </SelectTrigger>
                  <SelectContent>
                    {nextStatuses
                      .filter((s: OrderStatus) => s !== 'CANCELLED')
                      .map((status: OrderStatus) => (
                        <SelectItem
                          key={status}
                          value={status}
                          className='text-xs'
                        >
                          {ORDER_STATUS_LABELS[status]}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <Button
                  size='sm'
                  className='w-full h-8 text-xs'
                  onClick={handleUpdateStatus}
                  disabled={!selectedStatus || updateMutation.isPending}
                >
                  {updateMutation.isPending ? (
                    <Loader2 className='w-3 h-3 animate-spin' />
                  ) : (
                    'Update Status'
                  )}
                </Button>
                {nextStatuses.includes('CANCELLED') && (
                  <Button
                    variant='outline'
                    size='sm'
                    className='w-full h-8 text-xs text-destructive hover:text-destructive'
                    onClick={() => setCancelOpen(true)}
                  >
                    Cancel Order
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
    </>
  );
}
