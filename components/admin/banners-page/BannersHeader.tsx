'use client';

import { Plus, Loader2, GripVertical, Save, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { BannersPageState } from './useBannersPageState';

export default function BannersHeader({
  ctx,
}: {
  ctx: BannersPageState;
}) {
  const {
    sortedBanners,
    hasReordered,
    isSavingOrder,
    openCreate,
    handleSaveOrder,
    handleCancelOrder,
  } = ctx;
  return (
    <>
      {/* Header */}
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h1 className='font-serif text-xl font-semibold text-foreground'>
            Banners
          </h1>
          <p className='text-xs text-muted-foreground mt-0.5 flex items-center gap-1'>
            {sortedBanners.length} banner{sortedBanners.length !== 1 ? 's' : ''}
            <span className='text-muted-foreground/60'>&mdash;</span>
            <GripVertical
              size={11}
              className='inline text-muted-foreground/60'
            />
            <span>kéo thả để sắp xếp thứ tự</span>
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
            onClick={openCreate}
          >
            <Plus size={13} />
            Add Banner
          </Button>
        </div>
      </div>
    </>
  );
}
