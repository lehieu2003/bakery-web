'use client';

import { Menu, X } from 'lucide-react';
import { useState, useMemo, useCallback, useSyncExternalStore } from 'react';
import { useCart } from '@/lib/cart-store';
import { useAuth } from '@/providers/auth-provider';
import { useCategories } from '@/hooks/use-products';
import Link from 'next/link';
import type { Category } from '@/types/api.types';
import Image from 'next/image';
import { categoryHrefFromTrail } from '@/lib/category-path';

import NavbarSearch from './navbar-parts/NavbarSearch';
import NavbarNotifications from './navbar-parts/NavbarNotifications';
import NavbarWishlist from './navbar-parts/NavbarWishlist';
import NavbarCartButton from './navbar-parts/NavbarCartButton';
import NavbarUserMenu from './navbar-parts/NavbarUserMenu';
import NavbarCategoryBar from './navbar-parts/NavbarCategoryBar';
import NavbarMobileMenu from './navbar-parts/NavbarMobileMenu';
import type { NavLink } from './navbar-parts/types';

export default function WebNavbar() {
  const { user } = useCart();
  const { isLoading } = useAuth();
  const { data: categoriesData } = useCategories();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMobileCategory, setOpenMobileCategory] = useState<string | null>(
    null,
  );
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const subscribe = useCallback(() => () => {}, []);
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  // Build nav links dynamically from root categories, preserving children
  const navLinks = useMemo((): NavLink[] => {
    if (!categoriesData) return [];
    return categoriesData.map((cat: Category) => {
      const rootTrail = [cat];
      return {
        label: cat.name,
        href: categoryHrefFromTrail(rootTrail),
        children: (cat.children || []).map((child) => {
          const childTrail = [...rootTrail, child];
          return {
            label: child.name,
            href: categoryHrefFromTrail(childTrail),
            children: (child.children || []).map((grand) => ({
              label: grand.name,
              href: categoryHrefFromTrail([...childTrail, grand]),
            })),
          };
        }),
      };
    });
  }, [categoriesData]);

  return (
    <header className='relative z-40 bg-white shadow-sm'>
      {/* Main header */}
      <div className='bg-white border-b border-gray-100'>
        <div className='max-w-7xl mx-auto px-4 lg:px-8 py-3 flex flex-wrap items-center gap-x-4 gap-y-3 md:flex-nowrap lg:gap-6'>
          {/* Logo */}
          <Link
            href='/'
            className='order-1 flex-shrink-0'
            aria-label='Về trang chủ'
          >
            <Image
              src='/images/bakery-log.svg'
              alt='Phương Loan Bakery'
              width={156}
              height={52}
              priority
              className='h-10 w-auto md:h-13'
            />
          </Link>

          <NavbarSearch />

          {/* Right actions */}
          <div className='order-2 ml-auto flex items-center gap-3 flex-shrink-0 md:order-3 md:ml-0'>
            <NavbarNotifications
              mounted={mounted}
              user={user}
              notificationOpen={notificationOpen}
              setNotificationOpen={setNotificationOpen}
            />
            <NavbarWishlist
              mounted={mounted}
              user={user}
              wishlistOpen={wishlistOpen}
              setWishlistOpen={setWishlistOpen}
            />
            <NavbarCartButton />
            <NavbarUserMenu mounted={mounted} user={user} isLoading={isLoading} />

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className='md:hidden p-2 rounded-md hover:bg-gray-100 transition-colors'
              aria-label='Mở/đóng menu'
            >
              {mobileMenuOpen ? (
                <X size={20} className='text-gray-600' />
              ) : (
                <Menu size={20} className='text-gray-600' />
              )}
            </button>
          </div>
        </div>
      </div>


      <NavbarCategoryBar navLinks={navLinks} categoriesData={categoriesData} />

      <NavbarMobileMenu
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        openMobileCategory={openMobileCategory}
        setOpenMobileCategory={setOpenMobileCategory}
        navLinks={navLinks}
        user={user}
        isLoading={isLoading}
      />
    </header>
  );
}
