'use client';

import { Heart, ShoppingBag, Star } from 'lucide-react';
import Link from 'next/link';
import { ProductVariant } from '@/types/api.types';
import ProductReviewsSection from '@/components/web/product-reviews';
import type { ProductDetailState } from './useProductDetailState';
import type { ProductDetailDerived } from './deriveProductDetail';

export default function ProductInfoPanel({
  ctx,
  derived,
  selectedProduct,
}: {
  ctx: ProductDetailState;
  derived: ProductDetailDerived;
  selectedProduct: NonNullable<ProductDetailState['selectedProduct']>;
}) {
  const {
    user,
    isFavorite,
    isToggling,
    memberDiscountPercent,
    memberTierLabel,
    selectedVariant,
    setSelectedVariant,
    message,
    setMessage,
    pickupDate,
    setPickupDate,
    minPickupDate,
    quantity,
    setQuantity,
    added,
    variants,
  } = ctx;
  const {
    isCake,
    specRows,
    handleAddToCart,
    handleToggleFavorite,
  } = derived;
  return (
    <>
          {/* Right: Details + Options */}
          <div className='flex flex-col'>
            <h1 className='font-serif text-3xl lg:text-4xl font-semibold text-foreground text-balance mb-3'>
              {selectedProduct.name}
            </h1>

            <div className='flex items-center gap-4 mb-4'>
              <span className='font-sans text-2xl font-bold text-accent'>
                {Number(
                  selectedVariant?.price ?? selectedProduct.price
                ).toLocaleString('vi-VN')}
                đ
              </span>
              {(selectedProduct.reviewCount ?? 0) > 0 && (
                <div className='flex items-center gap-1'>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      size={14}
                      className={
                        i <= Math.round(selectedProduct.ratingAverage ?? 0)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-border'
                      }
                    />
                  ))}
                  <span className='text-xs text-muted-foreground ml-1'>
                    ({selectedProduct.reviewCount} đánh giá)
                  </span>
                </div>
              )}
            </div>

            {user && memberTierLabel && memberDiscountPercent > 0 && (
              <div className='mb-5 px-4 py-3 rounded-xl bg-primary/8 border border-primary/20'>
                <p className='text-xs text-primary font-medium'>
                  Ưu đãi hạng {memberTierLabel}: giảm {memberDiscountPercent}%
                  khi thanh toán.
                </p>
              </div>
            )}

            <p className='text-sm text-muted-foreground leading-relaxed mb-6'>
              {selectedProduct.description ||
                'Bánh thủ công được làm mới mỗi ngày với nguyên liệu tuyển chọn.'}
            </p>

            <ProductReviewsSection
              productId={selectedProduct.id}
              reviewCount={selectedProduct.reviewCount ?? 0}
              ratingAverage={selectedProduct.ratingAverage ?? null}
            />

            <div className='h-px bg-border mb-6' />

            {/* Cake customisation */}
            {isCake && (
              <div className='space-y-5 mb-6'>
                {variants.length > 0 && (
                  <div>
                    <p className='text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3'>
                      Kích cỡ
                    </p>
                    <div className='flex gap-2 flex-wrap'>
                      {variants.map((v: ProductVariant) => (
                        <button
                          key={v.id}
                          onClick={() => setSelectedVariant(v)}
                          className={`px-5 py-2 rounded-full text-sm font-medium border transition-colors ${
                            selectedVariant?.id === v.id
                              ? 'bg-primary text-white border-primary'
                              : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground'
                          }`}
                        >
                          {v.name}
                          {v.price !== selectedProduct.price && (
                            <span className='ml-1.5 text-xs opacity-75'>
                              ({Number(v.price).toLocaleString('vi-VN')}đ)
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className='text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3 block'>
                    Viết chữ lên bánh
                  </label>
                  <input
                    type='text'
                    placeholder='VD: Chúc mừng sinh nhật Lan!'
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={40}
                    className='w-full text-sm bg-card rounded-xl px-4 py-3 border border-border focus-visible:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground transition-colors'
                  />
                  <p className='text-xs text-muted-foreground mt-1.5 text-right'>
                    {message.length}/40
                  </p>
                </div>

                <div>
                  <label className='text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3 block'>
                    Ngày nhận bánh
                  </label>
                  <input
                    type='date'
                    value={pickupDate}
                    min={minPickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className='w-full text-sm bg-card rounded-xl px-4 py-3 border border-border focus-visible:outline-none focus:border-primary text-foreground transition-colors'
                  />
                  <p className='text-xs text-muted-foreground mt-1.5'>
                    Bánh làm theo đơn nên vui lòng đặt trước ít nhất 1 ngày.
                  </p>
                  <div className='mt-3 bg-secondary/60 rounded-xl px-4 py-3 space-y-1.5'>
                    <p className='text-xs text-foreground'>
                      <span className='font-semibold'>Bảo quản:</span> tủ lạnh
                      0–4°C, ngon nhất trong 2–3 ngày; để ngoài 15–20 phút trước
                      khi thưởng thức.
                    </p>
                    <p className='text-xs text-foreground'>
                      <span className='font-semibold'>Nhận bánh:</span> tại cửa
                      hàng hoặc giao hàng tại Quảng Ngãi (phí giao hiển thị ở
                      bước thanh toán).
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Ingredient pack sizes */}
            {!isCake && variants.length > 0 && (
              <div className='mb-6'>
                <p className='text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3'>
                  Quy cách
                </p>
                <div className='flex gap-2 flex-wrap'>
                  {variants.map((v: ProductVariant) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-5 py-2 rounded-full text-sm font-medium border transition-colors ${
                        selectedVariant?.id === v.id
                          ? 'bg-primary text-white border-primary'
                          : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground'
                      }`}
                    >
                      {v.name}
                      {v.price !== selectedProduct.price && (
                        <span className='ml-1.5 text-xs opacity-75'>
                          ({Number(v.price).toLocaleString('vi-VN')}đ)
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Specs for drinks and ingredients: only the attributes entered
                for this product, never placeholder values; nothing entered
                means no table. Cakes keep their own notes above: their
                attributes are option lists for filtering (e.g. every filling
                on offer), which would read as the cake's contents. */}
            {!isCake && specRows.length > 0 && (
              <dl className='bg-card rounded-2xl border border-border/50 p-5 space-y-3 mb-6'>
                {specRows.map(({ label, value }) => (
                  <div
                    key={label}
                    className='flex items-start justify-between gap-4 py-1.5 border-b border-border/50 last:border-0'
                  >
                    <dt className='text-sm text-muted-foreground'>{label}</dt>
                    <dd className='text-sm font-medium text-foreground text-right'>
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {(selectedProduct.stock ?? 0) <= 10 && (selectedProduct.stock ?? 0) > 0 && (
              <p className='text-xs font-medium text-primary mb-2'>
                Chỉ còn {selectedProduct.stock} chiếc hôm nay — đặt sớm để giữ
                bánh!
              </p>
            )}

            <div className='flex items-center gap-3'>
              {/* Quantity stepper */}
              <div className='flex items-center gap-1 border border-border rounded-full px-2 py-1.5 bg-card'>
                <button
                  type='button'
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className='p-1.5 text-muted-foreground hover:text-foreground transition-colors'
                  aria-label='Giảm số lượng'
                >
                  −
                </button>
                <span className='text-sm font-semibold text-foreground w-6 text-center'>
                  {quantity}
                </span>
                <button
                  type='button'
                  onClick={() => setQuantity((q) => q + 1)}
                  className='p-1.5 text-muted-foreground hover:text-foreground transition-colors'
                  aria-label='Tăng số lượng'
                >
                  +
                </button>
              </div>

              {/* Add to cart */}
              <button
                onClick={handleAddToCart}
                disabled={(selectedProduct.stock ?? 0) <= 0}
                className={`flex-1 py-4 rounded-full font-medium text-sm shadow-md flex items-center justify-center gap-2.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                  added
                    ? 'bg-accent text-white'
                    : 'bg-primary text-white hover:bg-primary/90'
                }`}
              >
                <ShoppingBag size={17} />
                {(selectedProduct.stock ?? 0) <= 0
                  ? 'Hết hàng'
                  : added
                    ? 'Đã thêm vào giỏ hàng!'
                    : `Thêm ${quantity > 1 ? `${quantity} món` : 'vào giỏ'}`}
              </button>

              <button
                type='button'
                onClick={handleToggleFavorite}
                disabled={isToggling}
                aria-label={
                  isFavorite
                    ? 'Xóa khỏi danh sách yêu thích'
                    : 'Thêm vào danh sách yêu thích'
                }
                className='h-12 w-12 rounded-full border border-border bg-card text-foreground flex items-center justify-center transition-colors hover:border-primary/40 disabled:opacity-60'
              >
                <Heart
                  size={18}
                  className={
                    isFavorite ? 'fill-red-500 text-red-500' : 'text-foreground'
                  }
                />
              </button>
            </div>

            {!user && (
              <p className='text-xs text-muted-foreground text-center mt-3'>
                <Link
                  href='/profile'
                  className='text-primary underline underline-offset-2'
                >
                  Đăng nhập
                </Link>{' '}
                để nhận ưu đãi hạng thành viên.
              </p>
            )}
          </div>
    </>
  );
}
