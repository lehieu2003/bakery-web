import WebNavbar from '@/components/web/navbar';
import WebFooter from '@/components/web/footer';
import WebMain from '@/components/web/WebMain';
import { prisma } from '@/lib/prisma';
import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from '@tanstack/react-query';
import { Suspense } from 'react';
import type { Category } from '@/types/api.types';

// Render on every request. Without this Next prerenders the layout during
// `docker build`, where there is no database, and bakes an empty category list
// into the cached HTML (navbar shows only its hard-coded links after a deploy).
export const dynamic = 'force-dynamic';

async function getCategories(): Promise<Category[] | null> {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { products: true } },
        children: {
          where: { isActive: true },
          include: {
            _count: { select: { products: true } },
            children: {
              where: { isActive: true },
              include: { _count: { select: { products: true } } },
              orderBy: { displayOrder: 'asc' },
            },
          },
          orderBy: { displayOrder: 'asc' },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });
    return categories.filter(
      (c) => c.parentId === null,
    ) as unknown as Category[];
  } catch (error) {
    // null (not []) so a DB failure is not mistaken for "no categories" and
    // cached as fresh data; the client then fetches /api/public/categories.
    console.error('Failed to load navbar categories', error);
    return null;
  }
}

export default async function WebLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = new QueryClient();

  const categories = await getCategories();

  // Pre-fill the React Query cache so the client never needs to fetch categories
  if (categories) {
    await queryClient.prefetchQuery({
      queryKey: ['categories'],
      queryFn: () => Promise.resolve(categories),
      staleTime: 10 * 60 * 1000,
    });
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={null}>
        <WebNavbar />
      </Suspense>
      <WebMain>{children}</WebMain>
      <WebFooter />
    </HydrationBoundary>
  );
}
