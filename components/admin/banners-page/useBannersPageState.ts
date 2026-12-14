'use client';

import { useState, useEffect, useCallback } from 'react';
import { useBanners, useCreateBanner, useUpdateBanner, useDeleteBanner, bannerKeys } from '@/hooks/admin/use-banners';
import { useQueryClient } from '@tanstack/react-query';
import type { Banner } from '@/types/api.types';
import { toast } from 'sonner';

export function useBannersPageState() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editBanner, setEditBanner] = useState<Banner | null>(null);

  // Local sorted items for DnD
  const [sortedBanners, setSortedBanners] = useState<Banner[]>([]);
  const [hasReordered, setHasReordered] = useState(false);
  const [isSavingOrder, setIsSavingOrder] = useState(false);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formLinkUrl, setFormLinkUrl] = useState('');
  const [formDisplayOrder, setFormDisplayOrder] = useState('1');
  const [formActive, setFormActive] = useState(true);
  const [formImage, setFormImage] = useState<string>('');

  const queryClient = useQueryClient();

  // API hooks
  const { data: banners, isLoading, error } = useBanners();
  const createMutation = useCreateBanner();
  const updateMutation = useUpdateBanner();
  const deleteMutation = useDeleteBanner();

  // Sync sorted list when server data changes (and no pending reorder)
  useEffect(() => {
    if (banners && !hasReordered) {
      setSortedBanners([...banners]);
    }
  }, [banners, hasReordered]);

  const move = useCallback((fromIndex: number, toIndex: number) => {
    setSortedBanners((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
    setHasReordered(true);
  }, []);

  const openCreate = () => {
    setEditBanner(null);
    setFormTitle('');
    setFormDescription('');
    setFormLinkUrl('');
    setFormDisplayOrder(String((sortedBanners.length || 0) + 1));
    setFormActive(true);
    setFormImage('');
    setDialogOpen(true);
  };

  const openEdit = (b: Banner) => {
    setEditBanner(b);
    setFormTitle(b.title);
    setFormDescription(b.description || '');
    setFormLinkUrl(b.linkUrl || '');
    setFormDisplayOrder(String(b.displayOrder));
    setFormActive(b.isActive);
    setFormImage(b.imageUrl || '');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formTitle.trim() || !formImage) return;
    try {
      if (editBanner) {
        await updateMutation.mutateAsync({
          id: editBanner.id,
          data: {
            title: formTitle,
            description: formDescription || undefined,
            imageUrl: formImage,
            linkUrl: formLinkUrl || undefined,
            displayOrder: Number(formDisplayOrder),
            isActive: formActive,
          },
        });
      } else {
        await createMutation.mutateAsync({
          title: formTitle,
          description: formDescription || undefined,
          imageUrl: formImage,
          linkUrl: formLinkUrl || undefined,
          displayOrder: Number(formDisplayOrder),
          isActive: formActive,
        });
      }
      setDialogOpen(false);
      setHasReordered(false);
    } catch {
      // Handled by mutation/toast
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    try {
      await updateMutation.mutateAsync({
        id: banner.id,
        data: { isActive: !banner.isActive },
      });
    } catch {
      // Handled by mutation/toast
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      setDeleteId(null);
      setHasReordered(false);
    } catch {
      // Handled by mutation/toast
    }
  };

  const handleSaveOrder = async () => {
    setIsSavingOrder(true);
    try {
      const items = sortedBanners.map((b, i) => ({
        id: b.id,
        displayOrder: i + 1,
      }));

      const res = await fetch('/api/admin/banners/reorder', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });

      if (!res.ok) throw new Error('Failed to save order');

      // Build the updated list with new displayOrder values
      const updatedBanners = sortedBanners.map((b, i) => ({
        ...b,
        displayOrder: i + 1,
      }));

      // Update React Query cache immediately so the useEffect sync
      // doesn't overwrite the new order when hasReordered is set to false
      queryClient.setQueryData(bannerKeys.list(), updatedBanners);

      setSortedBanners(updatedBanners);
      setHasReordered(false);
      toast.success('Thứ tự banner đã được lưu');
    } catch {
      toast.error('Không thể lưu thứ tự');
    } finally {
      setIsSavingOrder(false);
    }
  };

  const handleCancelOrder = () => {
    if (banners) {
      setSortedBanners([...banners]);
    }
    setHasReordered(false);
  };

  return {
    dialogOpen,
    setDialogOpen,
    deleteId,
    setDeleteId,
    editBanner,
    setEditBanner,
    sortedBanners,
    setSortedBanners,
    hasReordered,
    setHasReordered,
    isSavingOrder,
    setIsSavingOrder,
    formTitle,
    setFormTitle,
    formDescription,
    setFormDescription,
    formLinkUrl,
    setFormLinkUrl,
    formDisplayOrder,
    setFormDisplayOrder,
    formActive,
    setFormActive,
    formImage,
    setFormImage,
    queryClient,
    banners,
    isLoading,
    error,
    createMutation,
    updateMutation,
    deleteMutation,
    move,
    openCreate,
    openEdit,
    handleSave,
    handleToggleActive,
    handleDelete,
    handleSaveOrder,
    handleCancelOrder,
  };
}

export type BannersPageState = ReturnType<typeof useBannersPageState>;
