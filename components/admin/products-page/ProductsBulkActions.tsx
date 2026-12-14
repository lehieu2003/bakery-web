'use client';

import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ProductsPageState } from './useProductsPageState';

export default function ProductsBulkActions({
  ctx,
}: {
  ctx: ProductsPageState;
}) {
  const {
    selectedIds,
    setSelectedIds,
    setBulkDeleteOpen,
  } = ctx;
  return (
    <>
      {/* Bulk actions */}
      {selectedIds.length > 0 && (
        <div className='flex items-center gap-2 px-4 py-2 bg-primary/5 border border-primary/20 rounded-lg mb-4'>
          <span className='text-xs font-medium text-primary'>
            {selectedIds.length} selected
          </span>
          <div className='flex items-center gap-1.5 ml-auto'>
            <Button
              variant='outline'
              size='sm'
              className='h-7 text-xs text-destructive border-destructive/30 hover:bg-destructive/10'
              onClick={() => setBulkDeleteOpen(true)}
            >
              <Trash2 size={12} className='mr-1' />
              Delete
            </Button>
            <Button
              variant='outline'
              size='sm'
              className='h-7 text-xs'
              onClick={() => setSelectedIds([])}
            >
              Clear
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
