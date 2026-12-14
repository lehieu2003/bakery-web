'use client';

import { ChevronDown } from 'lucide-react';
import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Category } from '@/types/api.types';
import Image from 'next/image';
import { isNavLinkActive, type NavLink } from './types';

export default function NavbarCategoryBar({
  navLinks,
  categoriesData,
}: {
  navLinks: NavLink[];
  categoriesData: Category[] | undefined;
}) {
  const pathname = usePathname();
  const isActive = (href: string) => isNavLinkActive(pathname, href);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navSlotRef = useRef<HTMLDivElement>(null);
  const navBarRef = useRef<HTMLDivElement>(null);
  const navOffsetTopRef = useRef(0);
  const [isNavFixed, setIsNavFixed] = useState(false);
  const [navHeight, setNavHeight] = useState(0);
  const categoryNavRef = useRef<HTMLElement>(null);
  const [categoryNavEdges, setCategoryNavEdges] = useState({
    start: false,
    end: false,
  });

  // Which ends of the category strip still have hidden items to scroll to.
  useEffect(() => {
    const nav = categoryNavRef.current;
    if (!nav) return;
    const update = () => {
      const start = nav.scrollLeft > 1;
      const end = nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 1;
      setCategoryNavEdges((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end },
      );
    };
    update();
    nav.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    return () => {
      nav.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [categoriesData]);

  const categoryNavMask = useMemo(() => {
    if (!categoryNavEdges.start && !categoryNavEdges.end) return undefined;
    const fade = '40px';
    const gradient = `linear-gradient(to right, ${
      categoryNavEdges.start ? `transparent, #000 ${fade}` : '#000'
    }, ${categoryNavEdges.end ? `#000 calc(100% - ${fade}), transparent` : '#000'})`;
    return { maskImage: gradient, WebkitMaskImage: gradient };
  }, [categoryNavEdges]);

  const activeMegaMenu = navLinks.find(
    (link) => link.href === activeDropdown && link.children.length > 0,
  );

  useEffect(() => {
    const updateMeasurements = () => {
      const slot = navSlotRef.current;
      const nav = navBarRef.current;
      if (!slot || !nav) return;

      navOffsetTopRef.current =
        slot.getBoundingClientRect().top + window.scrollY;
      setNavHeight(nav.offsetHeight);
      setIsNavFixed(window.scrollY >= navOffsetTopRef.current);
    };

    const handleScroll = () => {
      setIsNavFixed(window.scrollY >= navOffsetTopRef.current);
    };

    updateMeasurements();
    window.addEventListener('resize', updateMeasurements);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('resize', updateMeasurements);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [navLinks.length]);

  const handleMouseEnter = (href: string) => {
    if (dropdownTimerRef.current) clearTimeout(dropdownTimerRef.current);
    setActiveDropdown(href);
  };

  const handleMouseLeave = () => {
    dropdownTimerRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 120);
  };

  return (
      <div
        ref={navSlotRef}
        className='hidden md:block'
        style={{ height: isNavFixed ? navHeight : undefined }}
      >
        <div
          ref={navBarRef}
          className={`bg-white border-b border-gray-100 shadow-sm ${
            isNavFixed ? 'fixed left-0 right-0 top-0 z-50' : 'relative z-40'
          }`}
          onMouseLeave={handleMouseLeave}
        >
          <div className='mx-auto flex items-center px-4 lg:px-8'>
            <Link
              href='/'
              className={`flex h-12 flex-shrink-0 items-center overflow-hidden transition-all duration-200 ${
                isNavFixed
                  ? 'mr-4 w-32 translate-x-0 opacity-100'
                  : 'pointer-events-none mr-0 w-0 -translate-x-2 opacity-0'
              }`}
              aria-label='Về trang chủ'
              tabIndex={isNavFixed ? 0 : -1}
            >
              <Image
                src='/images/bakery-log.svg'
                alt='Phương Loan Bakery'
                width={104}
                height={36}
                className='h-9 w-auto'
              />
            </Link>
            {/* safe-center: centred while it fits, start-aligned once it
                overflows, so the first category stays reachable. The edge
                fades mark the side that still scrolls (scrollbar is hidden). */}
            <nav
              ref={categoryNavRef}
              className='flex flex-1 items-center justify-center-safe overflow-x-auto scrollbar-hide'
              style={categoryNavMask}
              aria-label='Điều hướng danh mục'
            >
              {navLinks.map((link) => (
                <div
                  key={link.href}
                  className='relative'
                  onMouseEnter={() => handleMouseEnter(link.href)}
                >
                  {/* Top-level nav item */}
                  <Link
                    href={link.href}
                    className={`flex items-center gap-1 px-3 2xl:px-4 py-3 text-sm font-semibold uppercase tracking-wide transition-colors border-b-2 whitespace-nowrap ${
                      isActive(link.href)
                        ? 'text-primary border-primary'
                        : 'text-gray-700 border-transparent hover:text-primary hover:border-primary'
                    }`}
                  >
                    {link.label}
                    {link.children.length > 0 && (
                      <ChevronDown
                        size={13}
                        className={`transition-transform duration-200 flex-shrink-0 ${
                          activeDropdown === link.href
                            ? 'rotate-180 text-primary'
                            : 'text-gray-400'
                        }`}
                      />
                    )}
                  </Link>
                </div>
              ))}
              <Link
                href='/blog'
                className={`flex items-center px-3 2xl:px-4 py-3 text-sm font-semibold uppercase tracking-wide transition-colors border-b-2 whitespace-nowrap ${
                  isActive('/blog')
                    ? 'text-primary border-primary'
                    : 'text-gray-700 border-transparent hover:text-primary hover:border-primary'
                }`}
              >
                Blog
              </Link>
              <Link
                href='/thanh-vien'
                className={`flex items-center px-3 2xl:px-4 py-3 text-sm font-semibold uppercase tracking-wide transition-colors border-b-2 whitespace-nowrap ${
                  isActive('/thanh-vien')
                    ? 'text-primary border-primary'
                    : 'text-gray-700 border-transparent hover:text-primary hover:border-primary'
                }`}
              >
                Thành viên
              </Link>
              <Link
                href='/store'
                className={`flex items-center px-3 2xl:px-4 py-3 text-sm font-semibold uppercase tracking-wide transition-colors border-b-2 whitespace-nowrap ${
                  isActive('/store')
                    ? 'text-primary border-primary'
                    : 'text-gray-700 border-transparent hover:text-primary hover:border-primary'
                }`}
              >
                Cửa hàng
              </Link>
            </nav>
            <div className='ml-4 hidden h-12 w-32 flex-shrink-0 lg:block' />
          </div>

          {/* Mega-menu panel */}
          {activeMegaMenu && (
            <div
              className='absolute left-0 right-0 top-full z-50 bg-white border-t border-gray-200 shadow-xl'
              onMouseEnter={() => handleMouseEnter(activeMegaMenu.href)}
            >
              <div className='max-w-7xl mx-auto px-4 lg:px-8 py-6'>
                {/* Columns: each child is a column */}
                <div
                  className='grid gap-x-8 gap-y-2'
                  style={{
                    gridTemplateColumns: `repeat(${Math.min(activeMegaMenu.children.length, 5)}, minmax(0, 1fr))`,
                  }}
                >
                  {activeMegaMenu.children.map((child) => (
                    <div key={child.href} className='min-w-0'>
                      {/* Column header -> link to child category */}
                      <Link
                        href={child.href}
                        className={`block text-sm font-semibold mb-3 pb-1.5 border-b border-gray-100 transition-colors ${
                          isActive(child.href)
                            ? 'text-primary'
                            : 'text-gray-800 hover:text-primary'
                        }`}
                        onClick={() => setActiveDropdown(null)}
                      >
                        {child.label}
                      </Link>

                      {/* Grandchildren list */}
                      <ul className='space-y-1.5'>
                        {child.children.length > 0
                          ? child.children.map((grand) => (
                              <li key={grand.href}>
                                <Link
                                  href={grand.href}
                                  className={`block text-sm leading-snug transition-colors ${
                                    isActive(grand.href)
                                      ? 'text-primary font-medium'
                                      : 'text-gray-600 hover:text-primary'
                                  }`}
                                  onClick={() => setActiveDropdown(null)}
                                >
                                  {grand.label}
                                </Link>
                              </li>
                            ))
                          : null}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
  );
}
