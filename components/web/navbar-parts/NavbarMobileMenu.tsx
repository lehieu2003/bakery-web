'use client';

import { User, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/cart-store';
import { isNavLinkActive, type NavLink } from './types';

type NavbarUser = ReturnType<typeof useCart>['user'];

export default function NavbarMobileMenu({
  mobileMenuOpen,
  setMobileMenuOpen,
  openMobileCategory,
  setOpenMobileCategory,
  navLinks,
  user,
  isLoading,
}: {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  openMobileCategory: string | null;
  setOpenMobileCategory: (href: string | null) => void;
  navLinks: NavLink[];
  user: NavbarUser;
  isLoading: boolean;
}) {
  const pathname = usePathname();
  const isActive = (href: string) => isNavLinkActive(pathname, href);

  return (
    <>
      {mobileMenuOpen && (
        <div className='md:hidden border-t border-gray-100 bg-white shadow-lg'>
          <nav className='max-w-7xl mx-auto px-4 py-4 space-y-1'>
            {navLinks.map((link) => (
              <div key={link.href}>
                <div className='flex items-center'>
                  <Link
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex-1 flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive(link.href)
                        ? 'bg-primary/10 text-primary'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-primary'
                    }`}
                  >
                    <span className='uppercase tracking-wide'>
                      {link.label}
                    </span>
                  </Link>
                  {link.children.length > 0 && (
                    <button
                      onClick={() =>
                        setOpenMobileCategory(
                          openMobileCategory === link.href ? null : link.href,
                        )
                      }
                      className='p-2.5 text-gray-400 hover:text-primary transition-colors'
                      aria-label={`Toggle ${link.label} submenu`}
                    >
                      <ChevronDown
                        size={15}
                        className={`transition-transform duration-200 ${
                          openMobileCategory === link.href ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>

                {/* Mobile subcategories accordion */}
                {link.children.length > 0 &&
                  openMobileCategory === link.href && (
                    <div className='ml-4 mt-1 space-y-0.5 border-l-2 border-primary/20 pl-3'>
                      {link.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                            isActive(child.href)
                              ? 'bg-primary/10 text-primary font-medium'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                          }`}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
              </div>
            ))}
            <Link
              href='/blog'
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/blog')
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-primary'
              }`}
            >
              <span className='uppercase tracking-wide'>Blog</span>
            </Link>
            <Link
              href='/thanh-vien'
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/thanh-vien')
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-primary'
              }`}
            >
              <span className='uppercase tracking-wide'>Thành viên</span>
            </Link>
            <Link
              href='/store'
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/store')
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-primary'
              }`}
            >
              <span className='uppercase tracking-wide'>Cửa hàng</span>
            </Link>
            {!user && !isLoading && (
              <Link
                href='/auth'
                onClick={() => setMobileMenuOpen(false)}
                className='flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors'
              >
                <User size={15} />
                Đăng nhập
              </Link>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
