'use client';

import { formatVND, ORDER_STATUS_LABELS } from '@/lib/admin-data';
import type { OrderStatus, OrderItem } from '@/types/api.types';
import type { OrderDetailState } from './useOrderDetailState';
import type { OrderDetailDerived } from './deriveOrderDetail';

export default function OrderPrintTemplate({
  ctx,
  derived,
  order,
}: {
  ctx: OrderDetailState;
  derived: OrderDetailDerived;
  order: NonNullable<OrderDetailState['order']>;
}) {
  const {
    printRef,
  } = ctx;
  const {
    createdDate,
  } = derived;
  return (
    <>
      {/* Print template (hidden) */}
      <div className='hidden'>
        <div ref={printRef}>
          <div className='header'>
            <div>
              <h1>{order.orderNumber}</h1>
              <div className='brand'>Bakery Shop</div>
            </div>
            <span className='badge'>{ORDER_STATUS_LABELS[order.status as OrderStatus]}</span>
          </div>
          <div className='grid-2'>
            <div className='section'>
              <h2>Customer</h2>
              <div>
                <div className='label'>Name</div>
                <div className='value'>{order.customerName}</div>
              </div>
              <div style={{ marginTop: 8 }}>
                <div className='label'>Phone</div>
                <div className='value'>{order.customerPhone}</div>
              </div>
              {order.customerAddress && (
                <div style={{ marginTop: 8 }}>
                  <div className='label'>Address</div>
                  <div className='value'>{order.customerAddress}</div>
                </div>
              )}
            </div>
            <div className='section'>
              <h2>Order Info</h2>
              <div>
                <div className='label'>Date</div>
                <div className='value'>{createdDate}</div>
              </div>
              <div style={{ marginTop: 8 }}>
                <div className='label'>Payment</div>
                <div className='value'>{order.paymentMethod || 'N/A'}</div>
              </div>
            </div>
          </div>
          <div className='section'>
            <h2>Items</h2>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th style={{ width: 60 }}>Qty</th>
                  <th style={{ width: 100, textAlign: 'right' }}>Price</th>
                  <th style={{ width: 100, textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {order.orderItems.map((item: OrderItem) => (
                  <tr key={item.id}>
                    <td>
                      <div className='item-name'>
                        {item.product?.name || item.name}
                      </div>
                    </td>
                    <td>{item.quantity}</td>
                    <td style={{ textAlign: 'right' }}>
                      {formatVND(Number(item.price))}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {formatVND(Number(item.subtotal))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className='totals'>
              <div className='total-row'>
                <span>Subtotal</span>
                <span>{formatVND(Number(order.subtotal))}</span>
              </div>
              {Number(order.deliveryFee) > 0 && (
                <div className='total-row'>
                  <span>Delivery</span>
                  <span>{formatVND(Number(order.deliveryFee))}</span>
                </div>
              )}
              {Number(order.discount) > 0 && (
                <div className='total-row'>
                  <span>Discount</span>
                  <span>-{formatVND(Number(order.discount))}</span>
                </div>
              )}
              <div className='total-row grand'>
                <span>Total</span>
                <span>{formatVND(Number(order.total))}</span>
              </div>
            </div>
          </div>
          <div className='footer'>Thank you for your order! • Bakery Shop</div>
        </div>
      </div>
    </>
  );
}
