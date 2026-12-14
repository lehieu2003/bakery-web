import type { OrderStatus } from '@/types/api.types';
import type { OrderDetailState } from './useOrderDetailState';
import { NEXT_STATUSES } from './constants';

export function deriveOrderDetail(ctx: OrderDetailState, order: NonNullable<OrderDetailState['order']>) {
  const {
    updateMutation,
    selectedStatus,
    setSelectedStatus,
    setCancelOpen,
    cancelReason,
    setCancelReason,
  } = ctx;
  const nextStatuses: OrderStatus[] = (order.status ? NEXT_STATUSES[order.status as OrderStatus] : undefined) ?? [];

  const handleUpdateStatus = async () => {
    if (selectedStatus) {
      await updateMutation.mutateAsync({
        id: order.id,
        data: { status: selectedStatus as OrderStatus },
      });
      setSelectedStatus('');
    }
  };

  const handleCancel = async () => {
    await updateMutation.mutateAsync({
      id: order.id,
      data: { status: 'CANCELLED', notes: cancelReason },
    });
    setCancelOpen(false);
    setCancelReason('');
  };

  const createdDate = new Date(order.createdAt).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    nextStatuses,
    handleUpdateStatus,
    handleCancel,
    createdDate,
  };
}

export type OrderDetailDerived = ReturnType<typeof deriveOrderDetail>;
