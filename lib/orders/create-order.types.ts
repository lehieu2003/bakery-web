import { NextRequest } from 'next/server';
import { createMoMoPayment } from '@/lib/payment/momo';
import { createVNPayPayment } from '@/lib/payment/vnpay';
import { type MembershipRulesConfig } from '@/lib/membership/rules';
import { type DeliverySettings } from '@/lib/delivery-settings';
import { type IncentiveReadModel } from '@/lib/incentives/policy';
import { type StockDecrement } from '@/lib/orders/stock';
import type { PaymentMethod } from '@/types/api.types';

export type CreateOrderPayload = {
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerAddress?: string;
  paymentMethod?: PaymentMethod;
  deliveryMethod?: 'pickup' | 'delivery';
  incentiveCode?: string;
  incentiveCodes?: string[];
  pickupDate?: string;
  addressId?: string;
  items?: Array<{
    productId?: string;
    name?: string;
    price?: number;
    quantity?: number;
    variantId?: string;
    message?: string;
  }>;
};

export type AppliedIncentive = {
  couponId: string;
  code: string;
  type: 'PERCENTAGE' | 'FIXED';
  usageLimit: number | null;
  perUserLimit: number | null;
  discount: number;
};

export type CreateOrderRouteDeps = {
  getCurrentUser: (request?: NextRequest) => Promise<{
    id: string;
    email?: string | null;
    memberLevel?: string | null;
  } | null>;
  findProducts: (
    productIds: string[],
  ) => Promise<
    Array<{
      id: string;
      name: string;
      price: number;
      stock: number;
      /** False means stock is never checked; absent means tracked. */
      trackStock?: boolean;
      categoryIds: string[];
    }>
  >;
  findVariants: (
    variantIds: string[],
  ) => Promise<
    Array<{
      id: string;
      productId: string;
      name: string;
      price: number;
      stock: number;
    }>
  >;
  findUserAddress: (
    userId: string,
    addressId: string,
  ) => Promise<{
    street: string;
    ward: string;
    district: string;
    province: string;
  } | null>;
  findIncentiveByCode: (
    code: string,
    user: { id: string | null; memberLevel?: string | null } | null,
  ) => Promise<IncentiveReadModel | null>;
  countUserCommittedIncentiveUsage: (
    couponId: string,
    userId: string,
  ) => Promise<number>;
  now: () => Date;
  createOrderWithItems: (args: {
    orderNumber: string;
    userId: string | null;
    customerName: string;
    customerPhone: string;
    customerEmail: string | null;
    customerAddress: string | null;
    pickupDate: Date | null;
    subtotal: number;
    deliveryFee: number;
    discount: number;
    total: number;
    appliedIncentives?: AppliedIncentive[];
    appliedIncentive?: AppliedIncentive | null;
    paymentMethod: PaymentMethod;
    idempotencyKey: string | null;
    orderItems: Array<{
      productId: string;
      variantId: string | null;
      name: string;
      price: number;
      quantity: number;
      subtotal: number;
      message: string | null;
    }>;
    stockDecrements: StockDecrement[];
  }) => Promise<{
    id: string;
    orderNumber: string;
    orderItems: Array<{
      productId: string;
      name: string;
      price: number;
      quantity: number;
      subtotal: number;
    }>;
  }>;
  createPaymentRecord: (args: {
    orderId: string;
    provider: 'MOMO' | 'VNPAY';
    amount: number;
  }) => Promise<void>;
  handlePaymentInitFailure: (args: {
    orderId: string;
    provider: 'MOMO' | 'VNPAY';
    reason: string;
  }) => Promise<void>;
  createMoMoPayment: typeof createMoMoPayment;
  createVNPayPayment: typeof createVNPayPayment;
  dispatchNotificationEvent?: (event: {
    eventType: 'ORDER_STATUS_CHANGED';
    entityId: string;
    correlationKey: string;
    targetUserId?: string | null;
    targetEmail?: string | null;
    payload?: Record<string, unknown>;
  }) => Promise<unknown>;
  getAppUrl: () => string;
  getMembershipConfig: () => Promise<MembershipRulesConfig>;
  getDeliverySettings: () => Promise<DeliverySettings>;
  findOrderByIdempotencyKey: (
    key: string,
  ) => Promise<IdempotentOrderSnapshot | null>;
  savePaymentUrl: (args: { orderId: string; payUrl: string }) => Promise<void>;
};

export type IdempotentOrderSnapshot = {
  id: string;
  orderNumber: string;
  userId: string | null;
  status: string;
  paymentMethod: PaymentMethod | null;
  total: number;
  orderItems: Array<{
    productId: string;
    name: string;
    price: number;
    quantity: number;
    subtotal: number;
  }>;
  payment: { status: string; payUrl: string | null } | null;
};

export type OrderReadModel = {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  customerAddress: string | null;
  pickupDate: Date | null;
  status: string;
  subtotal: unknown;
  deliveryFee: unknown;
  discount: unknown;
  total: unknown;
  paymentMethod: PaymentMethod | null;
  createdAt: Date;
  updatedAt: Date;
  orderItems: Array<{
    id: string;
    orderId: string;
    productId: string;
    variantId: string | null;
    name: string;
    message: string | null;
    quantity: number;
    price: unknown;
    subtotal: unknown;
    product: {
      id: string;
      name: string;
      price: unknown;
      images: Array<{ url: string }>;
    } | null;
  }>;
  payment: {
    id: string;
    orderId: string;
    provider: string;
    transactionId: string | null;
    amount: unknown;
    status: string;
    createdAt: Date;
  } | null;
};

export type GetOrdersRouteDeps = {
  getCurrentUser: (request: NextRequest) => Promise<{ id: string } | null>;
  findOrdersByUserId: (
    userId: string,
    page: { skip: number; take: number },
  ) => Promise<OrderReadModel[]>;
  countOrdersByUserId: (userId: string) => Promise<number>;
};

