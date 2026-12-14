'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { NotificationsPageState } from './useNotificationsPageState';
import { statusConfig } from './constants';

export default function NotificationsFilters({
  ctx,
}: {
  ctx: NotificationsPageState;
}) {
  const {
    search,
    setSearch,
    filterStatus,
    setFilterStatus,
    setPage,
  } = ctx;
  return (
    <>
      <div className='flex flex-wrap gap-2 mb-4'>
        <div className='relative flex-1 min-w-48 max-w-xs'>
          <Search
            size={13}
            className='absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none'
          />
          <Input
            placeholder='Search notifications...'
            className='pl-8 h-8 text-xs'
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className='flex gap-1'>
          {(['all', 'DRAFT', 'PUBLISHED', 'ARCHIVED'] as const).map((value) => (
            <button
              key={value}
              onClick={() => {
                setFilterStatus(value);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterStatus === value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/50 text-muted-foreground hover:bg-muted'
              }`}
            >
              {value === 'all' ? 'All' : statusConfig[value].label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
