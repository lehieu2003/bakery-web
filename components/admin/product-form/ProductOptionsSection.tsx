'use client';

import type { Dispatch, SetStateAction } from 'react';
import { cn } from '@/lib/utils';
import type { ProductAttribute, ProductAttributeValue } from '@/types/api.types';

export default function ProductOptionsSection({
  selectedAttributeValues,
  setSelectedAttributeValues,
  assignableAttributes,
  attributesLoading,
}: {
  selectedAttributeValues: Record<string, string[]>;
  setSelectedAttributeValues: Dispatch<SetStateAction<Record<string, string[]>>>;
  assignableAttributes: ProductAttribute[];
  attributesLoading: boolean;
}) {
  return (
          <div className='bg-card rounded-xl border border-border p-5 shadow-sm space-y-4'>
            <h2 className='font-serif text-sm font-semibold text-foreground pb-2 border-b border-border'>
              Catalog Filters
            </h2>
            {attributesLoading ? (
              <p className='text-xs text-muted-foreground'>Loading product filters...</p>
            ) : assignableAttributes.length === 0 ? (
              <p className='text-xs text-muted-foreground'>
                No filter attributes available yet. Create them in Product Filters
                before assigning them to products.
              </p>
            ) : (
              <div className='space-y-4'>
                {assignableAttributes.map((attribute: ProductAttribute) => {
                  const selectedValues = selectedAttributeValues[attribute.id] || [];

                  return (
                    <div key={attribute.id}>
                      <div className='mb-2'>
                        <p className='text-xs font-medium text-foreground'>
                          {attribute.name}
                        </p>
                        {attribute.description && (
                          <p className='mt-0.5 text-xs text-muted-foreground'>
                            {attribute.description}
                          </p>
                        )}
                      </div>
                      <div className='flex flex-wrap gap-2'>
                        {(attribute.values || []).map((value: ProductAttributeValue) => {
                          const isSelected = selectedValues.includes(value.id);
                          return (
                            <button
                              key={value.id}
                              type='button'
                              onClick={() => {
                                setSelectedAttributeValues((prev) => {
                                  const current = prev[attribute.id] || [];
                                  const nextValues =
                                    attribute.type === 'SELECT'
                                      ? isSelected
                                        ? []
                                        : [value.id]
                                      : isSelected
                                        ? current.filter((item) => item !== value.id)
                                        : [...current, value.id];

                                  return {
                                    ...prev,
                                    [attribute.id]: nextValues,
                                  };
                                });
                              }}
                              className={cn(
                                'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                                isSelected
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : 'border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground',
                              )}
                            >
                              {value.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
  );
}
