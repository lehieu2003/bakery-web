'use client';

import Image from 'next/image';
import { Edit, Trash2, FileText, Globe, Archive, Eye } from 'lucide-react';
import type { BlogPost } from '@/types/api.types';
import type { BlogPostsState } from './useBlogPostsState';
import { statusConfig } from './constants';

export default function BlogPostsTable({
  ctx,
}: {
  ctx: BlogPostsState;
}) {
  const {
    setDeleteId,
    posts,
    openEdit,
    handleStatusChange,
  } = ctx;
  return (
    <>
      {/* Table */}
      <div className='bg-card rounded-xl border border-border shadow-sm overflow-hidden'>
        <table className='w-full text-sm'>
          <thead>
            <tr className='border-b border-border bg-muted/30'>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground'>
                Bài viết
              </th>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell'>
                Danh mục
              </th>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell'>
                Trạng thái
              </th>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground hidden lg:table-cell'>
                Lượt xem
              </th>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground hidden lg:table-cell'>
                Ngày
              </th>
              <th className='px-5 py-3 w-28' />
            </tr>
          </thead>
          <tbody className='divide-y divide-border'>
            {posts.map((post: BlogPost) => {
              const st = statusConfig[post.status];
              return (
                <tr
                  key={post.id}
                  className='hover:bg-muted/20 transition-colors'
                >
                  <td className='px-5 py-3.5'>
                    <div className='flex items-center gap-3'>
                      {post.coverUrl ? (
                        <Image
                          src={post.coverUrl}
                          alt={post.title}
                          width={40}
                          height={40}
                          className='w-10 h-10 rounded-lg object-cover shrink-0'
                        />
                      ) : (
                        <div className='w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center shrink-0'>
                          <FileText
                            size={14}
                            className='text-muted-foreground'
                          />
                        </div>
                      )}
                      <div className='min-w-0'>
                        <p className='text-xs font-medium text-foreground truncate'>
                          {post.title}
                        </p>
                        <p className='text-xs text-muted-foreground font-mono truncate'>
                          {post.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className='px-5 py-3.5 hidden md:table-cell'>
                    <p className='text-xs text-muted-foreground'>
                      {post.category?.name || '—'}
                    </p>
                  </td>
                  <td className='px-5 py-3.5 hidden sm:table-cell'>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${st.className}`}
                    >
                      {st.icon}
                      {st.label}
                    </span>
                  </td>
                  <td className='px-5 py-3.5 hidden lg:table-cell'>
                    <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                      <Eye size={12} />
                      {post.viewCount}
                    </div>
                  </td>
                  <td className='px-5 py-3.5 hidden lg:table-cell'>
                    <p className='text-xs text-muted-foreground'>
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString('vi-VN')
                        : new Date(post.createdAt).toLocaleDateString('vi-VN')}
                    </p>
                  </td>
                  <td className='px-5 py-3.5'>
                    <div className='flex items-center gap-1 justify-end'>
                      {post.status === 'DRAFT' && (
                        <button
                          onClick={() =>
                            handleStatusChange(post.id, 'PUBLISHED')
                          }
                          title='Xuất bản'
                          className='p-1.5 rounded hover:bg-emerald-500/10 text-muted-foreground hover:text-emerald-600'
                        >
                          <Globe size={13} />
                        </button>
                      )}
                      {post.status === 'PUBLISHED' && (
                        <button
                          onClick={() =>
                            handleStatusChange(post.id, 'ARCHIVED')
                          }
                          title='Lưu trữ'
                          className='p-1.5 rounded hover:bg-amber-500/10 text-muted-foreground hover:text-amber-600'
                        >
                          <Archive size={13} />
                        </button>
                      )}
                      <button
                        onClick={() => openEdit(post)}
                        className='p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground'
                      >
                        <Edit size={13} />
                      </button>
                      <button
                        onClick={() => setDeleteId(post.id)}
                        className='p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive'
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
