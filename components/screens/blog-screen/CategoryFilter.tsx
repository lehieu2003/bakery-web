'use client';

import type { BlogCategory } from '@/types/api.types';

// ─── Sidebar – Categories ─────────────────────────────────────────────────────
export default function CategoryFilter({
  categories,
  activeSlug,
  onSelect,
}: {
  categories: BlogCategory[];
  activeSlug: string;
  onSelect: (slug: string) => void;
}) {
  if (categories.length === 0) return null;
  return (
    <div className='bg-card rounded-2xl border border-border p-5'>
      <h3 className='font-serif text-sm font-semibold text-foreground mb-4 uppercase tracking-widest'>
        Danh mục
      </h3>
      <ul className='space-y-1'>
        <li>
          <button
            onClick={() => onSelect('')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${
              activeSlug === ''
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
            }`}
          >
            Tất cả bài viết
          </button>
        </li>
        {categories.map((cat) => (
          <li key={cat.id}>
            <button
              onClick={() => onSelect(cat.slug)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${
                activeSlug === cat.slug
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              <span>{cat.name}</span>
              {cat._count !== undefined && (
                <span className='text-xs text-muted-foreground/60'>
                  {cat._count.posts}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
