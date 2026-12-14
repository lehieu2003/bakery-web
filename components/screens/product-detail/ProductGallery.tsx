'use client';

import Image from 'next/image';
import { Pause, Play, ZoomIn, X } from 'lucide-react';
import { getProductImages } from '@/lib/utils';
import type { ProductDetailState } from './useProductDetailState';
import { PLACEHOLDER_BLUR } from './constants';

export default function ProductGallery({
  ctx,
  selectedProduct,
}: {
  ctx: ProductDetailState;
  selectedProduct: NonNullable<ProductDetailState['selectedProduct']>;
}) {
  const {
    activeImageIndex,
    emblaRef,
    autoPlayOn,
    toggleAutoPlay,
    scrollTo,
    zoomOpen,
    setZoomOpen,
  } = ctx;
  return (
    <>
          {/* Left: Image Gallery */}
          <div className='space-y-3'>
            {/* Embla main carousel */}
            <div className='relative rounded-2xl bg-secondary aspect-square overflow-hidden'>
              <div className='overflow-hidden h-full w-full' ref={emblaRef}>
                <div className='flex h-full'>
                  {getProductImages(selectedProduct).map((src, i) => (
                    <div
                      key={i}
                      className='relative flex-shrink-0 w-full h-full'
                    >
                      <Image
                        src={src}
                        alt={`${selectedProduct.name} - view ${i + 1}`}
                        fill
                        className='object-cover'
                        priority={i === 0}
                        loading={i === 0 ? 'eager' : 'lazy'}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Zoom trigger button */}
              <button
                type='button'
                onClick={() => setZoomOpen(true)}
                aria-label='Zoom image'
                className='absolute bottom-3 right-3 z-10 flex items-center justify-center w-9 h-9 rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-black/70 transition-colors focus-visible:outline-none focus:ring-2 focus:ring-white/60'
              >
                <ZoomIn size={17} />
              </button>
            </div>

            {/* Fullscreen lightbox */}
            {zoomOpen && (
              <div
                className='fixed inset-0 z-50 flex items-center justify-center bg-black/85 animate-[fadeIn_0.2s_ease]'
                onClick={() => setZoomOpen(false)}
                role='dialog'
                aria-modal='true'
                aria-label='Image zoom view'
              >
                {/* Close button */}
                <button
                  type='button'
                  onClick={() => setZoomOpen(false)}
                  aria-label='Close zoom view'
                  className='absolute top-4 right-4 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors focus-visible:outline-none focus:ring-2 focus:ring-white/60'
                >
                  <X size={20} />
                </button>

                {/* Image container — stop propagation so clicking image doesn't close */}
                <div
                  className='relative w-full h-full max-w-4xl max-h-[90vh] mx-6'
                  onClick={(e) => e.stopPropagation()}
                >
                  <Image
                    src={getProductImages(selectedProduct)[activeImageIndex]}
                    alt={`${selectedProduct.name} - zoomed`}
                    fill
                    className='object-contain'
                    sizes='(max-width: 768px) 100vw, 896px'
                    priority
                  />
                </div>
              </div>
            )}

            {/* Counter + dots */}
            {getProductImages(selectedProduct).length > 1 && (
              <div className='flex items-center justify-between px-1'>
                {/* Dot indicators — 24×24 hit targets (WCAG 2.2), dot visual inside */}
                <div className='flex gap-0'>
                  {getProductImages(selectedProduct).map((_, i) => (
                    <button
                      key={i}
                      type='button'
                      onClick={() => scrollTo(i)}
                      className='flex h-6 w-6 items-center justify-center rounded-full'
                      aria-label={`Ảnh ${i + 1}`}
                    >
                      <span
                        className={`rounded-full transition-all ${
                          i === activeImageIndex
                            ? 'h-2 w-5 bg-primary'
                            : 'h-2 w-2 bg-border hover:bg-primary/40'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <div className='flex items-center gap-2'>
                  <span className='text-xs text-muted-foreground'>
                    {activeImageIndex + 1} /{' '}
                    {getProductImages(selectedProduct).length}
                  </span>
                  <button
                    type='button'
                    onClick={toggleAutoPlay}
                    aria-label={
                      autoPlayOn
                        ? 'Tạm dừng tự động chuyển ảnh'
                        : 'Tiếp tục tự động chuyển ảnh'
                    }
                    className='flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground'
                  >
                    {autoPlayOn ? <Pause size={14} /> : <Play size={14} />}
                  </button>
                </div>
              </div>
            )}

            {/* Thumbnail strip */}
            {getProductImages(selectedProduct).length > 1 && (
              <div className='flex gap-2 overflow-x-auto pb-1'>
                {getProductImages(selectedProduct).map((src, i) => (
                  <button
                    key={i}
                    type='button'
                    onClick={() => scrollTo(i)}
                    className={`relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-secondary border-2 transition-colors ${
                      i === activeImageIndex
                        ? 'border-primary'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <Image
                      src={src}
                      alt={`View ${i + 1}`}
                      fill
                      loading='lazy'
                      sizes='80px'
                      placeholder='blur'
                      blurDataURL={PLACEHOLDER_BLUR}
                      className='object-cover'
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
    </>
  );
}
