'use client';

import { Loader2 } from 'lucide-react';

import { useNotificationsPageState } from '@/components/admin/notifications-page/useNotificationsPageState';
import NotificationsHeader from '@/components/admin/notifications-page/NotificationsHeader';
import NotificationsFilters from '@/components/admin/notifications-page/NotificationsFilters';
import NotificationsTable from '@/components/admin/notifications-page/NotificationsTable';
import NotificationsEmptyState from '@/components/admin/notifications-page/NotificationsEmptyState';
import NotificationsPagination from '@/components/admin/notifications-page/NotificationsPagination';
import NotificationFormDialog from '@/components/admin/notifications-page/NotificationFormDialog';
import NotificationDeleteDialog from '@/components/admin/notifications-page/NotificationDeleteDialog';

export default function NotificationsAdminPage() {
  const ctx = useNotificationsPageState();
  const {
    isLoading,
    error,
  } = ctx;


  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <Loader2 className='w-8 h-8 animate-spin text-primary' />
      </div>
    );
  }

  if (error) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <p className='text-destructive'>Failed to load notifications</p>
      </div>
    );
  }

  return (
    <>
      <NotificationsHeader ctx={ctx} />

      <NotificationsFilters ctx={ctx} />

      <NotificationsTable ctx={ctx} />

      <NotificationsEmptyState ctx={ctx} />

      <NotificationsPagination ctx={ctx} />

      <NotificationFormDialog ctx={ctx} />

      <NotificationDeleteDialog ctx={ctx} />
    </>
  );
}
