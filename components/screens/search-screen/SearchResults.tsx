'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Search, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { getProductImage } from '@/lib/utils';
import type { SearchScreenState } from './useSearchScreenState';
import { SORT_OPTIONS, PLACEHOLDER_BLUR } from './constants';

export default function SearchResults({
  ctx,
}: {
  ctx: SearchScreenState;
}) {
  const {
    query,
    sort,
    setSort,
    setPage,
    isLoading,
    pagination,
    products,
    hasActiveFilters,
    renderFilterPanel,
  } = ctx;
  return (
    <>
        {/* Results grid */}
        <div className='flex-1 min-w-0'>
          {/* mr-12 keeps the panel clear of the floating order button on the right edge */}
          <div className='mb-5 mr-12 rounded-2xl border border-border/60 bg-card p-4 lg:hidden'>
            <div className='mb-3 flex items-center gap-2'>
              <Search size={15} className='text-muted-foreground' />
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

          {query.length === 0 && !hasActiveFilters ? (
            <div className='py-20 text-center text-muted-foreground'>
              <Search size={40} className='mx-auto mb-4 opacity-30' />
              <p className='text-base'>Nhập từ khóa để tìm sản phẩm</p>
            </div>
          ) : isLoading ? (
            <div>
              <div className='flex items-center gap-3 mb-6'>
                <Loader2 size={16} className='animate-spin text-primary' />
                <p className='text-sm text-muted-foreground'>
                  Đang tìm kiếm...
                </p>
              </div>
              <div className='grid grid-cols-2 md:grid-cols-3 gap-5'>
                {[...Array(6)].map((_, i) => (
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
                ))}
              </div>
            </div>
          ) : products.length === 0 ? (
            <div className='py-20 text-center text-muted-foreground'>
              <Search size={40} className='mx-auto mb-4 opacity-30' />
              <p className='text-base'>
                Không tìm thấy sản phẩm nào cho{' '}
                <span className='text-foreground font-semibold'>
                  &quot;{query}&quot;
                </span>
              </p>
              <p className='text-sm mt-2'>Hãy thử từ khóa khác.</p>
            </div>
          ) : (
            <>
              <div className='flex items-center justify-between mb-6'>
                <p className='text-sm text-muted-foreground'>
                  Tìm thấy{' '}
                  <span className='font-semibold text-foreground'>
                    {pagination?.total ?? products.length}
                  </span>{' '}
                  sản phẩm
                  {query && (
                    <>
                      {' '}
                      cho{' '}
                      <span className='font-semibold text-foreground'>
                        &quot;{query}&quot;
                      </span>
                    </>
                  )}
                </p>
              </div>
              <div className='grid grid-cols-2 md:grid-cols-3 gap-5'>
                {products.map((p) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.slug}`}
                    className='bg-card rounded-2xl overflow-hidden border border-border/50 text-left hover:shadow-lg hover:border-border transition-all duration-300 group block'
                  >
                    <div
                      className='relative w-full overflow-hidden bg-secondary'
                      style={{ paddingBottom: '100%' }}
                    >
                      <Image
                        src={getProductImage(p)}
                        alt={p.name}
                        fill
                        loading='lazy'
                        sizes='(max-width: 768px) 50vw, 33vw'
                        placeholder='blur'
                        blurDataURL={PLACEHOLDER_BLUR}
                        className='object-cover group-hover:scale-105 transition-transform duration-500'
                      />
                    </div>
                    <div className='p-4'>
                      <p className='font-sans text-sm font-semibold text-foreground leading-snug text-balance'>
                        {p.name}
                      </p>
                      {p.shortDescription && (
                        <p className='text-xs text-muted-foreground mt-1 line-clamp-1 leading-relaxed'>
                          {p.shortDescription}
                        </p>
                      )}
                      <p className='font-sans text-base font-bold text-accent mt-2.5'>
                        {p.price.toLocaleString('vi-VN')}đ
                      </p>
                    </div>
                  </Link>
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <div className='mt-10 flex items-center justify-center gap-2'>
                  <button
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={pagination.page <= 1}
                    className='inline-flex items-center gap-1 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50'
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
                    className='inline-flex items-center gap-1 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50'
                  >
                    Trang sau
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
    </>
  );
}
