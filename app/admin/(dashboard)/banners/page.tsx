'use client';

import { Loader2 } from 'lucide-react';

import { useBannersPageState } from '@/components/admin/banners-page/useBannersPageState';
import BannersHeader from '@/components/admin/banners-page/BannersHeader';
import BannersGrid from '@/components/admin/banners-page/BannersGrid';
import BannerFormDialog from '@/components/admin/banners-page/BannerFormDialog';
import BannerDeleteDialog from '@/components/admin/banners-page/BannerDeleteDialog';

export default function BannersPage() {
  const ctx = useBannersPageState();
  const {
    isLoading,
    error,
  } = ctx;


  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-100'>
        <Loader2 className='w-8 h-8 animate-spin text-primary' />
      </div>
    );
  }

  if (error) {
    return (
      <div className='flex items-center justify-center min-h-100'>
        <p className='text-destructive'>Failed to load banners</p>
      </div>
    );
  }

  return (
    <>
      <BannersHeader ctx={ctx} />

      <BannersGrid ctx={ctx} />

      <BannerFormDialog ctx={ctx} />

      <BannerDeleteDialog ctx={ctx} />
    </>
  );
}
