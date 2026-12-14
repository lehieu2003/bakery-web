'use client';

import { Loader2 } from 'lucide-react';

import { useBlogPostsState } from '@/components/admin/blog-posts/useBlogPostsState';
import BlogPostsHeader from '@/components/admin/blog-posts/BlogPostsHeader';
import BlogPostsFilters from '@/components/admin/blog-posts/BlogPostsFilters';
import BlogPostsTable from '@/components/admin/blog-posts/BlogPostsTable';
import BlogPostsEmptyState from '@/components/admin/blog-posts/BlogPostsEmptyState';
import BlogPostsPagination from '@/components/admin/blog-posts/BlogPostsPagination';
import BlogPostFormDialog from '@/components/admin/blog-posts/BlogPostFormDialog';
import BlogPostDeleteDialog from '@/components/admin/blog-posts/BlogPostDeleteDialog';

export default function BlogPostsAdminPage() {
  const ctx = useBlogPostsState();
  const {
    isLoading,
    error,
  } = ctx;


  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <Loader2 className='w-8 h-8 animate-spin text-primary' />
      </div>
    );
  }

  if (error) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <p className='text-destructive'>Không thể tải bài viết</p>
      </div>
    );
  }

  return (
    <>
      <BlogPostsHeader ctx={ctx} />

      <BlogPostsFilters ctx={ctx} />

      <BlogPostsTable ctx={ctx} />

      <BlogPostsEmptyState ctx={ctx} />

      <BlogPostsPagination ctx={ctx} />

      <BlogPostFormDialog ctx={ctx} />

      <BlogPostDeleteDialog ctx={ctx} />
    </>
  );
}
