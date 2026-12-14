'use client';

import { useState } from 'react';
import { useProducts, useDeleteProduct } from '@/hooks/admin/use-products';
import { useCategories } from '@/hooks/admin/use-categories';
import type { Product } from '@/types/api.types';
import { useToast } from '@/hooks/use-toast';

export function useProductsPageState() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | 'ACTIVE' | 'INACTIVE'
  >('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { toast } = useToast();

  const {
    data: productsData,
    isLoading: productsLoading,
    error: productsError,
  } = useProducts({
    page,
    limit: 20,
    search: search || undefined,
  });

  const { data: categories } = useCategories();
  const deleteMutation = useDeleteProduct();

  const products = productsData?.products || [];
  const pagination = productsData?.pagination;

  // Client-side filters
  const filtered = products.filter((p: Product) => {
    const matchStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' ? p.isActive : !p.isActive);
    const matchCategory =
      categoryFilter === 'ALL' ||
      (p.categories || []).some((pc) => pc.categoryId === categoryFilter);
    return matchStatus && matchCategory;
  });

  const allSelected =
    filtered.length > 0 &&
    filtered.every((p: Product) => selectedIds.includes(p.id));
  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds((ids) =>
        ids.filter((id) => !filtered.find((p: Product) => p.id === id)),
      );
    } else {
      setSelectedIds((ids) => [
        ...new Set([...ids, ...filtered.map((p: Product) => p.id)]),
      ]);
    }
  };
  const toggleOne = (id: string) => {
    setSelectedIds((ids) =>
      ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
    );
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    console.log('Deleting product with ID:', deleteId);

    try {
      await deleteMutation.mutateAsync(deleteId);
      console.log('Product deleted successfully');
      setDeleteId(null);
    } catch (error) {
      console.error('Delete product error:', error);
      toast({
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'Failed to delete product',
        variant: 'destructive',
      });
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;

    console.log('Bulk deleting products:', selectedIds);

    try {
      // Delete all selected products
      await Promise.all(
        selectedIds.map((id) => deleteMutation.mutateAsync(id)),
      );

      console.log('Bulk delete successful');
      toast({
        title: 'Success',
        description: `Deleted ${selectedIds.length} product${selectedIds.length > 1 ? 's' : ''} successfully`,
      });

      setSelectedIds([]);
      setBulkDeleteOpen(false);
    } catch (error) {
      console.error('Bulk delete error:', error);
      toast({
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'Failed to delete products',
        variant: 'destructive',
      });
    }
  };

  return {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    selectedIds,
    setSelectedIds,
    deleteId,
    setDeleteId,
    bulkDeleteOpen,
    setBulkDeleteOpen,
    page,
    setPage,
    toast,
    productsData,
    productsLoading,
    productsError,
    categories,
    deleteMutation,
    products,
    pagination,
    filtered,
    allSelected,
    toggleAll,
    toggleOne,
    handleDelete,
    handleBulkDelete,
  };
}

export type ProductsPageState = ReturnType<typeof useProductsPageState>;
