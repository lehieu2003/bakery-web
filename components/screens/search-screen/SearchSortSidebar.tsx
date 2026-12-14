'use client';

import type { SearchScreenState } from './useSearchScreenState';
import { SORT_OPTIONS } from './constants';

export default function SearchSortSidebar({
  ctx,
}: {
  ctx: SearchScreenState;
}) {
  const {
    sort,
    setSort,
    setPage,
    renderFilterPanel,
  } = ctx;
  return (
    <>
        {/* Sidebar sort */}
        <aside className='hidden lg:block w-60 flex-shrink-0'>
          <div className='sticky top-24 rounded-2xl border border-border/60 bg-card overflow-hidden'>
            <div className='px-5 py-4 border-b border-border/40 bg-secondary/30'>
              <p className='text-xs font-semibold text-muted-foreground uppercase tracking-widest'>
                Sắp xếp
              </p>
            </div>
            <div className='p-4'>
              {renderFilterPanel()}
              <div className='my-5 border-t border-border/40' />
              <div className='space-y-1'>
                {SORT_OPTIONS.map(({ value, label, icon }) => (
                  <button
                    key={value}
                    onClick={() => {
                      setSort(value);
                      setPage(1);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all ${
                      sort === value
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                    }`}
                  >
                    <span
                      className={`flex-shrink-0 ${sort === value ? 'text-primary' : 'text-muted-foreground'}`}
                    >
                      {icon}
                    </span>
                    {label}
                    {sort === value && (
                      <span className='ml-auto w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0' />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>
    </>
  );
}
