import type { Prisma, UserRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';

export const productInclude: Prisma.ProductInclude = {
  categories: { include: { category: true } },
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

export type AdminUser = {
  id: string;
  role: UserRole;
};

export type ProductDetailDeps = {
  requireAdmin: () => Promise<AdminUser>;
  findProductById: (id: string) => Promise<unknown | null>;
};

export const defaultDetailDeps: ProductDetailDeps = {
  requireAdmin,
  findProductById: (id) =>
    prisma.product.findUnique({ where: { id }, include: productInclude }),
};


