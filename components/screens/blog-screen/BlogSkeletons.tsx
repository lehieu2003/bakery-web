'use client';



// ─── Skeleton Cards ───────────────────────────────────────────────────────────
export function SkeletonFeatured() {
  return (
    <div className='rounded-3xl overflow-hidden border border-border animate-pulse'>
      <div className='aspect-[16/7] bg-secondary' />
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className='rounded-2xl overflow-hidden border border-border animate-pulse'>
      <div className='aspect-[16/9] bg-secondary' />
      <div className='p-5 space-y-3'>
        <div className='h-4 bg-secondary rounded w-3/4' />
        <div className='h-3 bg-secondary rounded' />
        <div className='h-3 bg-secondary rounded w-5/6' />
        <div className='h-3 bg-secondary rounded w-2/3' />
      </div>
    </div>
  );
}
