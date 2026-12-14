'use client';

import type { CustomersPageDerived } from './deriveCustomersPage';

export default function CustomersHeader({
  derived,
}: {
  derived: CustomersPageDerived;
}) {
  const {
    pagination,
    customers,
  } = derived;
  return (
    <>
      {/* Header */}
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h1 className='font-serif text-xl font-semibold text-foreground'>
            Customers
          </h1>
          <p className='text-xs text-muted-foreground mt-0.5'>
            {pagination?.total || customers.length} customer
            {(pagination?.total || customers.length) !== 1 ? 's' : ''}
          </p>
        </div>
      </div>
    </>
  );
}
