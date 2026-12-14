'use client';

import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';

export default function ProductFormHeader({
  isEdit,
}: {
  isEdit: boolean;
}) {
  const router = useRouter();

  return (
        <div className='flex items-center gap-3 mb-6'>
          <button
            onClick={() => router.back()}
            className='p-1.5 rounded-lg hover:bg-muted text-muted-foreground'
          >
            <ChevronLeft size={16} />
          </button>
          <div>
            <h1 className='font-serif text-xl font-semibold text-foreground'>
              {isEdit ? 'Edit Product' : 'Add Product'}
            </h1>
            <p className='text-xs text-muted-foreground mt-0.5'>
              {isEdit
                ? 'Update product details'
                : 'Create a new product listing'}
            </p>
          </div>
        </div>
  );
}
