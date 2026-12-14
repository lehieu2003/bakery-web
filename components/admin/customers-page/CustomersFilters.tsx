'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { CustomersPageState } from './useCustomersPageState';
import type { LevelFilter } from './types';

export default function CustomersFilters({
  ctx,
}: {
  ctx: CustomersPageState;
}) {
  const {
    search,
    setSearch,
    levelFilter,
    setLevelFilter,
    setPage,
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
            placeholder='Search name, email, phone...'
            className='pl-8 h-8 text-xs'
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className='flex rounded-lg border border-border overflow-hidden bg-card'>
          {(['ALL', 'SILVER', 'GOLD', 'PLATINUM'] as LevelFilter[]).map((l) => (
            <button
              key={l}
              onClick={() => {
                setLevelFilter(l);
                setPage(1);
              }}
              className={cn(
                'px-3 py-1.5 text-xs font-medium transition-colors',
                levelFilter === l
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted',
              )}
            >
              {l === 'ALL' ? 'All' : l}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
