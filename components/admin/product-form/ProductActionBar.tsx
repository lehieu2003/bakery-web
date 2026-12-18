'use client';

import type { UseFormReturn } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Save, Eye, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreateProduct, useUpdateProduct } from '@/hooks/admin/use-products';
import type { ProductFormValues } from './schema';

export default function ProductActionBar({
  form,
  isEdit,
  uploadingImages,
  handleSave,
  createMutation,
  updateMutation,
}: {
  form: UseFormReturn<ProductFormValues>;
  isEdit: boolean;
  uploadingImages: boolean;
  handleSave: (values: ProductFormValues, publish?: boolean) => Promise<void>;
  createMutation: ReturnType<typeof useCreateProduct>;
  updateMutation: ReturnType<typeof useUpdateProduct>;
}) {
  const router = useRouter();
  const { isValid } = form.formState;

  return (
        <div className='sticky bottom-0 left-0 right-0 bg-card border-t border-border py-3 flex items-center justify-between mt-6 -mx-4 md:-mx-6 px-4 md:px-6'>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className='text-xs h-8 text-muted-foreground'
            onClick={() => router.back()}
            disabled={createMutation.isPending || updateMutation.isPending || uploadingImages}
          >
            Cancel
          </Button>
          <div className='flex items-center gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='text-xs h-8 gap-1.5'
              onClick={form.handleSubmit((values) => handleSave(values, false))}
              disabled={createMutation.isPending || updateMutation.isPending || uploadingImages || !isValid}
            >
              <Save size={12} />
              Save Draft
            </Button>
            <Button
              type='button'
              size='sm'
              className='text-xs h-8 gap-1.5'
              onClick={form.handleSubmit((values) => handleSave(values, true))}
              disabled={createMutation.isPending || updateMutation.isPending || uploadingImages || !isValid}
            >
              {createMutation.isPending || updateMutation.isPending || uploadingImages ? (
                <>
                  <Loader2 className='h-3 w-3 animate-spin' />
                  {uploadingImages ? 'Uploading...' : 'Saving...'}
                </>
              ) : (
                <>
                  <Eye size={12} />
                  {isEdit ? 'Update' : 'Publish'}
                </>
              )}
            </Button>
          </div>
        </div>
  );
}
