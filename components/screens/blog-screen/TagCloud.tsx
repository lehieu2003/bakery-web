'use client';

import { Tag } from 'lucide-react';
import type { BlogTag } from '@/types/api.types';

// ─── Sidebar – Tags ───────────────────────────────────────────────────────────
export default function TagCloud({
  tags,
  activeSlug,
  onSelect,
}: {
  tags: BlogTag[];
  activeSlug: string;
  onSelect: (slug: string) => void;
}) {
  if (tags.length === 0) return null;
  return (
    <div className='bg-card rounded-2xl border border-border p-5'>
      <h3 className='font-serif text-sm font-semibold text-foreground mb-4 uppercase tracking-widest'>
        Thẻ
      </h3>
      <div className='flex flex-wrap gap-2'>
        {tags.map((tag) => (
          <button
            key={tag.id}
            onClick={() => onSelect(activeSlug === tag.slug ? '' : tag.slug)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              activeSlug === tag.slug
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-border text-muted-foreground hover:border-primary/50 hover:text-primary'
            }`}
          >
            <Tag size={10} />
            {tag.name}
          </button>
        ))}
      </div>
    </div>
  );
}
