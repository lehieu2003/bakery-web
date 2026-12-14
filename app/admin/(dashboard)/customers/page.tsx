'use client';

import { Loader2 } from 'lucide-react';

import { useCustomersPageState } from '@/components/admin/customers-page/useCustomersPageState';
import { deriveCustomersPage } from '@/components/admin/customers-page/deriveCustomersPage';
import CustomersHeader from '@/components/admin/customers-page/CustomersHeader';
import CustomersFilters from '@/components/admin/customers-page/CustomersFilters';
import CustomersTable from '@/components/admin/customers-page/CustomersTable';
import CustomersPagination from '@/components/admin/customers-page/CustomersPagination';
import CustomerDetailSlideOver from '@/components/admin/customers-page/CustomerDetailSlideOver';

export default function CustomersPage() {
  const ctx = useCustomersPageState();
  const {
    data,
    isLoading,
    error,
  } = ctx;


  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-100'>
        <Loader2 className='w-8 h-8 animate-spin text-primary' />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className='flex items-center justify-center min-h-100'>
        <p className='text-destructive'>Failed to load customers</p>
      </div>
    );
  }

  const derived = deriveCustomersPage(ctx);

  return (
    <>
      <CustomersHeader derived={derived} />

      <CustomersFilters ctx={ctx} />

      <CustomersTable ctx={ctx} derived={derived} />

      <CustomersPagination ctx={ctx} derived={derived} />

      <CustomerDetailSlideOver ctx={ctx} />
    </>
  );
}
