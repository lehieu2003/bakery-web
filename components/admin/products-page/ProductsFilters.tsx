'use client';

import React from 'react';
import { Search, Filter, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { Category } from '@/types/api.types';
import type { ProductsPageState } from './useProductsPageState';

export default function ProductsFilters({
  ctx,
}: {
  ctx: ProductsPageState;
}) {
  const {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    setPage,
    categories,
  } = ctx;
  return (
    <>
      {/* Filters */}
      <div className='flex flex-wrap gap-2 mb-4'>
        <div className='relative flex-1 min-w-48 max-w-sm'>
          <Search
            size={13}
            className='absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none'
          />
          <Input
            placeholder='Search products...'
            className='pl-8 h-8 text-xs'
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {/* Status filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='outline' size='sm' className='h-8 text-xs gap-1.5'>
              <Filter size={12} />
              {statusFilter === 'ALL' ? 'Status' : statusFilter}
              <ChevronDown size={11} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-32'>
            {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((s) => (
              <DropdownMenuItem
                key={s}
                className={cn('text-xs', statusFilter === s && 'font-semibold')}
                onClick={() => setStatusFilter(s)}
              >
                {s === 'ALL' ? 'All Status' : s}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Category filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='outline' size='sm' className='h-8 text-xs gap-1.5'>
              Category:{' '}
              {categoryFilter === 'ALL'
                ? 'All'
                : categories?.find((c: Category) => c.id === categoryFilter)
                    ?.name || 'All'}
              <ChevronDown size={11} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-44'>
            <DropdownMenuItem
              className={cn(
                'text-xs',
                categoryFilter === 'ALL' && 'font-semibold',
              )}
              onClick={() => {
                setCategoryFilter('ALL');
                setPage(1);
              }}
            >
              All Categories
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {(categories || []).map((c: Category) => (
              <React.Fragment key={c.id}>
                <DropdownMenuItem
                  className={cn(
                    'text-xs font-medium',
                    categoryFilter === c.id && 'font-semibold',
                  )}
                  onClick={() => {
                    setCategoryFilter(c.id);
                    setPage(1);
                  }}
                >
                  {c.name}
                </DropdownMenuItem>
                {c.children?.map((child) => (
                  <DropdownMenuItem
                    key={child.id}
                    className={cn(
                      'text-xs pl-6',
                      categoryFilter === child.id && 'font-semibold',
                    )}
                    onClick={() => {
                      setCategoryFilter(child.id);
                      setPage(1);
                    }}
                  >
                    └ {child.name}
                  </DropdownMenuItem>
                ))}
              </React.Fragment>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
}
