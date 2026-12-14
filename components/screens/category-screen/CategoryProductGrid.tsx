'use client';

import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import ProductCard from '@/components/screens/ProductCard';
import type { CategoryScreenState } from './useCategoryScreenState';
import { SORT_OPTIONS } from './constants';

export default function CategoryProductGrid({
  ctx,
}: {
  ctx: CategoryScreenState;
}) {
  const {
    keyword,
    setKeyword,
    sort,
    setSort,
    subCategoryId,
    setPage,
    subCategories,
    isLoading,
    products,
    pagination,
    handleSelectSubCategory,
    renderFilterPanel,
  } = ctx;
  return (
    <>
            {/* Product grid */}
            <div className='flex-1 min-w-0'>
              {/* mr-12 keeps the panel clear of the floating order button on the right edge */}
              <div className='mb-5 mr-12 rounded-2xl border border-border/60 bg-card p-4 lg:hidden'>
                <label className='mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground'>
                  Từ khóa
                </label>
                <div className='relative'>
                  <Search
                    size={16}
                    className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground'
                  />
                  <input
                    type='text'
                    value={keyword}
                    onChange={(event) => {
                      setKeyword(event.target.value);
                      setPage(1);
                    }}
                    placeholder='Tìm trong danh mục này'
                    className='h-10 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none transition-colors focus:border-primary'
                  />
                </div>
              </div>

              {/* Mobile sub-category chips */}
              {subCategories.length > 0 && (
                <div className='lg:hidden flex gap-2 overflow-x-auto pb-3 mb-3 scrollbar-hide'>
                  <button
                    onClick={() => handleSelectSubCategory('all')}
                    className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      subCategoryId === 'all'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border text-muted-foreground bg-card'
                    }`}
                  >
                    Tất cả
                  </button>
                  {subCategories.map((sub: { id: string; name: string }) => (
                    <button
                      key={sub.id}
                      onClick={() => handleSelectSubCategory(sub.id)}
                      className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        subCategoryId === sub.id
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'border-border text-muted-foreground bg-card'
                      }`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              )}

              {/* mr-12 keeps the panel clear of the floating order button on the right edge */}
              <div className='mb-5 mr-12 rounded-2xl border border-border/60 bg-card p-4 lg:hidden'>
                <div className='mb-3 flex items-center gap-2'>
                  <SlidersHorizontal
                    size={15}
                    className='text-muted-foreground'
                  />
                  <p className='text-xs font-semibold uppercase tracking-widest text-muted-foreground'>
                    Bộ lọc
                  </p>
                </div>
                {renderFilterPanel()}
              </div>

              {/* Mobile sort chips */}
              <div className='lg:hidden flex gap-2 overflow-x-auto pb-3 mb-5 scrollbar-hide'>
                {SORT_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => {
  setSort(value);
  setPage(1);
}}
                    className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      sort === value
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border text-muted-foreground bg-card'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className='flex items-center justify-between mb-6'>
                <p className='text-sm text-muted-foreground'>
                  {pagination?.total ?? products.length} sản phẩm
                </p>
              </div>

              <div className='grid grid-cols-2 md:grid-cols-3 gap-5'>
                {isLoading ? (
                  // Loading skeleton
                  [...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className='bg-card rounded-2xl border border-border/50 overflow-hidden animate-pulse'
                    >
                      <div className='w-full' style={{ paddingBottom: '100%' }}>
                        <div className='bg-secondary h-full' />
                      </div>
                      <div className='p-4 space-y-2'>
                        <div className='h-4 bg-secondary rounded' />
                        <div className='h-3 bg-secondary rounded w-2/3' />
                      </div>
                    </div>
                  ))
                ) : products.length > 0 ? (
                  products.map((p) => <ProductCard key={p.id} product={p} />)
                ) : (
                  <div className='col-span-full text-center py-12 text-muted-foreground'>
                    Chưa có sản phẩm trong danh mục này
                  </div>
                )}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <div className='mt-8 flex items-center justify-center gap-2'>
                  <button
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={pagination.page <= 1}
                    className='inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50'
                  >
                    <ChevronLeft size={14} />
                    Trang trước
                  </button>
                  <span className='px-3 text-sm text-muted-foreground'>
                    Trang {pagination.page} / {pagination.totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setPage((prev) =>
                        Math.min(pagination.totalPages, prev + 1),
                      )
                    }
                    disabled={pagination.page >= pagination.totalPages}
                    className='inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50'
                  >
                    Trang sau
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>
    </>
  );
}
