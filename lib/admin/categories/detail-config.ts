import type { Prisma, UserRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { writeAdminActionAuditLog } from '@/lib/admin-action-audit';

export type AdminUser = {
  id: string;
  role: UserRole;
};

export type CategoryNode = {
  id: string;
  parentId: string | null;
  level: number;
};

export type UpdateCategoryPayload = {
  name?: string;
  slug?: string;
  description?: string | null;
  imageUrl?: string | null;
  parentId?: string | null;
  displayOrder?: number;
  isActive?: boolean;
  showInMenu?: boolean;
};

export type CategoryDetailDeps = {
  requireAdmin: () => Promise<AdminUser>;
  findCategoryById: (id: string) => Promise<unknown | null>;
  findCategoryNodeById: (id: string) => Promise<CategoryNode | null>;
  findCategoryBySlug: (slug: string, excludeId: string) => Promise<{ id: string } | null>;
  findChildrenByParentIds: (parentIds: string[]) => Promise<CategoryNode[]>;
  updateCategory: (
    id: string,
    data: Prisma.CategoryUpdateInput,
    tx?: Prisma.TransactionClient,
  ) => Promise<unknown>;
  updateCategoryLevel: (
    id: string,
    level: number,
    tx?: Prisma.TransactionClient,
  ) => Promise<void>;
  countCategoryProducts: (id: string) => Promise<number>;
  countCategoryChildren: (id: string) => Promise<number>;
  deleteCategory: (id: string) => Promise<void>;
  withTransaction: <T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) => Promise<T>;
  writeAdminAudit?: (payload: {
    module: string;
    entity: string;
    entityId: string;
    mutationType: string;
    summary: string;
    actorUserId?: string | null;
    actorRole?: UserRole | null;
    correlation: {
      requestId: string;
      route: string;
      httpMethod: string;
      orderId?: string | null;
      paymentId?: string | null;
      transactionId?: string | null;
      attempt?: number | null;
    };
  }) => Promise<void>;
};

export type HandlerResult = {
  status: number;
  body: {
    success: boolean;
    data?: unknown;
    error?: string;
    message?: string;
  };
};

export const categoryInclude: Prisma.CategoryInclude = {
  _count: { select: { products: true } },
  children: {
    include: {
      _count: { select: { products: true } },
      children: {
        include: { _count: { select: { products: true } } },
        orderBy: { displayOrder: 'asc' },
      },
    },
    orderBy: { displayOrder: 'asc' },
  },
};

export const defaultDeps: CategoryDetailDeps = {
  requireAdmin,
  findCategoryById: (id) =>
    prisma.category.findUnique({
      where: { id },
      include: categoryInclude,
    }),
  findCategoryNodeById: (id) =>
    prisma.category.findUnique({
      where: { id },
      select: { id: true, parentId: true, level: true },
    }),
  findCategoryBySlug: (slug, excludeId) =>
    prisma.category.findFirst({
      where: { slug, id: { not: excludeId } },
      select: { id: true },
    }),
  findChildrenByParentIds: (parentIds) =>
    prisma.category.findMany({
      where: {
        parentId: { in: parentIds },
      },
      select: {
        id: true,
        parentId: true,
        level: true,
      },
    }),
  updateCategory: (id, data, tx) =>
    (tx ?? prisma).category.update({
      where: { id },
      data,
      include: categoryInclude,
    }),
  updateCategoryLevel: async (id, level, tx) => {
    await (tx ?? prisma).category.update({
      where: { id },
      data: { level },
      select: { id: true },
    });
  },
  countCategoryProducts: (id) =>
    prisma.productCategory.count({
      where: { categoryId: id },
    }),
  countCategoryChildren: (id) =>
    prisma.category.count({
      where: { parentId: id },
    }),
  deleteCategory: async (id) => {
    await prisma.category.delete({ where: { id } });
  },
  withTransaction: (fn) => prisma.$transaction((tx) => fn(tx)),
  writeAdminAudit: writeAdminActionAuditLog,
};



