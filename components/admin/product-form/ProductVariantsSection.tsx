'use client';

import type { Dispatch, SetStateAction } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { X, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ProductFormValues } from './schema';
import type { VariantRow } from './types';

export default function ProductVariantsSection({
  form,
  variants,
  setVariants,
}: {
  form: UseFormReturn<ProductFormValues>;
  variants: VariantRow[];
  setVariants: Dispatch<SetStateAction<VariantRow[]>>;
}) {
  return (
          <div className='bg-card rounded-xl border border-border p-5 shadow-sm space-y-4'>
            <div className='flex items-center justify-between pb-2 border-b border-border'>
              <h2 className='font-serif text-sm font-semibold text-foreground'>
                Variants
              </h2>
              <Button
                type='button'
                variant='outline'
                size='sm'
                className='text-xs h-7 gap-1'
                onClick={() =>
                  setVariants([
                    ...variants,
                    {
                      name: '',
                      sku: '',
                      price: form.getValues('price') || 0,
                      stock: 0,
                    },
                  ])
                }
              >
                <Plus size={11} />
                Add Variant
              </Button>
            </div>

            {variants.length === 0 ? (
              <p className='text-xs text-muted-foreground py-2'>
                No variants yet. Add variants for different sizes, flavors, etc.
              </p>
            ) : (
              <div className='space-y-3'>
                {variants.map((v, idx) => (
                  <div
                    key={v.id || idx}
                    className='grid grid-cols-[1fr_0.7fr_0.7fr_0.5fr_auto] gap-2 items-end'
                  >
                    <div>
                      {idx === 0 && (
                        <Label className='text-xs font-medium text-muted-foreground'>
                          Name
                        </Label>
                      )}
                      <Input
                        className='h-8 text-xs'
                        placeholder='e.g. 15cm Vanilla'
                        value={v.name}
                        onChange={(e) => {
                          const updated = [...variants];
                          updated[idx] = { ...v, name: e.target.value };
                          setVariants(updated);
                        }}
                      />
                    </div>
                    <div>
                      {idx === 0 && (
                        <Label className='text-xs font-medium text-muted-foreground'>
                          SKU
                        </Label>
                      )}
                      <Input
                        className='h-8 text-xs font-mono'
                        placeholder='SKU'
                        value={v.sku}
                        onChange={(e) => {
                          const updated = [...variants];
                          updated[idx] = { ...v, sku: e.target.value };
                          setVariants(updated);
                        }}
                      />
                    </div>
                    <div>
                      {idx === 0 && (
                        <Label className='text-xs font-medium text-muted-foreground'>
                          Price
                        </Label>
                      )}
                      <Input
                        type='number'
                        className='h-8 text-xs'
                        placeholder='0'
                        value={v.price}
                        onChange={(e) => {
                          const updated = [...variants];
                          updated[idx] = {
                            ...v,
                            price: Number(e.target.value),
                          };
                          setVariants(updated);
                        }}
                      />
                    </div>
                    <div>
                      {idx === 0 && (
                        <Label className='text-xs font-medium text-muted-foreground'>
                          Stock
                        </Label>
                      )}
                      <Input
                        type='number'
                        className='h-8 text-xs'
                        placeholder='0'
                        value={v.stock}
                        onChange={(e) => {
                          const updated = [...variants];
                          updated[idx] = {
                            ...v,
                            stock: Number(e.target.value),
                          };
                          setVariants(updated);
                        }}
                      />
                    </div>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      className='h-8 w-8 p-0 text-muted-foreground hover:text-destructive'
                      onClick={() =>
                        setVariants(variants.filter((_, i) => i !== idx))
                      }
                    >
                      <X size={14} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
  );
}
