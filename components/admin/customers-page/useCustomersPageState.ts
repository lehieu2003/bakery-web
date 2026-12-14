'use client';

import { useState } from 'react';
import { useCustomers } from '@/hooks/admin/use-customers';
import type { LevelFilter, CustomerData } from './types';

export function useCustomersPageState() {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerData | null>(
    null,
  );
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useCustomers({
    page,
    limit: 20,
    search: search || undefined,
    level: levelFilter !== 'ALL' ? levelFilter : undefined,
  });

  return {
    search,
    setSearch,
    levelFilter,
    setLevelFilter,
    selectedCustomer,
    setSelectedCustomer,
    page,
    setPage,
    data,
    isLoading,
    error,
  };
}

export type CustomersPageState = ReturnType<typeof useCustomersPageState>;
