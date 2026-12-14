

export function sanitizeProductForAudit(product: unknown) {
  if (!product || typeof product !== 'object') {
    return null;
  }

  const p = product as {
    id?: string;
    name?: string;
    slug?: string;
    price?: unknown;
    stock?: unknown;
    isActive?: boolean;
    isFeatured?: boolean;
    categories?: Array<{ categoryId?: string }>;
    variants?: Array<{
      id?: string;
      name?: string;
      sku?: string | null;
      price?: unknown;
      stock?: unknown;
    }>;
    images?: Array<{ id?: string; url?: string; isPrimary?: boolean }>;
  };

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    stock: p.stock,
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    categoryIds: (p.categories ?? []).map((c) => c.categoryId).filter(Boolean),
    variants: (p.variants ?? []).map((v) => ({
      id: v.id,
      name: v.name,
      sku: v.sku ?? null,
      price: v.price,
      stock: v.stock,
    })),
    images: (p.images ?? []).map((img) => ({
      id: img.id,
      url: img.url,
      isPrimary: img.isPrimary,
    })),
  };
}


