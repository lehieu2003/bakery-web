'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Eye, ArrowRight } from 'lucide-react';
import type { BlogPost } from '@/types/api.types';
import { PLACEHOLDER_BLUR, formatDate } from './helpers';

// ─── Regular Blog Post Card ───────────────────────────────────────────────────
export default function BlogPostCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className='group flex flex-col bg-card rounded-2xl border border-border/70 overflow-hidden hover:border-primary/40 hover:shadow-lg transition-all'
      aria-label={`Read: ${post.title}`}
    >
      {/* Thumbnail */}
      <div className='relative aspect-[16/9] bg-secondary overflow-hidden flex-shrink-0'>
        <Image
          src={post.coverUrl ?? ''}
          alt={post.title}
          fill
          loading='lazy'
          sizes='(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
          placeholder='blur'
          blurDataURL={PLACEHOLDER_BLUR}
          className='object-cover transition-transform duration-500 group-hover:scale-105'
        />

        {post.category && (
          <span className='absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold tracking-widest uppercase bg-primary text-primary-foreground shadow-sm'>
            {post.category.name}
          </span>
        )}
      </div>

      {/* Body */}
      <div className='flex flex-col flex-1 p-5'>
        <h3 className='font-serif text-base font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors mb-2 text-balance'>
          {post.title}
        </h3>
        {post.excerpt && (
          <p className='text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4 flex-1'>
            {post.excerpt}
          </p>
        )}

        {/* Footer row */}
        <div className='flex items-center justify-between mt-auto pt-3 border-t border-border/50 text-xs text-muted-foreground'>
          <div className='flex items-center gap-3'>
            {post.publishedAt && (
              <span className='flex items-center gap-1'>
                <Calendar size={12} />
                {formatDate(post.publishedAt)}
              </span>
            )}
            {post.viewCount > 0 && (
              <span className='flex items-center gap-1'>
                <Eye size={12} />
                {post.viewCount.toLocaleString()}
              </span>
            )}
          </div>
          <span className='flex items-center gap-1 text-primary font-medium group-hover:gap-1.5 transition-all'>
            Đọc <ArrowRight size={12} />
          </span>
        </div>
      </div>
    </Link>
  );
}
