'use client';

import type { NotificationsPageState } from './useNotificationsPageState';

export default function NotificationsEmptyState({
  ctx,
}: {
  ctx: NotificationsPageState;
}) {
  const {
    notifications,
  } = ctx;
  return (
    <>
      {notifications.length === 0 && (
        <div className='text-center py-16 bg-card rounded-xl border border-border mt-4'>
          <p className='text-sm text-muted-foreground'>
            No notifications found
          </p>
        </div>
      )}
    </>
  );
}
