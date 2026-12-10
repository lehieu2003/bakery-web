'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Tags,
  ListTree,
  ShoppingCart,
  Image as ImageIcon,
  Users,
  Settings,
  X,
  Crown,
  FileText,
  Menu,
  Bell,
  ShieldCheck,
  TicketPercent,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  children?: { label: string; href: string; icon: React.ReactNode }[];
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/admin/dashboard',
    icon: <LayoutDashboard size={16} />,
  },
  {
    label: 'Products',
    href: '/admin/products',
    icon: <ShoppingBag size={16} />,
  },
  {
    label: 'Product Filters',
    href: '/admin/product-attributes',
    icon: <Tags size={16} />,
  },
  {
    label: 'Categories',
    href: '/admin/categories',
    icon: <ListTree size={16} />,
  },
  {
    label: 'Orders',
    href: '/admin/orders',
    icon: <ShoppingCart size={16} />,
  },
  {
    label: 'Audit Logs',
    href: '/admin/audit',
    icon: <ShieldCheck size={16} />,
  },
  {
    label: 'Banners',
    href: '/admin/banners',
    icon: <ImageIcon size={16} />,
  },
  // Blog section
  {
    label: 'Blog',
    href: '/admin/blog/posts',
    icon: <FileText size={16} />,
    children: [
      {
        label: 'Bài viết',
        href: '/admin/blog/posts',
        icon: <FileText size={14} />,
      },
      {
        label: 'Danh mục',
        href: '/admin/blog/categories',
        icon: <ListTree size={14} />,
      },
      {
        label: 'Tags',
        href: '/admin/blog/tags',
        icon: <Menu size={14} />,
      },
    ],
  },
  {
    label: 'Notifications',
    href: '/admin/notifications',
    icon: <Bell size={16} />,
  },
  {
    label: 'Membership',
    href: '/admin/membership',
    icon: <Crown size={16} />,
  },
  {
    label: 'Coupons',
    href: '/admin/coupons',
    icon: <TicketPercent size={16} />,
  },
  {
    label: 'Customers',
    href: '/admin/customers',
    icon: <Users size={16} />,
  },
  {
    label: 'Settings',
    href: '/admin/settings',
    icon: <Settings size={16} />,
  },
];

interface AdminSidebarProps {
  onClose?: () => void;
  /** Close the sidebar after clicking a nav link (mobile drawer only). */
  closeOnNavigate?: boolean;
}

export default function AdminSidebar({
  onClose,
  closeOnNavigate = false,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const isActive = (href: string) => {
    if (href === '/admin/dashboard') return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <div className='flex flex-col h-full bg-sidebar text-sidebar-foreground'>
      {/* Logo */}
      <div className='relative flex items-center justify-center px-5 py-5 border-b border-sidebar-border'>
        <div className='flex flex-col items-center text-center'>
          <Image
            src='/images/bakery-log.svg'
            alt='Phương Loan Bakery'
            width={118}
            height={40}
            className='h-10 w-auto'
            priority
          />
          <p className='text-xs text-muted-foreground uppercase tracking-widest mt-0.5'>
            Admin Panel
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className='absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground'
            aria-label='Close menu'
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className='flex-1 overflow-y-auto py-4 px-3'>
        <ul className='space-y-0.5'>
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={closeOnNavigate ? onClose : undefined}
                className={cn(
                  'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                  isActive(item.href)
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent',
                )}
              >
                {item.icon}
                {item.label}
              </Link>
              {item.children && (
                <ul className='mt-0.5 ml-3 space-y-0.5'>
                  {item.children.map((child) => (
                    <li key={child.href}>
                      <Link
                        href={child.href}
                        onClick={closeOnNavigate ? onClose : undefined}
                        className={cn(
                          'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                          isActive(child.href)
                            ? 'bg-primary/10 text-primary font-semibold'
                            : 'text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent',
                        )}
                      >
                        {child.icon}
                        {child.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className='px-4 py-4 border-t border-sidebar-border'>
        <div className='flex items-center gap-3'>
          <div className='w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-semibold'>
            A
          </div>
          <div className='flex-1 min-w-0'>
            <p className='text-xs font-medium text-sidebar-foreground truncate'>
              {user?.name}
            </p>
            <p className='text-xs text-muted-foreground truncate'>
              {user?.email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
