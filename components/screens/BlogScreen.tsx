'use client';

import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { usePublicBlogPosts, usePublicBlogCategories, usePublicBlogTags } from '@/hooks/use-blog';
import type { BlogPost, BlogCategory, BlogTag } from '@/types/api.types';
import FeaturedPostCard from './blog-screen/FeaturedPostCard';
import BlogPostCard from './blog-screen/BlogPostCard';
import { SkeletonFeatured, SkeletonCard } from './blog-screen/BlogSkeletons';
import CategoryFilter from './blog-screen/CategoryFilter';
import TagCloud from './blog-screen/TagCloud';
import Pagination from './blog-screen/BlogPagination';

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function BlogScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [activeCategorySlug, setActiveCategorySlug] = useState('');
  const [activeTagSlug, setActiveTagSlug] = useState('');

  const { data, isLoading } = usePublicBlogPosts({
    page,
    limit: 9,
    search: search || undefined,
    categorySlug: activeCategorySlug || undefined,
    tagSlug: activeTagSlug || undefined,
  });
  const { data: categories = [] } = usePublicBlogCategories();
  const { data: tags = [] } = usePublicBlogTags();

  const posts = data?.posts ?? [];
  const pagination = data?.pagination;
  const featuredPost =
    page === 1 && !search && !activeCategorySlug && !activeTagSlug
      ? posts[0]
      : null;
  const remainingPosts = featuredPost ? posts.slice(1) : posts;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
    setActiveCategorySlug('');
    setActiveTagSlug('');
  };

  const handleCategorySelect = (slug: string) => {
    setActiveCategorySlug(slug);
    setActiveTagSlug('');
    setSearch('');
    setSearchInput('');
    setPage(1);
  };

  const handleTagSelect = (slug: string) => {
    setActiveTagSlug(slug);
    setActiveCategorySlug('');
    setSearch('');
    setSearchInput('');
    setPage(1);
  };

  const clearFilters = () => {
    setActiveCategorySlug('');
    setActiveTagSlug('');
    setSearch('');
    setSearchInput('');
    setPage(1);
  };

  const hasActiveFilter = !!(search || activeCategorySlug || activeTagSlug);

  return (
    <div className='py-10'>
      {/* Page Header */}
      <header className='mb-10'>
        <p className='text-xs tracking-[0.25em] uppercase text-muted-foreground font-sans font-light mb-2'>
          Từ bếp bánh Phương Loan Bakery
        </p>
        <h1 className='font-serif text-4xl lg:text-5xl font-bold text-foreground text-balance mb-4'>
          Blog & Câu chuyện
        </h1>
        <p className='text-muted-foreground text-base leading-relaxed max-w-xl'>
          Khám phá công thức, mẹo làm bánh và những câu chuyện thú vị từ đội ngũ
          thợ bánh Phương Loan Bakery.
        </p>

        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className='mt-6 flex items-center gap-2 max-w-md'
        >
          <div className='relative flex-1'>
            <Search
              size={16}
              className='absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground'
            />
            <input
              type='search'
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder='Tìm kiếm bài viết...'
              className='w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-colors'
            />
          </div>
          <button
            type='submit'
            className='px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors'
          >
            Tìm
          </button>
        </form>

        {/* Active filter chips */}
        {hasActiveFilter && (
          <div className='flex flex-wrap gap-2 mt-4 items-center'>
            <span className='text-xs text-muted-foreground'>Đang lọc:</span>
            {search && (
              <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary'>
                &quot;{search}&quot;
              </span>
            )}
            {activeCategorySlug && (
              <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary'>
                {categories.find((c: BlogCategory) => c.slug === activeCategorySlug)?.name ??
                  activeCategorySlug}
              </span>
            )}
            {activeTagSlug && (
              <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary'>
                #
                {tags.find((t: BlogTag) => t.slug === activeTagSlug)?.name ??
                  activeTagSlug}
              </span>
            )}
            <button
              onClick={clearFilters}
              className='inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border border-border text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors'
            >
              <X size={11} /> Xóa bộ lọc
            </button>
          </div>
        )}
      </header>

      {/* Main Layout: Content + Sidebar */}
      <div className='flex flex-col lg:flex-row gap-10'>
        {/* Left: Posts */}
        <main className='flex-1 min-w-0'>
          {/* Featured Post */}
          {isLoading ? (
            <SkeletonFeatured />
          ) : featuredPost ? (
            <div className='mb-10'>
              <FeaturedPostCard post={featuredPost} />
            </div>
          ) : null}

          {/* Posts Grid */}
          {isLoading ? (
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
              {[...Array(6)].map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : remainingPosts.length > 0 ? (
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
              {remainingPosts.map((post: BlogPost) => (
                <BlogPostCard key={post.id} post={post} />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className='text-center py-20'>
              <p className='font-serif text-xl text-muted-foreground mb-2'>
                Chưa có bài viết nào
              </p>
              <p className='text-sm text-muted-foreground/60'>
                {hasActiveFilter
                  ? 'Không tìm thấy bài viết phù hợp với bộ lọc hiện tại.'
                  : 'Hãy quay lại sau nhé!'}
              </p>
              {hasActiveFilter && (
                <button
                  onClick={clearFilters}
                  className='mt-4 text-sm text-primary font-medium hover:underline'
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
          ) : null}

          {/* Pagination */}
          {pagination && (
            <Pagination
              page={page}
              totalPages={pagination.totalPages}
              onChange={(p) => {
                setPage(p);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </main>

        {/* Right: Sidebar */}
        <aside className='w-full lg:w-72 flex-shrink-0 space-y-6'>
          <CategoryFilter
            categories={categories}
            activeSlug={activeCategorySlug}
            onSelect={handleCategorySelect}
          />
          <TagCloud
            tags={tags}
            activeSlug={activeTagSlug}
            onSelect={handleTagSelect}
          />
        </aside>
      </div>
    </div>
  );
}
