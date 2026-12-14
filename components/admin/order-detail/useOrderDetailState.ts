'use client';

import { use, useRef, useState } from 'react';
import { useOrder, useOrderAudit, useMarkOrderRefunded, useOrderInvestigation, useUpdateOrder } from '@/hooks/admin/use-orders';
import type { OrderStatus } from '@/types/api.types';

export function useOrderDetailState({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: order, isLoading, error } = useOrder(id);
  const {
    data: orderAudit,
    isLoading: auditLoading,
    error: auditError,
  } = useOrderAudit(id, 1, 10);
  const {
    data: investigation,
    isLoading: investigationLoading,
    error: investigationError,
  } = useOrderInvestigation(id);
  const updateMutation = useUpdateOrder();
  const refundMutation = useMarkOrderRefunded();
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundNote, setRefundNote] = useState('');

  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | ''>('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (!order) return;
    const printWindow = window.open('', '_blank', 'width=800,height=900');
    if (!printWindow) return;
    const content = printRef.current?.innerHTML ?? '';
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Order ${order.orderNumber}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; color: #1a1a1a; padding: 32px; }
            h1 { font-size: 22px; font-weight: 700; margin-bottom: 2px; }
            h2 { font-size: 13px; font-weight: 600; margin-bottom: 10px; color: #555; text-transform: uppercase; letter-spacing: 0.05em; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 20px; border-bottom: 2px solid #1a1a1a; margin-bottom: 24px; }
            .brand { font-size: 11px; color: #888; margin-top: 4px; }
            .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; border: 1px solid currentColor; }
            .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }
            .section { margin-bottom: 24px; }
            .label { font-size: 10px; color: #888; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 3px; }
            .value { font-size: 13px; color: #1a1a1a; }
            table { width: 100%; border-collapse: collapse; }
            th { text-align: left; font-size: 11px; color: #888; font-weight: 500; padding: 8px 12px; border-bottom: 1px solid #e5e5e5; }
            td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; font-size: 13px; vertical-align: middle; }
            .item-name { font-weight: 600; }
            .totals { width: 280px; margin-left: auto; margin-top: 16px; }
            .total-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 13px; }
            .total-row.grand { font-size: 15px; font-weight: 700; border-top: 2px solid #1a1a1a; padding-top: 10px; margin-top: 6px; }
            .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #aaa; border-top: 1px dashed #ddd; padding-top: 16px; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>${content}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 300);
  };

  return {
    params,
    id,
    order,
    isLoading,
    error,
    orderAudit,
    auditLoading,
    auditError,
    investigation,
    investigationLoading,
    investigationError,
    updateMutation,
    refundMutation,
    refundOpen,
    setRefundOpen,
    refundNote,
    setRefundNote,
    selectedStatus,
    setSelectedStatus,
    cancelOpen,
    setCancelOpen,
    cancelReason,
    setCancelReason,
    printRef,
    handlePrint,
  };
}

export type OrderDetailState = ReturnType<typeof useOrderDetailState>;
