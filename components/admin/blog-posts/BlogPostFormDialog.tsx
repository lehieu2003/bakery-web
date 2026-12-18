'use client';

import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ImageUpload } from '@/components/image-upload';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import type { BlogPostStatus } from '@/types/api.types';
import { slugify } from '@/lib/slug';
import type { BlogPostsState } from './useBlogPostsState';

export default function BlogPostFormDialog({
  ctx,
}: {
  ctx: BlogPostsState;
}) {
  const {
    dialogOpen,
    setDialogOpen,
    editPost,
    formTitle,
    setFormTitle,
    formSlug,
    setFormSlug,
    formExcerpt,
    setFormExcerpt,
    formContent,
    setFormContent,
    formCoverUrl,
    setFormCoverUrl,
    formCategoryId,
    setFormCategoryId,
    formTagIds,
    formStatus,
    setFormStatus,
    formMetaTitle,
    setFormMetaTitle,
    formMetaDesc,
    setFormMetaDesc,
    createMutation,
    updateMutation,
    categories,
    tags,
    handleSave,
    toggleTag,
  } = ctx;
  return (
    <>
      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle className='font-serif text-base'>
              {editPost ? 'Sửa bài viết' : 'Thêm bài viết'}
            </DialogTitle>
          </DialogHeader>
          <div className='space-y-4 py-2'>
            {/* Title */}
            <div>
              <Label className='text-xs font-medium'>Tiêu đề<span className='text-red-500'> *</span></Label>
              <Input
                className='h-8 text-xs mt-1.5'
                value={formTitle}
                onChange={(e) => {
                  setFormTitle(e.target.value);
                  if (!editPost) setFormSlug(slugify(e.target.value));
                }}
                placeholder='Tiêu đề bài viết'
              />
            </div>

            {/* Slug */}
            <div>
              <Label className='text-xs font-medium'>Slug</Label>
              <Input
                className='h-8 text-xs mt-1.5 font-mono'
                value={formSlug}
                onChange={(e) => setFormSlug(slugify(e.target.value))}
                placeholder='bai-viet-slug'
              />
            </div>

            {/* Excerpt */}
            <div>
              <Label className='text-xs font-medium'>Tóm tắt</Label>
              <Textarea
                className='text-xs mt-1.5 min-h-[60px]'
                value={formExcerpt}
                onChange={(e) => setFormExcerpt(e.target.value)}
                placeholder='Mô tả ngắn về bài viết...'
              />
            </div>

            {/* Content */}
            <div>
              <Label className='text-xs font-medium'>Nội dung<span className='text-red-500'> *</span></Label>
              <Textarea
                className='text-xs mt-1.5 min-h-[200px]'
                value={formContent}
                onChange={(e) => setFormContent(e.target.value)}
                placeholder='Nội dung bài viết (HTML)...'
              />
            </div>

            {/* Cover image */}
            <div>
              <Label className='text-xs font-medium'>Ảnh bìa</Label>
              <div className='mt-1.5'>
                <ImageUpload
                  currentImage={formCoverUrl || undefined}
                  onUploadComplete={(url) => setFormCoverUrl(url)}
                  onDelete={() => setFormCoverUrl('')}
                  folder='blog'
                />
              </div>
            </div>

            {/* Category & Status row */}
            <div className='grid grid-cols-2 gap-3'>
              <div>
                <Label className='text-xs font-medium'>Danh mục</Label>
                <Select
                  value={formCategoryId || 'none'}
                  onValueChange={(v) =>
                    setFormCategoryId(v === 'none' ? '' : v)
                  }
                >
                  <SelectTrigger className='h-8 text-xs mt-1.5'>
                    <SelectValue placeholder='Chọn danh mục' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='none'>Không chọn</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className='text-xs font-medium'>Trạng thái</Label>
                <Select
                  value={formStatus}
                  onValueChange={(v) => setFormStatus(v as BlogPostStatus)}
                >
                  <SelectTrigger className='h-8 text-xs mt-1.5'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='DRAFT'>Nháp</SelectItem>
                    <SelectItem value='PUBLISHED'>Xuất bản</SelectItem>
                    <SelectItem value='ARCHIVED'>Lưu trữ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Tags */}
            {tags.length > 0 && (
              <div>
                <Label className='text-xs font-medium'>Tags</Label>
                <div className='flex flex-wrap gap-1.5 mt-1.5'>
                  {tags.map((tag) => (
                    <button
                      key={tag.id}
                      type='button'
                      onClick={() => toggleTag(tag.id)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors border ${
                        formTagIds.includes(tag.id)
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-muted/50 text-muted-foreground border-border hover:bg-muted'
                      }`}
                    >
                      {tag.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SEO */}
            <div className='border-t border-border pt-3'>
              <p className='text-xs font-medium text-foreground mb-3'>SEO</p>
              <div className='space-y-3'>
                <div>
                  <Label className='text-xs font-medium text-muted-foreground'>
                    Meta Title
                  </Label>
                  <Input
                    className='h-8 text-xs mt-1'
                    value={formMetaTitle}
                    onChange={(e) => setFormMetaTitle(e.target.value)}
                    placeholder='SEO title'
                  />
                </div>
                <div>
                  <Label className='text-xs font-medium text-muted-foreground'>
                    Meta Description
                  </Label>
                  <Textarea
                    className='text-xs mt-1 min-h-[60px]'
                    value={formMetaDesc}
                    onChange={(e) => setFormMetaDesc(e.target.value)}
                    placeholder='SEO description'
                  />
                </div>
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
              Hủy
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
              {editPost ? 'Cập nhật' : 'Tạo mới'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
