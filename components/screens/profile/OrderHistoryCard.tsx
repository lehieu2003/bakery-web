'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getOrderStatusPresentation, getPaymentStatusPresentation, toVietnameseStatusLabel, toneToBadgeClass } from '@/lib/orders/presentation';
import type { Order } from '@/types/api.types';
import { type ReorderFeedbackState } from './constants';

export default function OrderHistoryCard({
  orders,
  ordersLoading,
  ordersError,
  hasMoreOrders,
  fetchMoreOrders,
  isFetchingMoreOrders,
  reorderFeedback,
  isPreparingReorder,
  activeReorderOrderId,
  handleReorder,
}: {
  orders: Order[];
  ordersLoading: boolean;
  ordersError: boolean;
  hasMoreOrders: boolean | undefined;
  fetchMoreOrders: () => unknown;
  isFetchingMoreOrders: boolean;
  reorderFeedback: ReorderFeedbackState | null;
  isPreparingReorder: boolean;
  activeReorderOrderId: string | null;
  handleReorder: (orderId: string) => Promise<void>;
}) {
  const router = useRouter();

  return (
          <div className='bg-card rounded-2xl border border-border/50 p-6'>
            <h2 className='font-serif text-lg font-semibold text-foreground mb-6'>
              Lịch sử đơn hàng
            </h2>
            <div className='space-y-3'>
              {ordersLoading ? (
                [...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className='px-5 py-4 rounded-xl border border-border animate-pulse'
                  >
                    <div className='flex items-center gap-5'>
                      <div className='w-10 h-10 rounded-full bg-secondary' />
                      <div className='flex-1 space-y-2'>
                        <div className='h-4 bg-secondary rounded w-1/3' />
                        <div className='h-3 bg-secondary rounded w-1/2' />
                      </div>
                    </div>
                  </div>
                ))
              ) : ordersError ? (
                <div className='text-center py-12 text-muted-foreground'>
                  <p className='text-sm text-amber-700'>
                    Không tải được lịch sử đơn hàng lúc này.
                  </p>
                  <p className='text-xs mt-1'>
                    Vui lòng tải lại trang hoặc thử lại sau vài phút.
                  </p>
                </div>
              ) : orders.length > 0 ? (
                orders.map((order: Order) => {
                  const itemsText =
                    order.orderItems.length > 1
                      ? `${order.orderItems[0].name} +${order.orderItems.length - 1} món khác`
                      : order.orderItems[0]?.name || 'Chưa có món nào';
                  const orderStatus = getOrderStatusPresentation(order.status);
                  const paymentStatus = getPaymentStatusPresentation(
                    order.payment?.status,
                    order.paymentMethod,
                    order.status,
                  );
                  const canReorder = order.status === 'COMPLETED';
                  const feedbackForOrder =
                    reorderFeedback?.orderId === order.id ? reorderFeedback : null;
                  const feedbackToneClass = (() => {
                    if (!feedbackForOrder) return '';
                    if (feedbackForOrder.tone === 'success') {
                      return 'border-green-200 bg-green-50 text-green-800';
                    }
                    if (feedbackForOrder.tone === 'warning') {
                      return 'border-amber-200 bg-amber-50 text-amber-800';
                    }
                    return 'border-rose-200 bg-rose-50 text-rose-800';
                  })();

                  return (
                    <div key={order.id} className='space-y-2'>
                      <div className='flex items-center justify-between px-5 py-4 rounded-xl border border-border hover:border-primary/30 hover:bg-secondary/40 transition-colors group'>
                        <Link
                          href={`/orders/${order.orderNumber}`}
                          className='flex items-center gap-5 flex-1 min-w-0'
                          aria-label={`Xem đơn ${order.orderNumber}`}
                        >
                          <div className='w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0'>
                            <span className='font-serif text-xs font-semibold text-muted-foreground'>
                              {order.orderNumber.slice(-3)}
                            </span>
                          </div>
                          <div>
                            <p className='text-sm font-semibold text-foreground'>
                              #{order.orderNumber}
                            </p>
                            <div className='mt-1 flex flex-wrap gap-1.5'>
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${toneToBadgeClass(orderStatus.tone)}`}
                              >
                                {toVietnameseStatusLabel(orderStatus.label)}
                              </span>
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${toneToBadgeClass(paymentStatus.tone)}`}
                              >
                                {toVietnameseStatusLabel(paymentStatus.label)}
                              </span>
                            </div>
                            <p className='text-xs text-muted-foreground mt-0.5'>
                              {itemsText}
                            </p>
                            <p className='text-xs text-muted-foreground'>
                              {new Date(order.createdAt).toLocaleDateString(
                                'vi-VN',
                              )}
                            </p>
                            {order.pickupDate ? (
                              <p className='text-xs text-muted-foreground'>
                                Ngày nhận: {order.pickupDate}
                              </p>
                            ) : null}
                            <div className='mt-2 space-y-0.5'>
                              {order.orderItems.map((item) => (
                                <div key={item.id}>
                                  <p className='text-xs text-muted-foreground'>
                                    {item.name} × {item.quantity}
                                  </p>
                                  {item.message ? (
                                    <p className='text-xs italic text-muted-foreground'>
                                      {item.message}
                                    </p>
                                  ) : null}
                                </div>
                              ))}
                            </div>
                            </div>
                        </Link>
                        <div className='flex items-center gap-3'>
                          <div className='text-right'>
                            <p className='text-base font-bold text-accent'>
                              {order.total.toLocaleString('vi-VN')}đ
                            </p>
                            <p className='text-xs text-muted-foreground'>
                              {order.orderItems.length} món
                            </p>
                          </div>
                        {canReorder ? (
                            <button
                              type='button'
                              onClick={() => void handleReorder(order.id)}
                              disabled={
                                isPreparingReorder && activeReorderOrderId === order.id
                              }
                              className='rounded-full border border-primary/30 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10 disabled:opacity-60'
                              aria-label={`Đặt lại đơn ${order.orderNumber}`}
                            >
                              {isPreparingReorder && activeReorderOrderId === order.id
                                ? 'Đang chuẩn bị…'
                                : 'Đặt lại'}
                            </button>
                          ) : null}
                          <ChevronRight
                            size={16}
                            className='text-muted-foreground group-hover:text-foreground transition-colors'
                          />
                        </div>
                      </div>
                      {feedbackForOrder ? (
                        <div
                          className={`rounded-xl border px-4 py-3 text-xs ${feedbackToneClass}`}
                          aria-live='polite'
                        >
                          <p>{feedbackForOrder.message}</p>
                          {feedbackForOrder.unavailableItems.length > 0 ? (
                            <ul className='mt-2 space-y-1'>
                              {feedbackForOrder.unavailableItems.map((item) => (
                                <li
                                  key={`${item.productId}-${item.variantId ?? 'default'}-${item.reason}`}
                                >
                                  {item.name}: {item.guidance}
                                </li>
                              ))}
                            </ul>
                          ) : null}
                          {feedbackForOrder.hasPreparedItems ? (
                            <Link
                              href='/cart'
                              className='mt-3 inline-flex text-xs font-semibold underline underline-offset-2'
                            >
                              Xem giỏ hàng
                            </Link>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  );
                })
              ) : (
                <div className='text-center py-12 text-muted-foreground'>
                  <p className='text-sm'>Chưa có đơn hàng</p>
                  <p className='text-xs mt-1'>
                    Bắt đầu mua sắm để xem lịch sử đơn hàng của bạn
                  </p>
                </div>
              )}
            </div>

            {hasMoreOrders ? (
              <button
                onClick={() => fetchMoreOrders()}
                disabled={isFetchingMoreOrders}
                className='w-full mt-4 py-3 text-sm font-medium text-primary hover:underline disabled:opacity-60'
              >
                {isFetchingMoreOrders ? 'Đang tải…' : 'Xem thêm đơn hàng'}
              </button>
            ) : null}

            <button
              onClick={() => router.push('/')}
              className='w-full mt-6 py-3.5 border border-border text-muted-foreground rounded-full text-sm font-medium hover:bg-secondary hover:text-foreground transition-colors'
            >
              Đặt đơn mới
            </button>
          </div>
  );
}
