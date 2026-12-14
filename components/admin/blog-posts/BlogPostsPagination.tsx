'use client';

import { Button } from '@/components/ui/button';
import type { BlogPostsState } from './useBlogPostsState';

export default function BlogPostsPagination({
  ctx,
}: {
  ctx: BlogPostsState;
}) {
  const {
    page,
    setPage,
    pagination,
  } = ctx;
  return (
    <>
      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className='flex items-center justify-center gap-2 mt-4'>
          <Button
            variant='outline'
            size='sm'
            className='h-7 text-xs'
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            Trước
          </Button>
          <span className='text-xs text-muted-foreground'>
            {page} / {pagination.totalPages}
          </span>
          <Button
            variant='outline'
            size='sm'
            className='h-7 text-xs'
            onClick={() =>
              setPage((p) => Math.min(pagination.totalPages, p + 1))
            }
            disabled={page >= pagination.totalPages}
          >
            Sau
          </Button>
        </div>
      )}
    </>
  );
}
