'use client';

import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useCreateCategory, useUpdateCategory } from '@/hooks/admin/use-categories';
import { ImageUpload } from '@/components/image-upload';
import type { Category } from '@/types/api.types';
import { slugify } from '@/lib/slug';
import type { Dispatch, SetStateAction } from 'react';

export default function CategoryFormDialog({
  dialogOpen,
  setDialogOpen,
  editCat,
  formName,
  setFormName,
  formSlug,
  setFormSlug,
  formDescription,
  setFormDescription,
  formDisplayOrder,
  setFormDisplayOrder,
  formParentId,
  setFormParentId,
  formImageUrl,
  setFormImageUrl,
  createMutation,
  updateMutation,
  parentOptions,
  handleSave,
}: {
  dialogOpen: boolean;
  setDialogOpen: Dispatch<SetStateAction<boolean>>;
  editCat: Category | null;
  formName: string;
  setFormName: Dispatch<SetStateAction<string>>;
  formSlug: string;
  setFormSlug: Dispatch<SetStateAction<string>>;
  formDescription: string;
  setFormDescription: Dispatch<SetStateAction<string>>;
  formDisplayOrder: number;
  setFormDisplayOrder: Dispatch<SetStateAction<number>>;
  formParentId: string;
  setFormParentId: Dispatch<SetStateAction<string>>;
  formImageUrl: string;
  setFormImageUrl: Dispatch<SetStateAction<string>>;
  createMutation: ReturnType<typeof useCreateCategory>;
  updateMutation: ReturnType<typeof useUpdateCategory>;
  parentOptions: (Category & { depth: number })[];
  handleSave: () => Promise<void>;
}) {
  return (
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className='max-w-sm'>
          <DialogHeader>
            <DialogTitle className='font-serif text-base'>
              {editCat ? 'Sửa danh mục' : 'Thêm danh mục'}
            </DialogTitle>
          </DialogHeader>
          <div className='space-y-3 py-2'>
            <div>
              <Label className='text-xs font-medium'>Ảnh danh mục</Label>
              <div className='mt-1.5'>
                <ImageUpload
                  folder='categories'
                  currentImage={formImageUrl || undefined}
                  onUploadComplete={(url) => setFormImageUrl(url)}
                  onDelete={() => setFormImageUrl('')}
                  className='[&>button]:h-32 [&_.relative]:h-32'
                />
              </div>
            </div>
            <div>
              <Label className='text-xs font-medium'>Danh mục cha</Label>
              <Select
                value={formParentId || '_none'}
                onValueChange={(v) => setFormParentId(v === '_none' ? '' : v)}
              >
                <SelectTrigger className='h-9 text-xs mt-1.5'>
                  <SelectValue placeholder='Không có (danh mục gốc)' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='_none' className='text-xs'>
                    Không có (danh mục gốc)
                  </SelectItem>
                  {parentOptions.map((c) => (
                    <SelectItem key={c.id} value={c.id} className='text-xs'>
                      {'—'.repeat(c.depth)} {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className='text-xs font-medium'>Tên<span className='text-red-500'> *</span></Label>
              <Input
                className='h-9 text-sm mt-1.5'
                placeholder='Tên danh mục'
                value={formName}
                onChange={(e) => {
                  setFormName(e.target.value);
                  if (!editCat) {
                    setFormSlug(slugify(e.target.value));
                  }
                }}
              />
            </div>
            <div>
              <Label className='text-xs font-medium'>Slug</Label>
              <Input
                className='h-9 text-xs mt-1.5 font-mono'
                value={formSlug}
                onChange={(e) => setFormSlug(slugify(e.target.value))}
              />
            </div>
            <div>
              <Label className='text-xs font-medium'>Mô tả</Label>
              <Input
                className='h-9 text-sm mt-1.5'
                placeholder='Mô tả (tuỳ chọn)'
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
              />
            </div>
            <div>
              <Label className='text-xs font-medium'>Thứ tự hiển thị</Label>
              <Input
                type='number'
                className='h-9 text-sm mt-1.5 w-24'
                value={formDisplayOrder}
                onChange={(e) =>
                  setFormDisplayOrder(parseInt(e.target.value) || 0)
                }
              />
            </div>
          </div>
          <DialogFooter className='gap-2'>
            <Button
              variant='outline'
              size='sm'
              className='text-xs h-8'
              onClick={() => setDialogOpen(false)}
            >
              Huỷ
            </Button>
            <Button
              size='sm'
              className='text-xs h-8'
              onClick={handleSave}
              disabled={
                createMutation.isPending ||
                updateMutation.isPending ||
                !formName.trim()
              }
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className='w-3 h-3 animate-spin mr-1' />
              )}
              {editCat ? 'Cập nhật' : 'Tạo mới'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  );
}
