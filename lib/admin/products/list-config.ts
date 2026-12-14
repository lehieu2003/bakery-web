import type { Prisma, UserRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 50;

export type AdminUser = {
  id: string;
  role: UserRole;
};

export type ProductListDeps = {
  requireAdmin: () => Promise<AdminUser>;
  findProducts: (args: {
    where: Prisma.ProductWhereInput;
    skip: number;
    take: number;
  }) => Promise<unknown[]>;
  countProducts: (where: Prisma.ProductWhereInput) => Promise<number>;
  findChildCategoryIds: (parentId: string) => Promise<string[]>;
};

export const productInclude: Prisma.ProductInclude = {
  categories: {
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  },
  images: { orderBy: { displayOrder: 'asc' } },
  variants: true,
  attributeAssignments: {
    include: {
      attribute: true,
      value: true,
    },
    orderBy: [{ attribute: { displayOrder: 'asc' } }, { createdAt: 'asc' }],
  },
};

export const defaultListDeps: ProductListDeps = {
  requireAdmin,
  findProducts: ({ where, skip, take }) =>
    prisma.product.findMany({
      where,
      include: productInclude,
      skip,
      take,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    }),
  countProducts: (where) => prisma.product.count({ where }),
  findChildCategoryIds: async (parentId) => {
    const rows = await prisma.category.findMany({
      where: { parentId },
      select: { id: true },
    });
    return rows.map((row) => row.id);
  },
};

export function normalizePage(pageRaw: string | null) {
  const parsed = Number.parseInt(pageRaw ?? '', 10);
  return Number.isNaN(parsed) || parsed < 1 ? DEFAULT_PAGE : parsed;
}

export function normalizeLimit(limitRaw: string | null) {
  const parsed = Number.parseInt(limitRaw ?? '', 10);
  if (Number.isNaN(parsed) || parsed < 1) return DEFAULT_LIMIT;
  return Math.min(parsed, MAX_LIMIT);
}


export function buildListWhere(url: string) {
  const { searchParams } = new URL(url);
  const categoryId = searchParams.get('categoryId')?.trim();
  const search = searchParams.get('search')?.trim();

  const where: Prisma.ProductWhereInput = {};

  return { where, categoryId, search };
}

