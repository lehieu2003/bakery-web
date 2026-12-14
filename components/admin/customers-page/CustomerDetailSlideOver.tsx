'use client';

import type { CustomersPageState } from './useCustomersPageState';
import CustomerDetailPanel from './CustomerDetailPanel';

export default function CustomerDetailSlideOver({
  ctx,
}: {
  ctx: CustomersPageState;
}) {
  const {
    selectedCustomer,
    setSelectedCustomer,
  } = ctx;
  return (
    <>
      {/* Customer detail slide-over */}
      {selectedCustomer && (
        <CustomerDetailPanel
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
        />
      )}
    </>
  );
}
