import type { Customer } from '@/types/api.types';
import type { CustomersPageState } from './useCustomersPageState';
import type { CustomerData } from './types';

export function deriveCustomersPage(ctx: CustomersPageState) {
  const {
    data,
  } = ctx;
  // Handle both array and object response formats
  const rawCustomers = data?.customers || [];
  const pagination = data?.pagination;

  // Map API response to CustomerData interface
  const customers: CustomerData[] = rawCustomers.map((c: Customer) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    level: c.memberLevel || c.level || 'SILVER',
    points: c.points || 0,
    totalOrders: c.totalOrders || 0,
    totalSpent: c.totalSpent || 0,
    createdAt: c.createdAt,
  }));

  return {
    rawCustomers,
    pagination,
    customers,
  };
}

export type CustomersPageDerived = ReturnType<typeof deriveCustomersPage>;
