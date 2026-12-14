'use client';

import { useState } from 'react';
import { useNotifications, useCreateNotification, useUpdateNotification, useDeleteNotification } from '@/hooks/admin/use-notifications';
import type { NotificationListItem, NotificationStatus } from '@/types/api.types';
import { toDatetimeLocal } from './constants';

export function useNotificationsPageState() {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editNotification, setEditNotification] =
    useState<NotificationListItem | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formLinkUrl, setFormLinkUrl] = useState('');
  const [formStatus, setFormStatus] = useState<NotificationStatus>('DRAFT');
  const [formPublishedAt, setFormPublishedAt] = useState('');

  const { data, isLoading, error } = useNotifications({
    page,
    limit: 20,
    search: search || undefined,
    status:
      filterStatus !== 'all' ? (filterStatus as NotificationStatus) : undefined,
  });
  const createMutation = useCreateNotification();
  const updateMutation = useUpdateNotification();
  const deleteMutation = useDeleteNotification();

  const notifications = data?.notifications || [];
  const pagination = data?.pagination;

  const openCreate = () => {
    setEditNotification(null);
    setFormTitle('');
    setFormContent('');
    setFormImageUrl('');
    setFormLinkUrl('');
    setFormStatus('DRAFT');
    setFormPublishedAt('');
    setDialogOpen(true);
  };

  const openEdit = (item: NotificationListItem) => {
    setEditNotification(item);
    setFormTitle(item.title);
    setFormContent(item.content);
    setFormImageUrl(item.imageUrl || '');
    setFormLinkUrl(item.linkUrl || '');
    setFormStatus(item.status);
    setFormPublishedAt(toDatetimeLocal(item.publishedAt));
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formTitle.trim() || !formContent.trim()) return;

    const payload = {
      title: formTitle.trim(),
      content: formContent.trim(),
      imageUrl: formImageUrl.trim() || undefined,
      linkUrl: formLinkUrl.trim() || undefined,
      status: formStatus,
      publishedAt: formPublishedAt
        ? new Date(formPublishedAt).toISOString()
        : undefined,
    };

    try {
      if (editNotification) {
        await updateMutation.mutateAsync({
          id: editNotification.id,
          data: payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setDialogOpen(false);
    } catch {
      // Error handled by toast
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      setDeleteId(null);
    } catch {
      // Error handled by toast
    }
  };

  const handleQuickStatus = async (id: string, status: NotificationStatus) => {
    try {
      await updateMutation.mutateAsync({ id, data: { status } });
    } catch {
      // Error handled by toast
    }
  };

  return {
    search,
    setSearch,
    filterStatus,
    setFilterStatus,
    page,
    setPage,
    dialogOpen,
    setDialogOpen,
    deleteId,
    setDeleteId,
    editNotification,
    setEditNotification,
    formTitle,
    setFormTitle,
    formContent,
    setFormContent,
    formImageUrl,
    setFormImageUrl,
    formLinkUrl,
    setFormLinkUrl,
    formStatus,
    setFormStatus,
    formPublishedAt,
    setFormPublishedAt,
    data,
    isLoading,
    error,
    createMutation,
    updateMutation,
    deleteMutation,
    notifications,
    pagination,
    openCreate,
    openEdit,
    handleSave,
    handleDelete,
    handleQuickStatus,
  };
}

export type NotificationsPageState = ReturnType<typeof useNotificationsPageState>;
