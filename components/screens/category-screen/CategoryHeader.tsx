'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { categoryHrefFromTrail } from '@/lib/category-path';
import type { CategoryScreenState } from './useCategoryScreenState';

export default function CategoryHeader({
  ctx,
}: {
  ctx: CategoryScreenState;
}) {
  const {
    categoryTrail,
    parentCategory,
    title,
    subtitle,
  } = ctx;
  return (
    <>
      <div className='border-b border-border/60 bg-card'>
        <div className='max-w-7xl mx-auto px-6 lg:px-8 py-10'>
          <Link
            href={
              parentCategory
                ? categoryHrefFromTrail(categoryTrail.slice(0, -1))
                : '/'
            }
            className='flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-5'
          >
            <ChevronLeft size={16} />
            {parentCategory ? `Về ${parentCategory.name}` : 'Về trang chủ'}
          </Link>
          <h1 className='font-serif text-4xl font-semibold text-foreground mb-2'>
            {title}
          </h1>
          {subtitle && (
            <p className='text-muted-foreground text-sm max-w-lg leading-relaxed'>
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
