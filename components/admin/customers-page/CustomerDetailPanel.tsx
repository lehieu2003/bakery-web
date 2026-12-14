'use client';

import { Crown, X, Phone, Mail, CalendarDays, ShoppingBag, Wallet, Star } from 'lucide-react';
import { formatVND, MEMBER_LEVEL_COLORS, MemberLevel } from '@/lib/admin-data';
import { cn } from '@/lib/utils';
import { useCustomer } from '@/hooks/admin/use-customers';
import type { Customer } from '@/types/api.types';
import type { CustomerData } from './types';

export default function CustomerDetailPanel({
  customer,
  onClose,
}: {
  customer: CustomerData;
  onClose: () => void;
}) {
  const { data: detail, isLoading: detailLoading } = useCustomer(customer.id);
  const memberLevel = (detail?.memberLevel ||
    detail?.level ||
    customer.level) as MemberLevel;
  const points = detail?.points ?? customer.points;
  const totalOrders = detail?.totalOrders ?? customer.totalOrders;
  const totalSpent = Number(detail?.totalSpent ?? customer.totalSpent);
  const displayName = detail?.name ?? customer.name;
  const displayEmail = detail?.email ?? customer.email;
  const displayPhone = detail?.phone ?? customer.phone;
  const createdAt = detail?.createdAt ?? customer.createdAt;
  const levelBadge = MEMBER_LEVEL_COLORS[memberLevel];
  const recentOrders = detail?.recentOrders ?? [];
  const recentPayments = detail?.recentPayments ?? [];
  const recentNotifications = detail?.recentNotifications ?? [];
  const unreadPublished = detail?.notificationSummary?.unreadPublished ?? 0;

  const statCards = [
    { label: 'Total Orders', value: totalOrders, icon: ShoppingBag },
    {
      label: 'Total Spent',
      value: formatVND(totalSpent),
      icon: Wallet,
    },
    {
      label: 'Points',
      value: `${points.toLocaleString()} pts`,
      icon: Star,
    },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className='fixed inset-0 bg-black/30 z-40 transition-opacity'
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div className='fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-background border-l border-border shadow-2xl flex flex-col overflow-hidden'>
        {/* Header */}
        <div className='flex items-center justify-between px-6 py-4 border-b border-border shrink-0'>
          <h2 className='font-serif text-base font-semibold text-foreground'>
            Customer Detail
          </h2>
          <button
            onClick={onClose}
            className='w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors'
          >
            <X size={14} className='text-muted-foreground' />
          </button>
        </div>

        {/* Scrollable content */}
        <div className='flex-1 overflow-y-auto'>
          {/* Profile section */}
          <div className='px-6 py-5 border-b border-border'>
            <div className='flex items-start gap-4'>
              <div className='w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0'>
                <span className='text-base font-bold text-primary'>
                  {(displayName || displayEmail).charAt(0).toUpperCase()}
                </span>
              </div>
              <div className='flex-1 min-w-0'>
                <h3 className='font-semibold text-sm text-foreground truncate'>
                  {displayName || 'No name'}
                </h3>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border mt-1',
                    levelBadge,
                  )}
                >
                  <Crown size={9} />
                  {memberLevel}
                </span>
              </div>
            </div>

            {/* Contact info */}
            <div className='mt-4 space-y-2'>
              <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                <Mail size={11} className='shrink-0' />
                <span className='truncate'>{displayEmail}</span>
              </div>
              {displayPhone && (
                <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                  <Phone size={11} className='shrink-0' />
                  <span>{displayPhone}</span>
                </div>
              )}
              <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                <CalendarDays size={11} className='shrink-0' />
                <span>
                  Member since {new Date(createdAt).toLocaleDateString('vi-VN')}
                </span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className='px-6 py-4 border-b border-border'>
            <div className='grid grid-cols-3 gap-3'>
              {statCards.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className='bg-muted/40 rounded-xl p-3 flex flex-col items-center text-center'
                >
                  <Icon size={14} className='text-primary mb-1.5' />
                  <p className='text-xs font-semibold text-foreground leading-tight'>
                    {value}
                  </p>
                  <p className='text-[9px] text-muted-foreground mt-0.5 uppercase tracking-wide'>
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Membership progress */}
          <div className='px-6 py-4'>
            <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3'>
              Membership Progress
            </p>
            {memberLevel === 'PLATINUM' ? (
              <div className='flex items-center gap-2 text-xs text-pink-600'>
                <Crown size={13} />
                <span className='font-medium'>
                  Highest tier reached — Platinum
                </span>
              </div>
            ) : (
              (() => {
                const thresholds: Record<MemberLevel, number> = {
                  SILVER: 200,
                  GOLD: 600,
                  PLATINUM: 1200,
                };
                const nextLevel: Record<string, MemberLevel> = {
                  SILVER: 'GOLD',
                  GOLD: 'PLATINUM',
                };
                const next = nextLevel[memberLevel];
                const target = thresholds[next];
                const pct = Math.min((points / target) * 100, 100);
                return (
                  <div>
                    <div className='flex justify-between text-xs text-muted-foreground mb-1.5'>
                      <span>{points.toLocaleString()} pts</span>
                      <span>
                        {target.toLocaleString()} pts to{' '}
                        <span className='font-medium text-foreground'>
                          {next}
                        </span>
                      </span>
                    </div>
                    <div className='h-1.5 bg-muted rounded-full overflow-hidden'>
                      <div
                        className='h-full bg-primary rounded-full transition-all'
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className='text-xs text-muted-foreground mt-1'>
                      {(target - points).toLocaleString()} more points needed
                    </p>
                  </div>
                );
              })()
            )}
          </div>

          <div className='px-6 py-4 border-t border-border'>
            <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2'>
              Operational Context
            </p>
            {detailLoading && (
              <p className='text-xs text-muted-foreground mb-2'>
                Loading latest support data...
              </p>
            )}
            <p className='text-xs text-muted-foreground'>
              Unread published notifications: {unreadPublished}
            </p>
          </div>

          <div className='px-6 py-4 border-t border-border'>
            <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2'>
              Recent Orders
            </p>
            {recentOrders.length === 0 && (
              <p className='text-xs text-muted-foreground'>
                No recent orders.
              </p>
            )}
            {recentOrders.slice(0, 5).map((order: NonNullable<Customer['recentOrders']>[number]) => (
              <div
                key={order.id}
                className='text-xs py-1.5 border-b border-border last:border-b-0'
              >
                <p className='font-medium text-foreground'>
                  {order.orderNumber}
                </p>
                <p className='text-muted-foreground'>
                  {order.status} • {formatVND(order.total)}
                </p>
              </div>
            ))}
          </div>

          <div className='px-6 py-4 border-t border-border'>
            <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2'>
              Recent Payments
            </p>
            {recentPayments.length === 0 && (
              <p className='text-xs text-muted-foreground'>
                No recent payments.
              </p>
            )}
            {recentPayments.slice(0, 5).map((payment: NonNullable<Customer['recentPayments']>[number]) => (
              <div
                key={payment.paymentId}
                className='text-xs py-1.5 border-b border-border last:border-b-0'
              >
                <p className='font-medium text-foreground'>
                  {payment.provider}
                </p>
                <p className='text-muted-foreground'>
                  {payment.status} • {formatVND(payment.amount)}
                </p>
              </div>
            ))}
          </div>

          <div className='px-6 py-4 border-t border-border'>
            <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2'>
              Recent Notifications
            </p>
            {recentNotifications.length === 0 && (
              <p className='text-xs text-muted-foreground'>
                No notification reads.
              </p>
            )}
            {recentNotifications.slice(0, 5).map((notification: NonNullable<Customer['recentNotifications']>[number]) => (
              <div
                key={notification.notificationId}
                className='text-xs py-1.5 border-b border-border last:border-b-0'
              >
                <p className='font-medium text-foreground'>
                  {notification.title}
                </p>
                <p className='text-muted-foreground'>
                  {notification.status} • Read{' '}
                  {new Date(notification.readAt).toLocaleDateString('vi-VN')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
