'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Eye, ArrowRight } from 'lucide-react';
import type { BlogPost } from '@/types/api.types';
import { PLACEHOLDER_BLUR, formatDate } from './helpers';

// ─── Hero Featured Post Card ──────────────────────────────────────────────────
export default function FeaturedPostCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className='group relative block rounded-3xl overflow-hidden border border-border bg-card hover:border-primary/40 transition-all hover:shadow-xl'
      aria-label={`Read featured post: ${post.title}`}
    >
      {/* Cover Image */}
      <div className='relative aspect-[16/7] bg-secondary overflow-hidden'>
        <Image
          src={post.coverUrl ?? ''}
          alt={post.title}
          fill
          priority
          sizes='(max-width: 768px) 100vw, 80vw'
          placeholder='blur'
          blurDataURL={PLACEHOLDER_BLUR}
          className='object-cover transition-transform duration-500 group-hover:scale-105'
        />

        {/* Gradient overlay */}
        <div className='absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent' />

        {/* Overlay content */}
        <div className='absolute bottom-0 left-0 right-0 p-6 lg:p-8 text-white'>
          {post.category && (
            <span className='inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-widest uppercase bg-primary/90 text-primary-foreground mb-3'>
              {post.category.name}
            </span>
          )}
          <h2 className='font-serif text-2xl lg:text-4xl font-bold leading-tight mb-3 text-balance group-hover:text-primary-foreground/90 transition-colors'>
            {post.title}
          </h2>
          {post.excerpt && (
            <p className='text-sm lg:text-base text-white/80 line-clamp-2 leading-relaxed max-w-2xl'>
              {post.excerpt}
            </p>
          )}
          <div className='flex items-center gap-4 mt-4 text-xs text-white/70'>
            {post.publishedAt && (
              <span className='flex items-center gap-1.5'>
                <Calendar size={13} />
                {formatDate(post.publishedAt)}
              </span>
            )}
            {post.viewCount > 0 && (
              <span className='flex items-center gap-1.5'>
                <Eye size={13} />
                {post.viewCount.toLocaleString()} lượt xem
              </span>
            )}
            <span className='ml-auto flex items-center gap-1.5 font-medium text-white group-hover:gap-2.5 transition-all'>
              Đọc bài viết <ArrowRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
