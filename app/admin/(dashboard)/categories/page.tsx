'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Loader2, ChevronsDownUp, ChevronsUpDown, GripVertical, Save, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory, categoryKeys } from '@/hooks/admin/use-categories';
import { useQueryClient } from '@tanstack/react-query';
import { DragDropProvider } from '@dnd-kit/react';
import { isSortable } from '@dnd-kit/react/sortable';
import { toast } from 'sonner';
import type { Category } from '@/types/api.types';
import { slugify } from '@/lib/slug';
import { MAX_CATEGORY_LEVEL } from '@/lib/category-depth';

import { flattenTree, collectParentIds } from '@/components/admin/categories/tree-utils';
import SortableCategoryRow from '@/components/admin/categories/SortableCategoryRow';
import CategoryFormDialog from '@/components/admin/categories/CategoryFormDialog';
import DeleteCategoryDialog from '@/components/admin/categories/DeleteCategoryDialog';

// ---------- Main Page ----------
export default function CategoriesPage() {
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editCat, setEditCat] = useState<Category | null>(null);
  // Ids of categories whose children are hidden (everything starts expanded)
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  // DnD reorder state — only root categories are draggable
  const [sortedRoots, setSortedRoots] = useState<Category[]>([]);
  const [hasReordered, setHasReordered] = useState(false);
  const [isSavingOrder, setIsSavingOrder] = useState(false);

  // Form state
  const [formName, setFormName] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDisplayOrder, setFormDisplayOrder] = useState(0);
  const [formParentId, setFormParentId] = useState<string>('');
  const [formImageUrl, setFormImageUrl] = useState<string>('');

  const queryClient = useQueryClient();

  // API hooks
  const { data: categories, isLoading, error } = useCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  // Sync sorted roots when server data arrives (and no pending reorder)
  useEffect(() => {
    if (categories && !hasReordered) {
      setSortedRoots([...categories]);
    }
  }, [categories, hasReordered]);

  // Build flat list from sortedRoots (preserving DnD order for roots)
  const allFlat = flattenTree(sortedRoots);
  // Rows actually shown: honour collapsed state, except while searching
  const visibleFlat = flattenTree(sortedRoots, 0, collapsedIds);
  const parentIds = collectParentIds(sortedRoots);
  const allCollapsed =
    parentIds.length > 0 && parentIds.every((id) => collapsedIds.has(id));

  const filtered = search
    ? allFlat.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    : visibleFlat;

  const toggleCollapsed = useCallback((id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // Move root categories in local state
  const moveRoot = useCallback((fromIndex: number, toIndex: number) => {
    setSortedRoots((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
    setHasReordered(true);
  }, []);

  // Parent options for form (exclude current + descendants)
  const getDescendantIds = (catId: string): string[] => {
    const cat = allFlat.find((c) => c.id === catId);
    if (!cat?.children) return [];
    const ids: string[] = [];
    for (const child of cat.children) {
      ids.push(child.id);
      ids.push(...getDescendantIds(child.id));
    }
    return ids;
  };
  const excludeIds = editCat
    ? [editCat.id, ...getDescendantIds(editCat.id)]
    : [];
  // Levels the edited category's own subtree adds below it (0 when creating)
  const subtreeHeight = (cat: Category): number =>
    cat.children && cat.children.length > 0
      ? 1 + Math.max(...cat.children.map(subtreeHeight))
      : 0;
  const editHeight = editCat ? subtreeHeight(editCat) : 0;
  // depth 0 = level 1, so a parent at depth d puts the new category at level
  // d + 2 and its deepest descendant at d + 2 + editHeight.
  const parentOptions = allFlat.filter(
    (c) =>
      !excludeIds.includes(c.id) &&
      c.depth + 2 + editHeight <= MAX_CATEGORY_LEVEL,
  );

  const openCreate = (parentId?: string) => {
    setEditCat(null);
    setFormName('');
    setFormSlug('');
    setFormDescription('');
    setFormDisplayOrder(0);
    setFormParentId(parentId || '');
    setFormImageUrl('');
    setDialogOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditCat(cat);
    setFormName(cat.name);
    setFormSlug(cat.slug);
    setFormDescription(cat.description || '');
    setFormDisplayOrder(cat.displayOrder);
    setFormParentId(cat.parentId || '');
    setFormImageUrl(cat.imageUrl || '');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) return;
    const slug = slugify(formSlug || formName);
    try {
      if (editCat) {
        await updateMutation.mutateAsync({
          id: editCat.id,
          data: {
            name: formName,
            slug,
            description: formDescription || undefined,
            parentId: formParentId || undefined,
            displayOrder: formDisplayOrder,
            imageUrl: formImageUrl || undefined,
          },
        });
      } else {
        await createMutation.mutateAsync({
          name: formName,
          slug,
          description: formDescription || undefined,
          parentId: formParentId || undefined,
          displayOrder: formDisplayOrder,
          imageUrl: formImageUrl || undefined,
        });
      }
      setDialogOpen(false);
      setHasReordered(false);
    } catch {
      // Error handled by mutation/toast
    }
  };

  const handleDelete = async (id: string) => {
    const cat = allFlat.find((c) => c.id === id);
    if (cat && cat._count && cat._count.products > 0) {
      toast.error(
        `Không thể xóa "${cat.name}" — còn ${cat._count.products} sản phẩm.`,
      );
      setDeleteId(null);
      return;
    }
    if (cat && cat.children && cat.children.length > 0) {
      toast.error(
        `Không thể xóa "${cat.name}" — còn ${cat.children.length} danh mục con.`,
      );
      setDeleteId(null);
      return;
    }
    try {
      await deleteMutation.mutateAsync(id);
      setDeleteId(null);
      setHasReordered(false);
    } catch {
      // Error handled by mutation/toast
    }
  };

  const handleSaveOrder = async () => {
    setIsSavingOrder(true);
    try {
      const items = sortedRoots.map((c, i) => ({
        id: c.id,
        displayOrder: i + 1,
      }));
      const res = await fetch('/api/admin/categories/reorder', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) throw new Error('Failed');

      const updatedRoots = sortedRoots.map((c, i) => ({
        ...c,
        displayOrder: i + 1,
      }));
      queryClient.setQueryData(categoryKeys.list(), updatedRoots);
      setSortedRoots(updatedRoots);
      setHasReordered(false);
      toast.success('Thứ tự danh mục đã được lưu');
    } catch {
      toast.error('Không thể lưu thứ tự');
    } finally {
      setIsSavingOrder(false);
    }
  };

  const handleCancelOrder = () => {
    if (categories) setSortedRoots([...categories]);
    setHasReordered(false);
  };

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
        <p className='text-destructive'>Failed to load categories</p>
      </div>
    );
  }

  // When searching, disable DnD (order is mixed up by filter)
  const isDndDisabled = !!search;

  return (
    <>
      {/* Header */}
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h1 className='font-serif text-xl font-semibold text-foreground'>
            Categories
          </h1>
          <p className='text-xs text-muted-foreground mt-0.5 flex items-center gap-1'>
            {allFlat.length} danh mục
            {!isDndDisabled && (
              <>
                <span className='text-muted-foreground/60'>&mdash;</span>
                <GripVertical
                  size={11}
                  className='inline text-muted-foreground/60'
                />
                <span>kéo thả để sắp xếp danh mục gốc</span>
              </>
            )}
          </p>
        </div>

        <div className='flex items-center gap-2'>
          {hasReordered && (
            <>
              <Button
                variant='outline'
                size='sm'
                className='h-8 text-xs gap-1.5'
                onClick={handleCancelOrder}
                disabled={isSavingOrder}
              >
                <RotateCcw size={12} />
                Huỷ
              </Button>
              <Button
                size='sm'
                className='h-8 text-xs gap-1.5'
                onClick={handleSaveOrder}
                disabled={isSavingOrder}
              >
                {isSavingOrder ? (
                  <Loader2 size={12} className='animate-spin' />
                ) : (
                  <Save size={12} />
                )}
                Lưu thứ tự
              </Button>
            </>
          )}
          <Button
            size='sm'
            className='h-8 text-xs gap-1.5'
            onClick={() => openCreate()}
          >
            <Plus size={13} />
            Add Category
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className='flex flex-wrap gap-2 mb-4'>
        <div className='relative flex-1 min-w-48 max-w-xs'>
          <Search
            size={13}
            className='absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none'
          />
          <Input
            placeholder='Tìm danh mục...'
            className='pl-8 h-8 text-xs'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {search && (
          <p className='text-xs text-muted-foreground self-center'>
            Tắt tìm kiếm để bật kéo thả
          </p>
        )}
        {parentIds.length > 0 && !search && (
          <Button
            variant='outline'
            size='sm'
            className='h-8 text-xs gap-1.5'
            onClick={() =>
              setCollapsedIds(allCollapsed ? new Set() : new Set(parentIds))
            }
          >
            {allCollapsed ? (
              <ChevronsUpDown size={13} />
            ) : (
              <ChevronsDownUp size={13} />
            )}
            {allCollapsed ? 'Mở rộng tất cả' : 'Thu gọn tất cả'}
          </Button>
        )}
      </div>

      {/* Table — DragDropProvider is always mounted to avoid useInsertionEffect issues */}
      <DragDropProvider
        onDragEnd={({ canceled, operation }) => {
          if (canceled) return;
          const { source } = operation;
          if (!isSortable(source)) return;
          const { initialIndex, index } = source.sortable;
          if (initialIndex === index) return;
          // Row indices are positions in the visible flat list (which can
          // contain child rows), so map both ends back to root positions.
          const rootOf = (rowIndex: number) => {
            const row = filtered[rowIndex];
            if (!row) return -1;
            return sortedRoots.findIndex(
              (r) =>
                r.id === row.id ||
                flattenTree([r]).some((c) => c.id === row.id),
            );
          };
          const from = rootOf(initialIndex);
          const to = rootOf(index);
          if (from < 0 || to < 0 || from === to) return;
          moveRoot(from, to);
        }}
      >
        <div className='bg-card rounded-xl border border-border shadow-sm overflow-hidden'>
          <table className='w-full text-sm'>
            <thead>
              <tr className='border-b border-border bg-muted/30'>
                <th className='px-3 py-3 w-8' />
                <th className='text-left px-3 py-3 text-xs font-medium text-muted-foreground w-12'>
                  Ảnh
                </th>
                <th className='text-left px-4 py-3 text-xs font-medium text-muted-foreground'>
                  Tên
                </th>
                <th className='text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell'>
                  Slug
                </th>
                <th className='text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell'>
                  Mô tả
                </th>
                <th className='text-left px-4 py-3 text-xs font-medium text-muted-foreground'>
                  SP
                </th>
                <th className='text-left px-4 py-3 text-xs font-medium text-muted-foreground'>
                  Thứ tự
                </th>
                <th className='px-4 py-3 w-28' />
              </tr>
            </thead>
            <tbody className='divide-y divide-border'>
              {filtered.map((cat, index) => (
                <SortableCategoryRow
                  key={cat.id}
                  cat={cat}
                  index={index}
                  isDraggable={cat.depth === 0 && !isDndDisabled}
                  expanded={!collapsedIds.has(cat.id)}
                  onToggle={toggleCollapsed}
                  onEdit={openEdit}
                  onDelete={(id) => setDeleteId(id)}
                  onAddChild={openCreate}
                />
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className='text-center py-12'>
              <p className='text-sm text-muted-foreground'>
                Không tìm thấy danh mục
              </p>
            </div>
          )}
        </div>
      </DragDropProvider>

      {/* Create/Edit dialog */}
      <CategoryFormDialog
        dialogOpen={dialogOpen}
        setDialogOpen={setDialogOpen}
        editCat={editCat}
        formName={formName}
        setFormName={setFormName}
        formSlug={formSlug}
        setFormSlug={setFormSlug}
        formDescription={formDescription}
        setFormDescription={setFormDescription}
        formDisplayOrder={formDisplayOrder}
        setFormDisplayOrder={setFormDisplayOrder}
        formParentId={formParentId}
        setFormParentId={setFormParentId}
        formImageUrl={formImageUrl}
        setFormImageUrl={setFormImageUrl}
        createMutation={createMutation}
        updateMutation={updateMutation}
        parentOptions={parentOptions}
        handleSave={handleSave}
      />

      {/* Delete confirm */}
      <DeleteCategoryDialog
        deleteId={deleteId}
        setDeleteId={setDeleteId}
        deleteMutation={deleteMutation}
        handleDelete={handleDelete}
      />
    </>
  );
}
