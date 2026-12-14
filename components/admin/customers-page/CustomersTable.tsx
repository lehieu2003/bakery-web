'use client';

import { Eye, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatVND, MEMBER_LEVEL_COLORS } from '@/lib/admin-data';
import type { CustomersPageState } from './useCustomersPageState';
import type { CustomersPageDerived } from './deriveCustomersPage';
import type { CustomerData } from './types';

export default function CustomersTable({
  ctx,
  derived,
}: {
  ctx: CustomersPageState;
  derived: CustomersPageDerived;
}) {
  const {
    setSelectedCustomer,
  } = ctx;
  const {
    customers,
  } = derived;
  return (
    <>
      {/* Table */}
      <div className='bg-card rounded-xl border border-border shadow-sm overflow-hidden'>
        <table className='w-full text-sm'>
          <thead>
            <tr className='border-b border-border bg-muted/30'>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground'>
                Customer
              </th>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground hidden sm:table-cell'>
                Level
              </th>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell'>
                Points
              </th>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground hidden lg:table-cell'>
                Orders
              </th>
              <th className='text-left px-5 py-3 text-xs font-medium text-muted-foreground hidden lg:table-cell'>
                Total Spent
              </th>
              <th className='px-5 py-3 w-16' />
            </tr>
          </thead>
          <tbody className='divide-y divide-border'>
            {customers.map((customer: CustomerData) => (
              <tr
                key={customer.id}
                className='hover:bg-muted/20 transition-colors cursor-pointer'
                onClick={() => setSelectedCustomer(customer)}
              >
                <td className='px-5 py-3.5'>
                  <div className='flex items-center gap-3'>
                    <div className='w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0'>
                      <span className='text-xs font-semibold text-primary'>
                        {(customer.name || customer.email)
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className='text-xs font-medium text-foreground'>
                        {customer.name || 'No name'}
                      </p>
                      <p className='text-xs text-muted-foreground mt-0.5'>
                        {customer.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className='px-5 py-3.5 hidden sm:table-cell'>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${MEMBER_LEVEL_COLORS[customer.level]}`}
                  >
                    <Crown size={9} />
                    {customer.level}
                  </span>
                </td>
                <td className='px-5 py-3.5 hidden md:table-cell'>
                  <span className='text-xs font-medium text-foreground'>
                    {customer.points.toLocaleString()} pts
                  </span>
                </td>
                <td className='px-5 py-3.5 hidden lg:table-cell'>
                  <span className='text-xs text-muted-foreground'>
                    {customer.totalOrders}
                  </span>
                </td>
                <td className='px-5 py-3.5 hidden lg:table-cell'>
                  <span className='text-xs font-medium text-foreground'>
                    {formatVND(Number(customer.totalSpent))}
                  </span>
                </td>
                <td
                  className='px-5 py-3.5'
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    variant='ghost'
                    size='sm'
                    className='h-7 text-xs gap-1'
                    onClick={() => setSelectedCustomer(customer)}
                  >
                    <Eye size={11} />
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {customers.length === 0 && (
          <div className='text-center py-12'>
            <p className='text-sm text-muted-foreground'>No customers found</p>
          </div>
        )}
      </div>
    </>
  );
}
