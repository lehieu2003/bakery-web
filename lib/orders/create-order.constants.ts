import type { PaymentMethod } from '@/types/api.types';

export const VALID_PAYMENT_METHODS: PaymentMethod[] = [
  'COD',
  'BANK_TRANSFER',
  'MOMO',
  'VNPAY',
];
export const VN_PHONE_REGEX = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
/** Client-generated per checkout attempt, e.g. a UUID. */
export const IDEMPOTENCY_KEY_REGEX = /^[A-Za-z0-9_-]{8,128}$/;

// Same paging contract as /api/admin/orders.
export const ORDERS_DEFAULT_PAGE = 1;
export const ORDERS_DEFAULT_LIMIT = 20;
export const ORDERS_MAX_LIMIT = 50;
