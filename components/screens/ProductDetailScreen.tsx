'use client';

import Link from 'next/link';
import RelatedProducts from '@/components/screens/RelatedProducts';
import BestSellersSection from '@/components/screens/BestSellersSection';
import type { ProductDetailScreenProps } from './product-detail/types';

import { useProductDetailState } from './product-detail/useProductDetailState';
import { deriveProductDetail } from './product-detail/deriveProductDetail';
import ProductBreadcrumb from './product-detail/ProductBreadcrumb';
import ProductGallery from './product-detail/ProductGallery';
import ProductInfoPanel from './product-detail/ProductInfoPanel';

export default function ProductDetailScreen({
  productId,
}: ProductDetailScreenProps) {
  const ctx = useProductDetailState({ productId });
  const {
    selectedProduct,
    isLoading,
    error,
  } = ctx;


  if (isLoading) {
    return (
      <div className='bg-background'>
        <div className='border-b border-border/60 bg-card'>
          <div className='max-w-7xl mx-auto px-6 lg:px-8 py-4'>
            <div className='h-5 w-32 bg-secondary rounded animate-pulse' />
          </div>
        </div>
        <div className='max-w-7xl mx-auto px-6 lg:px-8 py-10'>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16'>
            <div className='space-y-4'>
              <div className='aspect-square bg-secondary rounded-2xl animate-pulse' />
              <div className='flex gap-3'>
                <div className='w-20 h-20 bg-secondary rounded-xl animate-pulse' />
                <div className='w-20 h-20 bg-secondary rounded-xl animate-pulse' />
              </div>
            </div>
            <div className='space-y-4'>
              <div className='h-9 bg-secondary rounded w-3/4 animate-pulse' />
              <div className='h-7 bg-secondary rounded w-1/3 animate-pulse' />
              <div className='h-4 bg-secondary rounded w-full animate-pulse' />
              <div className='h-4 bg-secondary rounded w-2/3 animate-pulse' />
              <div className='h-px bg-border my-6' />
              <div className='h-12 bg-secondary rounded-full animate-pulse' />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !selectedProduct) {
    return (
      <div className='bg-background min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <p className='text-destructive mb-4'>Không tìm thấy sản phẩm</p>
          <Link
            href='/'
            className='text-primary hover:underline text-sm font-medium'
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }


  const derived = deriveProductDetail(ctx, selectedProduct);

  return (
    <div className='bg-background'>
      <ProductBreadcrumb derived={derived} />

      <div className='max-w-7xl mx-auto px-6 lg:px-8 py-10'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16'>
          <ProductGallery ctx={ctx} selectedProduct={selectedProduct} />

          <ProductInfoPanel ctx={ctx} derived={derived} selectedProduct={selectedProduct} />
        </div>
      </div>

      {/* Related Products */}
      <RelatedProducts productId={productId} />
      <BestSellersSection surface='product-detail' />
    </div>
  );
}
