'use client';

import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ImageUpload } from '@/components/image-upload';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import type { NotificationStatus } from '@/types/api.types';
import type { NotificationsPageState } from './useNotificationsPageState';

export default function NotificationFormDialog({
  ctx,
}: {
  ctx: NotificationsPageState;
}) {
  const {
    dialogOpen,
    setDialogOpen,
    editNotification,
    formTitle,
    setFormTitle,
    formContent,
    setFormContent,
    formImageUrl,
    setFormImageUrl,
    formLinkUrl,
    setFormLinkUrl,
    formStatus,
    setFormStatus,
    formPublishedAt,
    setFormPublishedAt,
    createMutation,
    updateMutation,
    handleSave,
  } = ctx;
  return (
    <>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className='max-w-lg'>
          <DialogHeader>
            <DialogTitle className='font-serif text-base'>
              {editNotification ? 'Edit Notification' : 'Add Notification'}
            </DialogTitle>
          </DialogHeader>
          <div className='space-y-3 py-2 max-h-[70vh] overflow-y-auto'>
            <div>
              <Label className='text-xs font-medium'>Title *</Label>
              <Input
                className='h-8 text-xs mt-1.5'
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder='Notification title'
              />
            </div>

            <div>
              <Label className='text-xs font-medium'>Content *</Label>
              <Textarea
                className='text-xs mt-1.5 min-h-[140px]'
                value={formContent}
                onChange={(e) => setFormContent(e.target.value)}
                placeholder='Notification content'
              />
            </div>

            <div>
              <Label className='text-xs font-medium'>Picture (optional)</Label>
              <div className='mt-1.5'>
                <ImageUpload
                  folder='notifications'
                  currentImage={formImageUrl || undefined}
                  onUploadComplete={(url) => setFormImageUrl(url)}
                  onDelete={() => setFormImageUrl('')}
                  className='[&>button]:h-32 [&_.relative]:h-32'
                />
              </div>
            </div>

            <div>
              <Label className='text-xs font-medium'>Link URL (optional)</Label>
              <Input
                className='h-8 text-xs mt-1.5 font-mono'
                value={formLinkUrl}
                onChange={(e) => setFormLinkUrl(e.target.value)}
                placeholder='/products/abc or https://...'
              />
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div>
                <Label className='text-xs font-medium'>Status</Label>
                <Select
                  value={formStatus}
                  onValueChange={(v) => setFormStatus(v as NotificationStatus)}
                >
                  <SelectTrigger className='h-8 text-xs mt-1.5'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='DRAFT'>Draft</SelectItem>
                    <SelectItem value='PUBLISHED'>Published</SelectItem>
                    <SelectItem value='ARCHIVED'>Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className='text-xs font-medium'>
                  Published At (optional)
                </Label>
                <Input
                  type='datetime-local'
                  className='h-8 text-xs mt-1.5'
                  value={formPublishedAt}
                  onChange={(e) => setFormPublishedAt(e.target.value)}
                />
              </div>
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
                !formContent.trim()
              }
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className='w-3 h-3 animate-spin mr-1' />
              )}
              {editNotification ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
