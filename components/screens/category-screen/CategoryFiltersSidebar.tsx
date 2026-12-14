'use client';

import { Search } from 'lucide-react';
import type { CategoryScreenState } from './useCategoryScreenState';
import { SORT_OPTIONS } from './constants';

export default function CategoryFiltersSidebar({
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
    handleSelectSubCategory,
    renderFilterPanel,
  } = ctx;
  return (
    <>
            {/* Sidebar filters */}
            <aside className='hidden lg:block w-60 flex-shrink-0'>
              <div className='sticky top-24 rounded-2xl border border-border/60 bg-card overflow-hidden'>
                <div className='px-5 py-4 border-b border-border/40 bg-secondary/30'>
                  <p className='text-xs font-semibold text-muted-foreground uppercase tracking-widest'>
                    Bộ lọc
                  </p>
                </div>

                <div className='p-4 space-y-6'>
                  <div>
                    <p className='mb-2 text-xs font-bold uppercase tracking-widest text-foreground'>
                      Từ khóa
                    </p>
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

                  {renderFilterPanel()}

                  <div className='border-t border-border/40' />

                  {/* Sub-categories */}
                  {subCategories.length > 0 && (
                    <div>
                      <p className='text-xs font-bold text-foreground uppercase tracking-widest mb-2.5'>
                        Danh mục con
                      </p>
                      <div className='flex flex-wrap gap-2'>
                        <button
                          onClick={() => handleSelectSubCategory('all')}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                            subCategoryId === 'all'
                              ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                              : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                          }`}
                        >
                          Tất cả
                        </button>
                        {subCategories.map(
                          (sub: { id: string; name: string }) => (
                            <button
                              key={sub.id}
                              onClick={() => handleSelectSubCategory(sub.id)}
                              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                                subCategoryId === sub.id
                                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                                  : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                              }`}
                            >
                              {sub.name}
                            </button>
                          ),
                        )}
                      </div>
                    </div>
                  )}

                  {/* Divider */}
                  {subCategories.length > 0 && (
                    <div className='border-t border-border/40' />
                  )}

                  {/* Sort */}
                  <div>
                    <p className='text-xs font-bold text-foreground uppercase tracking-widest mb-2.5'>
                      Sắp xếp theo
                    </p>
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
              </div>
            </aside>
    </>
  );
}
