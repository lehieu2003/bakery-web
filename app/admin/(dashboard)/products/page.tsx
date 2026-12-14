'use client';

import { Loader2 } from 'lucide-react';

import { useProductsPageState } from '@/components/admin/products-page/useProductsPageState';
import ProductsPageHeader from '@/components/admin/products-page/ProductsPageHeader';
import ProductsFilters from '@/components/admin/products-page/ProductsFilters';
import ProductsBulkActions from '@/components/admin/products-page/ProductsBulkActions';
import ProductsTable from '@/components/admin/products-page/ProductsTable';
import ProductsPagination from '@/components/admin/products-page/ProductsPagination';
import ProductDeleteDialog from '@/components/admin/products-page/ProductDeleteDialog';
import ProductBulkDeleteDialog from '@/components/admin/products-page/ProductBulkDeleteDialog';

export default function ProductsPage() {
  const ctx = useProductsPageState();
  const {
    productsLoading,
    productsError,
  } = ctx;


  if (productsLoading) {
    return (
      <div className='flex items-center justify-center min-h-100'>
        <Loader2 className='w-8 h-8 animate-spin text-primary' />
      </div>
    );
  }

  if (productsError) {
    return (
      <div className='flex items-center justify-center min-h-100'>
        <p className='text-destructive'>Failed to load products</p>
      </div>
    );
  }

  return (
    <>
      <ProductsPageHeader ctx={ctx} />

      <ProductsFilters ctx={ctx} />

      <ProductsBulkActions ctx={ctx} />

      <ProductsTable ctx={ctx} />

      <ProductsPagination ctx={ctx} />

      <ProductDeleteDialog ctx={ctx} />

      <ProductBulkDeleteDialog ctx={ctx} />
    </>
  );
}
