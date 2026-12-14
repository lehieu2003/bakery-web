'use client';

import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { NotificationsPageState } from './useNotificationsPageState';

export default function NotificationsHeader({
  ctx,
}: {
  ctx: NotificationsPageState;
}) {
  const {
    pagination,
    openCreate,
  } = ctx;
  return (
    <>
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h1 className='font-serif text-xl font-semibold text-foreground'>
            Notifications
          </h1>
          <p className='text-xs text-muted-foreground mt-0.5'>
            {pagination?.total || 0} notification
            {(pagination?.total || 0) !== 1 ? 's' : ''}
          </p>
        </div>
        <Button size='sm' className='h-8 text-xs gap-1.5' onClick={openCreate}>
          <Plus size={13} />
          Add Notification
        </Button>
      </div>
    </>
  );
}
