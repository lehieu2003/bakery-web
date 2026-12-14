import { NextRequest } from 'next/server';
import { mapAuthErrorToStatus } from '@/lib/rbac';
import { asNumber } from '@/lib/incentives/policy';
import { type OrderReadModel, type GetOrdersRouteDeps } from '@/lib/orders/create-order.types';
import { ORDERS_DEFAULT_PAGE, ORDERS_DEFAULT_LIMIT, ORDERS_MAX_LIMIT } from '@/lib/orders/create-order.constants';
import { parsePositiveInt } from '@/lib/orders/create-order.helpers';
import { getOrdersDeps } from '@/lib/orders/create-order.deps';

export function serializeOrder(order: OrderReadModel) {
  return {
    ...order,
    pickupDate: order.pickupDate ? order.pickupDate.toISOString() : null,
    subtotal: asNumber(order.subtotal),
    deliveryFee: asNumber(order.deliveryFee),
    discount: asNumber(order.discount),
    total: asNumber(order.total),
    orderItems: order.orderItems.map((item) => ({
      ...item,
      price: asNumber(item.price),
      subtotal: asNumber(item.subtotal),
      product: item.product
        ? {
            ...item.product,
            price: asNumber(item.product.price),
          }
        : null,
    })),
    payment: order.payment
      ? {
          ...order.payment,
          amount: asNumber(order.payment.amount),
        }
      : null,
  };
}

export async function handleGetOrdersRequest(
  request: NextRequest,
  deps: GetOrdersRouteDeps = getOrdersDeps,
) {
  try {
    const user = await deps.getCurrentUser(request);

    if (!user) {
      return {
        status: 401,
        body: { success: false, error: 'Unauthorized' },
      };
    }

    // Clients that send no paging params get the newest page.
    const searchParams = request.nextUrl?.searchParams;
    const page = parsePositiveInt(
      searchParams?.get('page') ?? null,
      ORDERS_DEFAULT_PAGE,
    );
    const limit = parsePositiveInt(
      searchParams?.get('limit') ?? null,
      ORDERS_DEFAULT_LIMIT,
      ORDERS_MAX_LIMIT,
    );
    const [orders, total] = await Promise.all([
      deps.findOrdersByUserId(user.id, { skip: (page - 1) * limit, take: limit }),
      deps.countOrdersByUserId(user.id),
    ]);

    return {
      status: 200,
      body: {
        success: true,
        data: {
          orders: orders.map(serializeOrder),
          pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        },
      },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Không tải được danh sách đơn hàng';
    const status = mapAuthErrorToStatus(message);
    if (status !== 500) {
      return {
        status,
        body: { success: false, error: message },
      };
    }
    console.error('Get orders error:', error);
    return {
      status: 500,
      body: { success: false, error: 'Không tải được danh sách đơn hàng' },
    };
  }
}

