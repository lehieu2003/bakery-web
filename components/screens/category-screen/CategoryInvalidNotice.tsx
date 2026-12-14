'use client';

import Link from 'next/link';

export default function CategoryInvalidNotice() {
  return (
    <>
          <div className='w-full rounded-2xl border border-border/50 bg-card p-8 text-center'>
            <h2 className='font-serif text-2xl font-semibold text-foreground mb-2'>
              Category Not Found
            </h2>
            <p className='text-sm text-muted-foreground mb-5'>
              The requested category does not exist or is no longer available.
            </p>
            <Link
              href='/'
              className='inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary/90'
            >
              Back to Home
            </Link>
          </div>
    </>
  );
}
