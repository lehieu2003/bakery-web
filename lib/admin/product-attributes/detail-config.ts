import type { Prisma, ProductAttributeType, UserRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';

export type AdminUser = {
  id: string;
  role: UserRole;
};

export type AttributeValueRow = {
  id: string;
  slug: string;
  value: string;
};

export type NormalizedValue = {
  label: string;
  value: string;
  slug: string;
  colorHex: string | null;
  imageUrl: string | null;
  displayOrder: number;
  isActive: boolean;
};

export type DetailDeps = {
  requireAdmin: () => Promise<AdminUser>;
  findAttributeById: (id: string) => Promise<unknown | null>;
  findAttributeForUpdate: (id: string) => Promise<{
    id: string;
    slug: string;
    code: string;
    values: AttributeValueRow[];
  } | null>;
  findAttributeBySlug: (slug: string, excludeId: string) => Promise<{ id: string } | null>;
  findAttributeByCode: (code: string, excludeId: string) => Promise<{ id: string } | null>;
  countAssignmentsByValueIds: (valueIds: string[], tx?: Prisma.TransactionClient) => Promise<number>;
  deleteValuesByIds: (valueIds: string[], tx?: Prisma.TransactionClient) => Promise<void>;
  createValue: (
    attributeId: string,
    value: NormalizedValue,
    tx?: Prisma.TransactionClient,
  ) => Promise<void>;
  updateValueById: (
    id: string,
    value: NormalizedValue,
    tx?: Prisma.TransactionClient,
  ) => Promise<void>;
  updateAttribute: (
    id: string,
    data: Prisma.ProductAttributeUpdateInput,
    tx?: Prisma.TransactionClient,
  ) => Promise<void>;
  findAttributeDetailById: (id: string, tx?: Prisma.TransactionClient) => Promise<unknown | null>;
  deleteAttribute: (id: string) => Promise<void>;
  withTransaction: <T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) => Promise<T>;
};

export type HandlerResult = {
  status: number;
  body: {
    success: boolean;
    data?: unknown;
    error?: string;
  };
};

export type ParseError = { error: string };
export type ParseValuesSuccess = { values: NormalizedValue[] | undefined };
export type ParsedUpdatePayload = {
  name?: string;
  slug?: string;
  code?: string;
  type?: ProductAttributeType;
  description?: string | null;
  isRequired?: boolean;
  isFilterable?: boolean;
  isVariantAxis?: boolean;
  isActive?: boolean;
  displayOrder?: number;
};
export type ParseUpdateSuccess = {
  payload: ParsedUpdatePayload;
  values: NormalizedValue[] | undefined;
};

export const ALLOWED_ATTRIBUTE_TYPES = new Set<ProductAttributeType>([
  'SELECT',
  'MULTI_SELECT',
  'TEXT',
  'NUMBER',
  'BOOLEAN',
]);

export const defaultDeps: DetailDeps = {
  requireAdmin,
  findAttributeById: (id) =>
    prisma.productAttribute.findUnique({
      where: { id },
      include: {
        values: {
          orderBy: [{ displayOrder: 'asc' }, { label: 'asc' }],
        },
      },
    }),
  findAttributeForUpdate: (id) =>
    prisma.productAttribute.findUnique({
      where: { id },
      select: {
        id: true,
        slug: true,
        code: true,
        values: {
          select: {
            id: true,
            slug: true,
            value: true,
          },
        },
      },
    }),
  findAttributeBySlug: (slug, excludeId) =>
    prisma.productAttribute.findFirst({
      where: {
        slug,
        id: { not: excludeId },
      },
      select: { id: true },
    }),
  findAttributeByCode: (code, excludeId) =>
    prisma.productAttribute.findFirst({
      where: {
        code,
        id: { not: excludeId },
      },
      select: { id: true },
    }),
  countAssignmentsByValueIds: (valueIds, tx) =>
    (tx ?? prisma).productAttributeAssignment.count({
      where: { valueId: { in: valueIds } },
    }),
  deleteValuesByIds: async (valueIds, tx) => {
    await (tx ?? prisma).productAttributeValue.deleteMany({
      where: { id: { in: valueIds } },
    });
  },
  createValue: async (attributeId, value, tx) => {
    await (tx ?? prisma).productAttributeValue.create({
      data: {
        attributeId,
        ...value,
      },
    });
  },
  updateValueById: async (id, value, tx) => {
    await (tx ?? prisma).productAttributeValue.update({
      where: { id },
      data: value,
    });
  },
  updateAttribute: async (id, data, tx) => {
    await (tx ?? prisma).productAttribute.update({
      where: { id },
      data,
      select: { id: true },
    });
  },
  findAttributeDetailById: (id, tx) =>
    (tx ?? prisma).productAttribute.findUnique({
      where: { id },
      include: {
        values: {
          orderBy: [{ displayOrder: 'asc' }, { label: 'asc' }],
        },
      },
    }),
  deleteAttribute: async (id) => {
    await prisma.productAttribute.delete({ where: { id } });
  },
  withTransaction: (fn) => prisma.$transaction((tx) => fn(tx)),
};


