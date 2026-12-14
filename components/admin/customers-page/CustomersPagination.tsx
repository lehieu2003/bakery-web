'use client';

import { Button } from '@/components/ui/button';
import type { CustomersPageState } from './useCustomersPageState';
import type { CustomersPageDerived } from './deriveCustomersPage';

export default function CustomersPagination({
  ctx,
  derived,
}: {
  ctx: CustomersPageState;
  derived: CustomersPageDerived;
}) {
  const {
    page,
    setPage,
  } = ctx;
  const {
    pagination,
  } = derived;
  return (
    <>
      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className='flex items-center justify-center gap-2 mt-4'>
          <Button
            variant='outline'
            size='sm'
            className='h-8 text-xs'
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className='text-xs text-muted-foreground'>
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant='outline'
            size='sm'
            className='h-8 text-xs'
            disabled={page === pagination.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </>
  );
}
