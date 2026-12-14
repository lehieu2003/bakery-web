'use client';

import type { CategoryScreenProps } from './category-screen/types';

import { useCategoryScreenState } from './category-screen/useCategoryScreenState';
import CategoryHeader from './category-screen/CategoryHeader';
import CategoryInvalidNotice from './category-screen/CategoryInvalidNotice';
import CategoryFiltersSidebar from './category-screen/CategoryFiltersSidebar';
import CategoryProductGrid from './category-screen/CategoryProductGrid';

export default function CategoryScreen({ slugPath }: CategoryScreenProps) {
  const ctx = useCategoryScreenState({ slugPath });
  const {
    shouldShowInvalidCategory,
  } = ctx;


  return (
    <div className='bg-background'>
      <CategoryHeader ctx={ctx} />

      <div className='max-w-7xl mx-auto px-6 lg:px-8 py-10 flex gap-10'>
        {shouldShowInvalidCategory ? (
          <CategoryInvalidNotice />
        ) : (
          <>
            <CategoryFiltersSidebar ctx={ctx} />

            <CategoryProductGrid ctx={ctx} />
          </>
        )}
      </div>
    </div>
  );
}
