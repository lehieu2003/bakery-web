'use client';

import AuditLogList from '@/components/admin/AuditLogList';
import type { OrderDetailState } from './useOrderDetailState';

export default function OrderAuditSection({
  ctx,
}: {
  ctx: OrderDetailState;
}) {
  const {
    orderAudit,
    auditLoading,
    auditError,
  } = ctx;
  return (
    <>
      <div className='mt-4'>
        <AuditLogList
          title='Order Audit History'
          logs={orderAudit?.logs}
          isLoading={auditLoading}
          error={!!auditError}
          emptyText='No order audit entries yet.'
        />
      </div>
    </>
  );
}
