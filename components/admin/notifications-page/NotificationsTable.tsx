'use client';

import { Edit, Trash2, Bell, Globe, Archive } from 'lucide-react';
import type { NotificationListItem } from '@/types/api.types';
import type { NotificationsPageState } from './useNotificationsPageState';
import { statusConfig } from './constants';

export default function NotificationsTable({
  ctx,
}: {
  ctx: NotificationsPageState;
}) {
  const {
    setDeleteId,
    notifications,
    openEdit,
    handleQuickStatus,
  } = ctx;
  return (
    <>
      <div className='bg-card rounded-xl border border-border shadow-sm overflow-hidden'>
        <table className='w-full text-sm'>
          <thead>
            <tr className='border-b border-border bg-muted/30'>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground'>
                Notification
              </th>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell'>
                Status
              </th>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground hidden lg:table-cell'>
                Reads
              </th>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground hidden xl:table-cell'>
                Published
              </th>
              <th className='px-5 py-3 w-28' />
            </tr>
          </thead>
          <tbody className='divide-y divide-border'>
            {notifications.map((item: NotificationListItem) => {
              const status = statusConfig[item.status];
              return (
                <tr
                  key={item.id}
                  className='hover:bg-muted/20 transition-colors'
                >
                  <td className='px-5 py-3.5'>
                    <div className='flex items-start gap-2'>
                      <Bell
                        size={14}
                        className='text-primary/60 shrink-0 mt-0.5'
                      />
                      <div className='min-w-0'>
                        <p className='text-xs font-medium text-foreground truncate'>
                          {item.title}
                        </p>
                        <p className='text-xs text-muted-foreground line-clamp-2 mt-0.5'>
                          {item.content}
                        </p>
                        {item.linkUrl && (
                          <p className='text-xs text-primary truncate mt-1 font-mono'>
                            {item.linkUrl}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className='px-5 py-3.5 hidden md:table-cell'>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${status.className}`}
                    >
                      {status.icon}
                      {status.label}
                    </span>
                  </td>
                  <td className='px-5 py-3.5 hidden lg:table-cell'>
                    <span className='text-xs text-muted-foreground'>
                      {item.readCount ?? 0}
                    </span>
                  </td>
                  <td className='px-5 py-3.5 hidden xl:table-cell'>
                    <span className='text-xs text-muted-foreground'>
                      {item.publishedAt
                        ? new Date(item.publishedAt).toLocaleString('vi-VN')
                        : '—'}
                    </span>
                  </td>
                  <td className='px-5 py-3.5'>
                    <div className='flex items-center gap-1 justify-end'>
                      {item.status === 'DRAFT' && (
                        <button
                          onClick={() =>
                            handleQuickStatus(item.id, 'PUBLISHED')
                          }
                          title='Publish'
                          className='p-1.5 rounded hover:bg-emerald-500/10 text-muted-foreground hover:text-emerald-600'
                        >
                          <Globe size={13} />
                        </button>
                      )}
                      {item.status === 'PUBLISHED' && (
                        <button
                          onClick={() => handleQuickStatus(item.id, 'ARCHIVED')}
                          title='Archive'
                          className='p-1.5 rounded hover:bg-amber-500/10 text-muted-foreground hover:text-amber-600'
                        >
                          <Archive size={13} />
                        </button>
                      )}
                      <button
                        onClick={() => openEdit(item)}
                        className='p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground'
                      >
                        <Edit size={13} />
                      </button>
                      <button
                        onClick={() => setDeleteId(item.id)}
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
