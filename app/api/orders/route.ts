import { NextRequest, NextResponse } from 'next/server';
import { enforceIpRateLimit, RATE_LIMITS } from '@/lib/rate-limit';
import { handleCreateOrderRequest } from '@/lib/orders/create-order.handler';
import { handleGetOrdersRequest, serializeOrder } from '@/lib/orders/get-orders.handler';
import { createOrderDeps, getOrdersDeps } from '@/lib/orders/create-order.deps';
import type { OrderReadModel } from '@/lib/orders/create-order.types';

export { handleCreateOrderRequest, handleGetOrdersRequest, serializeOrder };
export type { OrderReadModel };

// GET: Get user's orders
export async function GET(request: NextRequest) {
  const result = await handleGetOrdersRequest(request, getOrdersDeps);
  return NextResponse.json(result.body, { status: result.status });
}

// POST: Create a new order
export async function POST(request: NextRequest) {
  const rateLimit = enforceIpRateLimit(
    request,
    'orders',
    RATE_LIMITS.ORDERS_PER_IP,
  );
  if (!rateLimit.ok) {
    return NextResponse.json(
      {
        success: false,
        error: 'Bạn đang thao tác quá nhanh. Vui lòng thử lại sau.',
      },
      {
        status: 429,
        headers: { 'Retry-After': String(rateLimit.retryAfterSec) },
      },
    );
  }

  try {
    const body = await request.json();
    const result = await handleCreateOrderRequest(
      body,
      createOrderDeps,
      request,
      request.headers.get('idempotency-key'),
    );
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { success: false, error: 'Không tạo được đơn hàng' },
      { status: 500 },
    );
  }
}



