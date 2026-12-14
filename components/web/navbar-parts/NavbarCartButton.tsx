'use client';

import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/lib/cart-store';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { hasOrderSummary } from '@/lib/order-summary';

export default function NavbarCartButton() {
  const { cart, orderSummaryOpen, setOrderSummaryOpen } = useCart();
  const pathname = usePathname();
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <>
            {/* The cart is reachable from the header at every width; where
                the order summary drawer exists it opens that, else /cart. */}
            {(() => {
              const cartIcon = (
                <>
                  <div className='relative'>
                    <ShoppingCart size={26} />
                    {cartCount > 0 && (
                      <span className='absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center px-1'>
                        {cartCount}
                      </span>
                    )}
                  </div>
                  <span className='hidden md:block text-sm font-medium'>
                    {cartCount}
                  </span>
                </>
              );
              const cartClassName =
                'relative flex min-h-11 min-w-11 items-center justify-center gap-1.5 text-gray-600 hover:text-primary transition-colors md:min-h-0 md:min-w-0';
              const cartLabel = `Giỏ hàng, ${cartCount} sản phẩm`;
              return hasOrderSummary(pathname) ? (
                <button
                  type='button'
                  onClick={() => setOrderSummaryOpen(true)}
                  className={cartClassName}
                  aria-label={cartLabel}
                  aria-haspopup='dialog'
                  aria-expanded={orderSummaryOpen}
                >
                  {cartIcon}
                </button>
              ) : (
                <Link href='/cart' className={cartClassName} aria-label={cartLabel}>
                  {cartIcon}
                </Link>
              );
            })()}
    </>
  );
}
