'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ProductsPageState } from './useProductsPageState';

export default function ProductsPageHeader({
  ctx,
}: {
  ctx: ProductsPageState;
}) {
  const {
    pagination,
    filtered,
  } = ctx;
  return (
    <>
      {/* Header */}
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h1 className='font-serif text-xl font-semibold text-foreground'>
            Products
          </h1>
          <p className='text-xs text-muted-foreground mt-0.5'>
            {pagination?.total || filtered.length} product
            {(pagination?.total || filtered.length) !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href='/admin/products/new'>
          <Button size='sm' className='h-8 text-xs gap-1.5'>
            <Plus size={13} />
            Add Product
          </Button>
        </Link>
      </div>
    </>
  );
}
