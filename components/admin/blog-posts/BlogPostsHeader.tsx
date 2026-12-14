'use client';

import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { BlogPostsState } from './useBlogPostsState';

export default function BlogPostsHeader({
  ctx,
}: {
  ctx: BlogPostsState;
}) {
  const {
    pagination,
    openCreate,
  } = ctx;
  return (
    <>
      {/* Header */}
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h1 className='font-serif text-xl font-semibold text-foreground'>
            Bài viết Blog
          </h1>
          <p className='text-xs text-muted-foreground mt-0.5'>
            {pagination?.total || 0} bài viết
          </p>
        </div>
        <Button size='sm' className='h-8 text-xs gap-1.5' onClick={openCreate}>
          <Plus size={13} />
          Thêm bài viết
        </Button>
      </div>
    </>
  );
}
