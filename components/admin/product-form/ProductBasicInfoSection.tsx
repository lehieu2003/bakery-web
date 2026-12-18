'use client';

import type { Dispatch, SetStateAction } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ProductType } from '@/lib/admin-data';
import { cn } from '@/lib/utils';
import { slugify } from '@/lib/slug';
import type { Category } from '@/types/api.types';
import type { ProductFormValues } from './schema';

export default function ProductBasicInfoSection({
  form,
  isEdit,
  productType,
  setProductType,
  setSlugEdited,
  categories,
  categoriesLoading,
}: {
  form: UseFormReturn<ProductFormValues>;
  isEdit: boolean;
  productType: ProductType;
  setProductType: Dispatch<SetStateAction<ProductType>>;
  setSlugEdited: Dispatch<SetStateAction<boolean>>;
  categories: Category[];
  categoriesLoading: boolean;
}) {
  return (
          <div className='bg-card rounded-xl border border-border p-5 shadow-sm space-y-4'>
            <h2 className='font-serif text-sm font-semibold text-foreground pb-2 border-b border-border'>
              Basic Information
            </h2>

            {/* Product type */}
            <div>
              <Label className='text-xs font-medium'>Product Type</Label>
              <div className='flex gap-2 mt-1.5'>
                {(['CAKE', 'INGREDIENT'] as ProductType[]).map((t) => (
                  <button
                    key={t}
                    type='button'
                    onClick={() => !isEdit && setProductType(t)}
                    disabled={isEdit}
                    className={cn(
                      'px-4 py-1.5 rounded-full text-xs font-medium border transition-all',
                      productType === t
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:border-primary/40',
                      isEdit && 'cursor-not-allowed opacity-60',
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-xs font-medium'>Name<span className='text-red-500'> *</span></FormLabel>
                  <FormControl>
                    <Input
                      className='h-9 text-sm'
                      placeholder='Product name'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Slug */}
            <FormField
              control={form.control}
              name='slug'
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-xs font-medium'>Slug<span className='text-red-500'> *</span></FormLabel>
                  <FormControl>
                    <Input
                      className='h-9 text-sm font-mono'
                      placeholder='product-slug'
                      {...field}
                      onChange={(e) => {
                        setSlugEdited(true);
                        field.onChange(slugify(e.target.value));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Category + Price row */}
            <div className='grid grid-cols-2 gap-3'>
              <FormField
                control={form.control}
                name='categoryIds'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-xs font-medium'>
                      Category<span className='text-red-500'> *</span>
                    </FormLabel>
                    <Select
                      value={field.value?.[0] || ''}
                      onValueChange={(v) => field.onChange([v])}
                    >
                      <FormControl>
                        <SelectTrigger className='h-9 text-xs'>
                          <SelectValue placeholder='Select category' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categoriesLoading ? (
                          <div className='text-xs text-muted-foreground p-2'>
                            Loading categories...
                          </div>
                        ) : categories.length === 0 ? (
                          <div className='text-xs text-muted-foreground p-2'>
                            No categories available
                          </div>
                        ) : (
                          categories.map((c: Category) => (
                            <React.Fragment key={c.id}>
                              <SelectItem
                                value={c.id}
                                className='text-xs font-medium'
                              >
                                {c.name}
                              </SelectItem>
                              {c.children?.map((child: Category) => (
                                <SelectItem
                                  key={child.id}
                                  value={child.id}
                                  className='text-xs pl-6'
                                >
                                  └ {child.name}
                                </SelectItem>
                              ))}
                            </React.Fragment>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='price'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-xs font-medium'>
                      Price (VND)<span className='text-red-500'> *</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        className='h-9 text-sm'
                        placeholder='850000'
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Status */}
            <FormField
              control={form.control}
              name='isActive'
              render={({ field }) => (
                <div className='flex items-center justify-between py-2 border-t border-border'>
                  <div>
                    <p className='text-xs font-medium text-foreground'>
                      Status: Active
                    </p>
                    <p className='text-xs text-muted-foreground mt-0.5'>
                      Active products appear in the store
                    </p>
                  </div>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </div>
              )}
            />

            {/* Descriptions */}
            <FormField
              control={form.control}
              name='shortDesc'
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-xs font-medium'>
                    Short Description
                  </FormLabel>
                  <FormControl>
                    <Input
                      className='h-9 text-sm'
                      placeholder='Brief product description'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Full Description */}
            <FormField
              control={form.control}
              name='fullDesc'
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-xs font-medium'>
                    Full Description
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      className='text-sm resize-none'
                      rows={4}
                      placeholder='Detailed product description...'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
  );
}
