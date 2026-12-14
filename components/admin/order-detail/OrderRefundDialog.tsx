'use client';

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import type { OrderDetailState } from './useOrderDetailState';

export default function OrderRefundDialog({
  ctx,
  order,
}: {
  ctx: OrderDetailState;
  order: NonNullable<OrderDetailState['order']>;
}) {
  const {
    refundMutation,
    refundOpen,
    setRefundOpen,
    refundNote,
    setRefundNote,
  } = ctx;
  return (
    <>
      {/* Refund Dialog */}
      <AlertDialog open={refundOpen} onOpenChange={setRefundOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className='text-base'>
              Mark as refunded?
            </AlertDialogTitle>
            <AlertDialogDescription className='text-xs'>
              Only confirm after the refund has gone through on the{' '}
              {order.payment?.provider ?? 'gateway'} merchant portal. Add the
              refund reference for the audit log (optional):
            </AlertDialogDescription>
          </AlertDialogHeader>
          <textarea
            className='w-full h-20 px-3 py-2 text-xs border border-border rounded-lg resize-none focus-visible:outline-none focus:ring-2 focus:ring-primary/20'
            placeholder='Refund reference / note...'
            value={refundNote}
            onChange={(e) => setRefundNote(e.target.value)}
          />
          <AlertDialogFooter>
            <AlertDialogCancel className='h-8 text-xs'>Back</AlertDialogCancel>
            <AlertDialogAction
              className='h-8 text-xs'
              disabled={refundMutation.isPending}
              onClick={async () => {
                await refundMutation.mutateAsync({
                  id: order.id,
                  note: refundNote.trim() || undefined,
                });
                setRefundNote('');
              }}
            >
              Mark as refunded
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
