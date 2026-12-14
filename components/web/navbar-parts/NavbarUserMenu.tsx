'use client';

import { User } from 'lucide-react';
import { useCart } from '@/lib/cart-store';
import Link from 'next/link';

type NavbarUser = ReturnType<typeof useCart>['user'];

export default function NavbarUserMenu({
  mounted,
  user,
  isLoading,
}: {
  mounted: boolean;
  user: NavbarUser;
  isLoading: boolean;
}) {
  return (
    <>
            {mounted && user ? (
              <Link
                href='/profile'
                className='hidden items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 hover:border-primary/50 transition-colors md:flex'
                aria-label='Trang cá nhân'
              >
                <div className='w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-xs flex-shrink-0'>
                  {user.name.charAt(0)}
                </div>
                <span className='hidden lg:block text-sm font-medium text-gray-700'>
                  {user.name.split(' ')[0]}
                </span>
              </Link>
            ) : mounted && !isLoading ? (
              <Link
                href='/auth'
                className='hidden md:flex items-center gap-1.5 px-4 py-2 rounded-md border border-gray-200 text-sm font-medium text-gray-600 hover:border-primary hover:text-primary transition-colors'
                aria-label='Đăng nhập'
              >
                <User size={15} />
                Đăng nhập
              </Link>
            ) : null}
    </>
  );
}
