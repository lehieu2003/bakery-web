'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Plus, Search, Edit, Trash2, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatVND } from '@/lib/admin-data';
import { cn } from '@/lib/utils';
import type { Product } from '@/types/api.types';
import { getProductImage } from '@/lib/utils';
import type { ProductsPageState } from './useProductsPageState';

export default function ProductsTable({
  ctx,
}: {
  ctx: ProductsPageState;
}) {
  const {
    selectedIds,
    setDeleteId,
    filtered,
    allSelected,
    toggleAll,
    toggleOne,
  } = ctx;
  return (
    <>
      {/* Table */}
      {filtered.length === 0 ? (
        <div className='bg-card rounded-xl border border-border p-12 text-center'>
          <div className='w-12 h-12 bg-muted rounded-xl flex items-center justify-center mx-auto mb-3'>
            <Search size={20} className='text-muted-foreground' />
          </div>
          <p className='text-sm font-medium text-foreground mb-1'>
            No products found
          </p>
          <p className='text-xs text-muted-foreground mb-4'>
            Try adjusting your filters or add your first product.
          </p>
          <Link href='/admin/products/new'>
            <Button size='sm' className='text-xs gap-1.5'>
              <Plus size={13} />
              Add Product
            </Button>
          </Link>
        </div>
      ) : (
        <div className='bg-card rounded-xl border border-border shadow-sm overflow-hidden'>
          <table className='w-full text-sm'>
            <thead>
              <tr className='border-b border-border bg-muted/30'>
                <th className='w-10 px-4 py-3'>
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={toggleAll}
                    className='w-3.5 h-3.5'
                  />
                </th>
                <th className='text-left px-3 py-3 text-xs font-medium text-muted-foreground'>
                  Product
                </th>
                <th className='text-left px-3 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell'>
                  Category
                </th>
                <th className='text-left px-3 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell'>
                  Price
                </th>
                <th className='text-left px-3 py-3 text-xs font-medium text-muted-foreground'>
                  Status
                </th>
                <th className='text-left px-3 py-3 text-xs font-medium text-muted-foreground hidden lg:table-cell'>
                  Stock
                </th>
                <th className='px-3 py-3 w-10' />
              </tr>
            </thead>
            <tbody className='divide-y divide-border'>
              {filtered.map((product: Product) => (
                <tr
                  key={product.id}
                  className={cn(
                    'hover:bg-muted/20 transition-colors',
                    selectedIds.includes(product.id) && 'bg-primary/5',
                  )}
                >
                  <td className='px-4 py-3'>
                    <Checkbox
                      checked={selectedIds.includes(product.id)}
                      onCheckedChange={() => toggleOne(product.id)}
                      className='w-3.5 h-3.5'
                    />
                  </td>
                  <td className='px-3 py-3'>
                    <div className='flex items-center gap-3'>
                      <div className='w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-muted'>
                        <Image
                          src={getProductImage(product)}
                          alt={product.name}
                          width={40}
                          height={40}
                          className='w-full h-full object-cover'
                        />
                      </div>
                      <div>
                        <p className='text-xs font-medium text-foreground line-clamp-1'>
                          {product.name}
                        </p>
                        <p className='text-xs text-muted-foreground mt-0.5'>
                          {product.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className='px-3 py-3 hidden md:table-cell'>
                    <span className='text-xs text-muted-foreground'>
                      {product.categories?.[0]?.category?.name || '—'}
                    </span>
                  </td>
                  <td className='px-3 py-3 hidden sm:table-cell'>
                    <span className='text-xs font-medium text-foreground'>
                      {formatVND(Number(product.price))}
                    </span>
                  </td>
                  <td className='px-3 py-3'>
                    <span
                      className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
                        product.isActive
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-muted text-muted-foreground border-border',
                      )}
                    >
                      {product.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  <td className='px-3 py-3 hidden lg:table-cell'>
                    <span className='text-xs text-muted-foreground'>
                      {product.stock}
                    </span>
                  </td>
                  <td className='px-3 py-3'>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant='ghost'
                          size='sm'
                          className='h-7 w-7 p-0'
                        >
                          <ChevronDown size={13} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align='end' className='w-36'>
                        <Link href={`/admin/products/${product.id}/edit`}>
                          <DropdownMenuItem className='text-xs gap-2'>
                            <Edit size={12} />
                            Edit
                          </DropdownMenuItem>
                        </Link>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className='text-xs gap-2 text-destructive focus:text-destructive'
                          onClick={() => setDeleteId(product.id)}
                        >
                          <Trash2 size={12} />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
