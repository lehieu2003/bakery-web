'use client';

import Image from 'next/image';
import { Edit, Trash2, GripVertical } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import type { Banner } from '@/types/api.types';
import { useSortable } from '@dnd-kit/react/sortable';

export default function SortableBannerCard({
  banner,
  index,
  onEdit,
  onDelete,
  onToggleActive,
  updatePending,
}: {
  banner: Banner;
  index: number;
  onEdit: (b: Banner) => void;
  onDelete: (id: string) => void;
  onToggleActive: (b: Banner) => void;
  updatePending: boolean;
}) {
  const { ref, handleRef, isDragging } = useSortable({
    id: banner.id,
    index,
  });

  return (
    <div
      ref={ref}
      className={`bg-card rounded-xl border border-border shadow-sm overflow-hidden transition-all duration-150 ${
        isDragging
          ? 'scale-[1.02] shadow-xl ring-2 ring-primary/30 opacity-80'
          : ''
      }`}
    >
      {/* Image preview */}
      <div className='relative h-36 bg-muted'>
        <Image
          src={banner.imageUrl || ''}
          alt={banner.title}
          fill
          className='object-cover'
        />
        <div className='absolute inset-0 bg-black/30' />
        <div className='absolute bottom-2 left-2 right-10'>
          <p className='text-white text-xs font-semibold drop-shadow-sm line-clamp-1'>
            {banner.title}
          </p>
        </div>
        {/* Drag handle */}
        <button
          ref={handleRef}
          className='absolute top-2 right-2 p-1.5 rounded-md bg-black/40 hover:bg-black/60 text-white cursor-grab active:cursor-grabbing touch-none'
          aria-label='Kéo để sắp xếp lại'
        >
          <GripVertical size={14} />
        </button>
      </div>

      {/* Info */}
      <div className='px-4 py-3 space-y-2'>
        <div className='flex items-center justify-between gap-2'>
          <div className='min-w-0 flex-1'>
            <p className='text-xs font-medium text-foreground line-clamp-1'>
              {banner.description || 'No description'}
            </p>
            <p className='text-xs text-muted-foreground truncate'>
              {banner.linkUrl || 'No link'}
            </p>
          </div>
          <span className='text-xs text-muted-foreground shrink-0'>
            #{banner.displayOrder}
          </span>
        </div>

        <div className='flex items-center justify-between pt-1 border-t border-border'>
          <div className='flex items-center gap-2'>
            <Switch
              checked={banner.isActive}
              onCheckedChange={() => onToggleActive(banner)}
              className='scale-75 origin-left'
              disabled={updatePending}
            />
            <span className='text-xs text-muted-foreground'>
              {banner.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
          <div className='flex items-center gap-1'>
            <button
              onClick={() => onEdit(banner)}
              className='p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground'
            >
              <Edit size={13} />
            </button>
            <button
              onClick={() => onDelete(banner.id)}
              className='p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive'
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
