'use client';

import { Button } from '@/components/ui/button';
import type { ProductsPageState } from './useProductsPageState';

export default function ProductsPagination({
  ctx,
}: {
  ctx: ProductsPageState;
}) {
  const {
    page,
    setPage,
    pagination,
  } = ctx;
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
