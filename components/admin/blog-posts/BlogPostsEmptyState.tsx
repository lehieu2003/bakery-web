'use client';

import type { BlogPostsState } from './useBlogPostsState';

export default function BlogPostsEmptyState({
  ctx,
}: {
  ctx: BlogPostsState;
}) {
  const {
    posts,
  } = ctx;
  return (
    <>
      {posts.length === 0 && (
        <div className='text-center py-16 bg-card rounded-xl border border-border mt-4'>
          <p className='text-sm text-muted-foreground'>Chưa có bài viết nào</p>
        </div>
      )}
    </>
  );
}
