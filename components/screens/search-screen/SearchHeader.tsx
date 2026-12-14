'use client';

import Link from 'next/link';
import { Search, Loader2, ChevronLeft } from 'lucide-react';
import type { SearchScreenState } from './useSearchScreenState';

export default function SearchHeader({
  ctx,
}: {
  ctx: SearchScreenState;
}) {
  const {
    inputValue,
    isLoading,
    handleInputChange,
    handleSubmit,
  } = ctx;
  return (
    <>
      {/* Page header */}
      <div className='border-b border-border/60 bg-card'>
        <div className='max-w-7xl mx-auto px-6 lg:px-8 py-10'>
          <Link
            href='/'
            className='flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-5'
          >
            <ChevronLeft size={16} />
            Quay lại trang chủ
          </Link>
          <h1 className='font-serif text-4xl font-semibold text-foreground mb-6'>
            Tìm kiếm sản phẩm
          </h1>

          {/* Search input */}
          <form onSubmit={handleSubmit} className='relative max-w-2xl'>
            <input
              type='text'
              value={inputValue}
              onChange={handleInputChange}
              placeholder='Bạn tìm gì ở Phương Loan Bakery?'
              autoFocus
              className='w-full border border-border rounded-xl px-5 py-3.5 pr-12 text-sm text-foreground placeholder:text-muted-foreground bg-background focus-visible:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors'
            />
            <button
              type='submit'
              className='absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors'
              aria-label='Tìm kiếm'
            >
              {isLoading ? (
                <Loader2 size={18} className='animate-spin' />
              ) : (
                <Search size={18} />
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
