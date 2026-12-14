'use client';

import type { Dispatch, SetStateAction } from 'react';
import { X, Upload, Star } from 'lucide-react';
import type { ImageItem } from './types';

export default function ProductMediaSection({
  images,
  setImages,
}: {
  images: ImageItem[];
  setImages: Dispatch<SetStateAction<ImageItem[]>>;
}) {
  return (
          <div className='bg-card rounded-xl border border-border p-5 shadow-sm space-y-4'>
            <div className='flex items-center justify-between pb-2 border-b border-border'>
              <h2 className='font-serif text-sm font-semibold text-foreground'>
                Media
              </h2>
              <span className='text-xs text-muted-foreground'>
                {images.length} / 10 ảnh
              </span>
            </div>

            {/* Image grid */}
            <div className='grid grid-cols-3 sm:grid-cols-4 gap-2'>
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                    img.isPrimary ? 'border-primary' : 'border-border'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={`Product image ${idx + 1}`}
                    className='w-full h-full object-cover'
                  />
                  {/* Primary badge */}
                  {img.isPrimary && (
                    <div className='absolute top-1 left-1 bg-primary text-primary-foreground rounded px-1 py-0.5 flex items-center gap-0.5'>
                      <Star size={8} className='fill-primary-foreground' />
                      <span className='text-[9px] font-medium leading-none'>Chính</span>
                    </div>
                  )}
                  {/* Actions overlay */}
                  <div className='absolute inset-0 bg-black/0 hover:bg-black/40 transition-colors flex items-center justify-center gap-1 opacity-0 hover:opacity-100'>
                    {!img.isPrimary && (
                      <button
                        type='button'
                        title='Đặt làm ảnh chính'
                        onClick={() =>
                          setImages(
                            images.map((im, i) => ({
                              ...im,
                              isPrimary: i === idx,
                            })),
                          )
                        }
                        className='p-1 bg-white rounded text-foreground hover:bg-primary hover:text-primary-foreground transition-colors'
                      >
                        <Star size={12} />
                      </button>
                    )}
                    <button
                      type='button'
                      title='Xóa ảnh'
                      onClick={() =>
                        setImages((prev) => {
                          const next = prev.filter((_, i) => i !== idx);
                          // If removed was primary, make first primary
                          if (img.isPrimary && next.length > 0) {
                            next[0] = { ...next[0], isPrimary: true };
                          }
                          return next;
                        })
                      }
                      className='p-1 bg-white rounded text-destructive hover:bg-destructive hover:text-white transition-colors'
                    >
                      <X size={12} />
                    </button>
                  </div>
                </div>
              ))}

              {/* Add image button */}
              {images.length < 10 && (
                <label className='aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-colors flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-muted/30 hover:bg-muted/60'>
                  <input
                    type='file'
                    accept='image/*'
                    multiple
                    className='hidden'
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      const newItems = files
                        .slice(0, 10 - images.length)
                        .map((file, i) => ({
                          url: URL.createObjectURL(file),
                          file,
                          isPrimary: images.length === 0 && i === 0,
                        }));
                      setImages((prev) => [...prev, ...newItems]);
                      e.target.value = '';
                    }}
                  />
                  <Upload size={16} className='text-muted-foreground' />
                  <span className='text-xs text-muted-foreground text-center leading-tight'>
                    Thêm ảnh
                  </span>
                </label>
              )}
            </div>

            <p className='text-xs text-muted-foreground'>
              Ảnh đầu tiên hoặc ảnh được đánh dấu sẽ là ảnh chính. Tối đa 10 ảnh, mỗi ảnh tối đa 10MB.
            </p>
          </div>
  );
}
