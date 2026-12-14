'use client';

import { Button } from '@/components/ui/button';
import type { NotificationsPageState } from './useNotificationsPageState';

export default function NotificationsPagination({
  ctx,
}: {
  ctx: NotificationsPageState;
}) {
  const {
    page,
    setPage,
    pagination,
  } = ctx;
  return (
    <>
      {pagination && pagination.totalPages > 1 && (
        <div className='flex items-center justify-center gap-2 mt-4'>
          <Button
            variant='outline'
            size='sm'
            className='h-7 text-xs'
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={page <= 1}
          >
            Previous
          </Button>
          <span className='text-xs text-muted-foreground'>
            {page} / {pagination.totalPages}
          </span>
          <Button
            variant='outline'
            size='sm'
            className='h-7 text-xs'
            onClick={() =>
              setPage((prev) => Math.min(pagination.totalPages, prev + 1))
            }
            disabled={page >= pagination.totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </>
  );
}
