'use client';

import { DragDropProvider } from '@dnd-kit/react';
import { isSortable } from '@dnd-kit/react/sortable';
import type { BannersPageState } from './useBannersPageState';
import SortableBannerCard from './SortableBannerCard';

export default function BannersGrid({
  ctx,
}: {
  ctx: BannersPageState;
}) {
  const {
    setDeleteId,
    sortedBanners,
    updateMutation,
    move,
    openEdit,
    handleToggleActive,
  } = ctx;
  return (
    <>
      {/* Banner grid with drag and drop */}
      {sortedBanners.length > 0 ? (
        <DragDropProvider
          onDragEnd={({ canceled, operation }) => {
            if (canceled) return;
            const { source } = operation;
            if (!isSortable(source)) return;
            const { initialIndex, index } = source.sortable;
            if (initialIndex === index) return;
            move(initialIndex, index);
          }}
        >
          <div className='grid sm:grid-cols-2 lg:grid-cols-3 gap-4'>
            {sortedBanners.map((banner, index) => (
              <SortableBannerCard
                key={banner.id}
                banner={banner}
                index={index}
                onEdit={openEdit}
                onDelete={(id) => setDeleteId(id)}
                onToggleActive={handleToggleActive}
                updatePending={updateMutation.isPending}
              />
            ))}
          </div>
        </DragDropProvider>
      ) : (
        <div className='text-center py-16 bg-card rounded-xl border border-border'>
          <p className='text-sm text-muted-foreground'>No banners found</p>
        </div>
      )}
    </>
  );
}
