'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import type { ProductDetailDerived } from './deriveProductDetail';

export default function ProductBreadcrumb({
  derived,
}: {
  derived: ProductDetailDerived;
}) {
  const {
    categoryName,
    categoryHref,
  } = derived;
  return (
    <>
      {/* Breadcrumb */}
      <div className='border-b border-border/60 bg-card'>
        <div className='max-w-7xl mx-auto px-6 lg:px-8 py-4'>
          <Link
            href={categoryHref}
            className='flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors'
          >
            <ChevronLeft size={16} />
            {categoryName || 'Back'}
          </Link>
        </div>
      </div>
    </>
  );
}
