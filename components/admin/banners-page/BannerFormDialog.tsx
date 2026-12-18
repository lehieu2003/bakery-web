'use client';

import { Loader2 } from 'lucide-react';
import { ImageUpload } from '@/components/image-upload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import type { BannersPageState } from './useBannersPageState';

export default function BannerFormDialog({
  ctx,
}: {
  ctx: BannersPageState;
}) {
  const {
    dialogOpen,
    setDialogOpen,
    editBanner,
    formTitle,
    setFormTitle,
    formDescription,
    setFormDescription,
    formLinkUrl,
    setFormLinkUrl,
    formDisplayOrder,
    setFormDisplayOrder,
    formActive,
    setFormActive,
    formImage,
    setFormImage,
    createMutation,
    updateMutation,
    handleSave,
  } = ctx;
  return (
    <>
      {/* Create/Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle className='font-serif text-base'>
              {editBanner ? 'Edit Banner' : 'Add Banner'}
            </DialogTitle>
          </DialogHeader>
          <div className='space-y-3 py-2 max-h-[60vh] overflow-y-auto'>
            <div>
              <Label className='text-xs font-medium'>Banner Image<span className='text-red-500'> *</span></Label>
              <ImageUpload
                onUploadComplete={(url) => {
                  setFormImage(url);
                }}
                onDelete={() => {
                  setFormImage('');
                }}
                folder='banners'
                currentImage={formImage || undefined}
                className='mt-1.5'
              />
            </div>

            <div>
              <Label className='text-xs font-medium'>Title<span className='text-red-500'> *</span></Label>
              <Input
                className='h-8 text-xs mt-1.5'
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder='Banner title'
              />
            </div>

            <div>
              <Label className='text-xs font-medium'>Description</Label>
              <Input
                className='h-8 text-xs mt-1.5'
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder='Optional description'
              />
            </div>

            <div className='grid grid-cols-2 gap-2'>
              <div>
                <Label className='text-xs font-medium'>Link URL</Label>
                <Input
                  className='h-8 text-xs mt-1.5'
                  value={formLinkUrl}
                  onChange={(e) => setFormLinkUrl(e.target.value)}
                  placeholder='/search hoặc /categories/tiramisu'
                />
              </div>
              <div>
                <Label className='text-xs font-medium'>Display Order</Label>
                <Input
                  type='number'
                  className='h-8 text-xs mt-1.5'
                  value={formDisplayOrder}
                  onChange={(e) => setFormDisplayOrder(e.target.value)}
                />
              </div>
            </div>

            <div className='flex items-center justify-between py-2 border-t border-border'>
              <p className='text-xs font-medium text-foreground'>Active</p>
              <Switch checked={formActive} onCheckedChange={setFormActive} />
            </div>
          </div>
          <DialogFooter className='gap-2'>
            <Button
              variant='outline'
              size='sm'
              className='text-xs h-8'
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              size='sm'
              className='text-xs h-8'
              onClick={handleSave}
              disabled={
                createMutation.isPending ||
                updateMutation.isPending ||
                !formTitle.trim() ||
                !formImage
              }
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className='w-3 h-3 animate-spin mr-1' />
              )}
              {editBanner ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
