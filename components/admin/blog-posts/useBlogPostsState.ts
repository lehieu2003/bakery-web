'use client';

import { useState } from 'react';
import { useBlogPosts, useCreateBlogPost, useUpdateBlogPost, useDeleteBlogPost, useUpdateBlogPostStatus } from '@/hooks/admin/use-blog-posts';
import { useBlogCategories } from '@/hooks/admin/use-blog-categories';
import { useBlogTags } from '@/hooks/admin/use-blog-tags';
import type { BlogPost, BlogPostStatus, BlogCategory, BlogTag } from '@/types/api.types';
import { slugify } from '@/lib/slug';

export function useBlogPostsState() {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editPost, setEditPost] = useState<BlogPost | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formExcerpt, setFormExcerpt] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formCoverUrl, setFormCoverUrl] = useState('');
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formTagIds, setFormTagIds] = useState<string[]>([]);
  const [formStatus, setFormStatus] = useState<BlogPostStatus>('DRAFT');
  const [formMetaTitle, setFormMetaTitle] = useState('');
  const [formMetaDesc, setFormMetaDesc] = useState('');

  // API hooks
  const { data, isLoading, error } = useBlogPosts({
    page,
    limit: 20,
    search: search || undefined,
    status:
      filterStatus !== 'all' ? (filterStatus as BlogPostStatus) : undefined,
    categoryId: filterCategory !== 'all' ? filterCategory : undefined,
  });
  const { data: catData } = useBlogCategories();
  const { data: tagData } = useBlogTags();
  const createMutation = useCreateBlogPost();
  const updateMutation = useUpdateBlogPost();
  const deleteMutation = useDeleteBlogPost();
  const statusMutation = useUpdateBlogPostStatus();

  const posts = data?.posts || [];
  const pagination = data?.pagination;
  const categories: BlogCategory[] = catData?.categories || [];
  const tags: BlogTag[] = tagData?.tags || [];

  const openCreate = () => {
    setEditPost(null);
    setFormTitle('');
    setFormSlug('');
    setFormExcerpt('');
    setFormContent('');
    setFormCoverUrl('');
    setFormCategoryId('');
    setFormTagIds([]);
    setFormStatus('DRAFT');
    setFormMetaTitle('');
    setFormMetaDesc('');
    setDialogOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditPost(post);
    setFormTitle(post.title);
    setFormSlug(post.slug);
    setFormExcerpt(post.excerpt || '');
    setFormContent(post.content);
    setFormCoverUrl(post.coverUrl || '');
    setFormCategoryId(post.categoryId || '');
    setFormTagIds(post.tags?.map((t) => t.id) || []);
    setFormStatus(post.status);
    setFormMetaTitle(post.metaTitle || '');
    setFormMetaDesc(post.metaDescription || '');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formTitle.trim() || !formContent.trim()) return;
    const slug = slugify(formSlug || formTitle);

    const payload = {
      title: formTitle,
      slug,
      excerpt: formExcerpt || undefined,
      content: formContent,
      coverUrl: formCoverUrl || undefined,
      categoryId: formCategoryId || undefined,
      tagIds: formTagIds.length > 0 ? formTagIds : undefined,
      status: formStatus,
      metaTitle: formMetaTitle || undefined,
      metaDescription: formMetaDesc || undefined,
    };

    try {
      if (editPost) {
        await updateMutation.mutateAsync({ id: editPost.id, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setDialogOpen(false);
    } catch {
      // Handled by toast
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      setDeleteId(null);
    } catch {
      // Handled by toast
    }
  };

  const handleStatusChange = async (id: string, status: BlogPostStatus) => {
    try {
      await statusMutation.mutateAsync({ id, status });
    } catch {
      // Handled by toast
    }
  };

  const toggleTag = (tagId: string) => {
    setFormTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId],
    );
  };

  return {
    search,
    setSearch,
    filterStatus,
    setFilterStatus,
    filterCategory,
    setFilterCategory,
    page,
    setPage,
    dialogOpen,
    setDialogOpen,
    deleteId,
    setDeleteId,
    editPost,
    setEditPost,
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
    setFormTagIds,
    formStatus,
    setFormStatus,
    formMetaTitle,
    setFormMetaTitle,
    formMetaDesc,
    setFormMetaDesc,
    data,
    isLoading,
    error,
    catData,
    tagData,
    createMutation,
    updateMutation,
    deleteMutation,
    statusMutation,
    posts,
    pagination,
    categories,
    tags,
    openCreate,
    openEdit,
    handleSave,
    handleDelete,
    handleStatusChange,
    toggleTag,
  };
}

export type BlogPostsState = ReturnType<typeof useBlogPostsState>;
