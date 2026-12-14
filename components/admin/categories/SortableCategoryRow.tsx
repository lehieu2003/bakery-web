'use client';

import { Plus, Edit, Trash2, ChevronRight, ChevronDown, FolderOpen, GripVertical } from 'lucide-react';
import { useSortable } from '@dnd-kit/react/sortable';
import type { Category } from '@/types/api.types';

export default function SortableCategoryRow({
  cat,
  index,
  isDraggable,
  expanded,
  onToggle,
  onEdit,
  onDelete,
  onAddChild,
}: {
  cat: Category & { depth: number };
  index: number;
  isDraggable: boolean;
  expanded: boolean;
  onToggle: (id: string) => void;
  onEdit: (c: Category) => void;
  onDelete: (id: string) => void;
  onAddChild: (parentId: string) => void;
}) {
  const { ref, handleRef, isDragging } = useSortable({
    id: cat.id,
    index,
    disabled: !isDraggable,
  });

  return (
    <tr
      ref={ref}
      className={`border-b border-border transition-colors ${
        isDragging
          ? 'bg-primary/5 shadow-lg ring-1 ring-primary/20 opacity-80'
          : 'hover:bg-muted/20'
      }`}
    >
      {/* Drag handle */}
      <td className='px-3 py-3.5 w-8'>
        {isDraggable ? (
          <button
            ref={handleRef}
            className='p-1 rounded text-muted-foreground/40 hover:text-muted-foreground cursor-grab active:cursor-grabbing touch-none'
            aria-label='Kéo để sắp xếp'
          >
            <GripVertical size={14} />
          </button>
        ) : (
          <span className='block w-6' />
        )}
      </td>

      {/* Image */}
      <td className='px-3 py-3.5 w-12'>
        {cat.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cat.imageUrl}
            alt={cat.name}
            className='w-9 h-9 rounded-md object-cover border border-border'
          />
        ) : (
          <div className='w-9 h-9 rounded-md bg-muted flex items-center justify-center'>
            <FolderOpen size={14} className='text-muted-foreground/40' />
          </div>
        )}
      </td>

      {/* Name */}
      <td className='px-4 py-3.5'>
        <div
          className='flex items-center gap-2'
          style={{ paddingLeft: `${cat.depth * 20}px` }}
        >
          {cat.children && cat.children.length > 0 ? (
            <button
              type='button'
              onClick={() => onToggle(cat.id)}
              className='p-0.5 rounded hover:bg-muted text-muted-foreground shrink-0'
              aria-label={expanded ? 'Thu gọn danh mục con' : 'Mở danh mục con'}
              aria-expanded={expanded}
            >
              {expanded ? (
                <ChevronDown size={14} />
              ) : (
                <ChevronRight size={14} />
              )}
            </button>
          ) : (
            <span className='inline-block w-[18px] shrink-0' />
          )}
          {cat.depth === 0 && (
            <FolderOpen size={14} className='text-primary/60 shrink-0' />
          )}
          <p className='text-xs font-medium text-foreground'>{cat.name}</p>
          {!cat.isActive && (
            <span className='px-1.5 py-0.5 rounded text-[9px] bg-muted text-muted-foreground'>
              Inactive
            </span>
          )}
        </div>
      </td>

      {/* Slug */}
      <td className='px-4 py-3.5 hidden sm:table-cell'>
        <p className='text-xs text-muted-foreground font-mono'>{cat.slug}</p>
      </td>

      {/* Description */}
      <td className='px-4 py-3.5 hidden md:table-cell'>
        <p className='text-xs text-muted-foreground truncate max-w-[180px]'>
          {cat.description || '—'}
        </p>
      </td>

      {/* Products */}
      <td className='px-4 py-3.5'>
        <span className='text-xs text-muted-foreground'>
          {cat._count?.products || 0}
        </span>
      </td>

      {/* Order */}
      <td className='px-4 py-3.5'>
        <span className='text-xs text-muted-foreground tabular-nums'>
          {cat.displayOrder}
        </span>
      </td>

      {/* Actions */}
      <td className='px-4 py-3.5'>
        <div className='flex items-center gap-1 justify-end'>
          {cat.depth < 2 && (
            <button
              onClick={() => onAddChild(cat.id)}
              className='p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground'
              title='Thêm danh mục con'
            >
              <Plus size={13} />
            </button>
          )}
          <button
            onClick={() => onEdit(cat)}
            className='p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground'
          >
            <Edit size={13} />
          </button>
          <button
            onClick={() => onDelete(cat.id)}
            className='p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive'
          >
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </tr>
  );
}
