'use client';

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import type { OrderDetailState } from './useOrderDetailState';
import type { OrderDetailDerived } from './deriveOrderDetail';

export default function OrderCancelDialog({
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
    cancelOpen,
    setCancelOpen,
    cancelReason,
    setCancelReason,
  } = ctx;
  const {
    handleCancel,
  } = derived;
  return (
    <>
      {/* Cancel Dialog */}
      <AlertDialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className='text-base'>
              Cancel Order?
            </AlertDialogTitle>
            <AlertDialogDescription className='text-xs'>
              This action cannot be undone. Please provide a reason:
            </AlertDialogDescription>
            {order.payment?.status === 'PAID' && (
              <p className='text-xs text-rose-700'>
                The customer has already paid via {order.payment.provider}.
                Cancelling does not refund them: the order will be flagged
                &ldquo;Needs refund&rdquo; until you refund it on the gateway
                portal and mark it refunded.
              </p>
            )}
          </AlertDialogHeader>
          <textarea
            className='w-full h-20 px-3 py-2 text-xs border border-border rounded-lg resize-none focus-visible:outline-none focus:ring-2 focus:ring-primary/20'
            placeholder='Reason for cancellation...'
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          />
          <AlertDialogFooter>
            <AlertDialogCancel className='h-8 text-xs'>
              Keep Order
            </AlertDialogCancel>
            <AlertDialogAction
              className='h-8 text-xs bg-destructive hover:bg-destructive/90'
              onClick={handleCancel}
              disabled={updateMutation.isPending}
            >
              Cancel Order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
