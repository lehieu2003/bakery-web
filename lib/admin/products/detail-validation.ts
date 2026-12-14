import type { UpdateProductRequest } from '@/types/api.types';

export function validateNumericField(name: string, value: unknown, opts: { min?: number; integer?: boolean }) {
  if (value === undefined || value === null) return null;

  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) {
    return `${name} không hợp lệ`;
  }

  if (opts.integer && !Number.isInteger(numberValue)) {
    return `${name} không hợp lệ`;
  }

  if (opts.min !== undefined && numberValue < opts.min) {
    return `${name} không hợp lệ`;
  }

  return null;
}

export function validateVariantPayload(variants: unknown) {
  if (variants === undefined) return null;
  if (!Array.isArray(variants)) return 'Variants must be an array';

  for (const [index, variant] of variants.entries()) {
    if (!variant || typeof variant !== 'object') {
      return `Variant at index ${index} is invalid`;
    }

    const item = variant as {
      id?: unknown;
      name?: unknown;
      sku?: unknown;
      price?: unknown;
      stock?: unknown;
    };

    if (item.id !== undefined && typeof item.id !== 'string') {
      return `Variant at index ${index} has invalid id`;
    }

    if (typeof item.name !== 'string' || !item.name.trim()) {
      return `Variant at index ${index} must include a valid name`;
    }

    if (item.sku !== undefined && item.sku !== null && typeof item.sku !== 'string') {
      return `Variant at index ${index} has invalid sku`;
    }

    const price = Number(item.price);
    if (!Number.isFinite(price) || price < 0) {
      return `Variant at index ${index} must include a valid price`;
    }

    if (
      item.stock !== undefined &&
      (!Number.isInteger(item.stock) || Number(item.stock) < 0)
    ) {
      return `Variant at index ${index} must include a valid stock`;
    }
  }

  return null;
}

export type NormalizedVariant = {
  id?: string;
  name: string;
  sku: string | null;
  price: number;
  stock: number;
};

export function normalizeVariantsForUpdate(variants: unknown): NormalizedVariant[] {
  if (!Array.isArray(variants)) return [];

  const normalized: NormalizedVariant[] = [];
  for (const variant of variants) {
    if (!variant || typeof variant !== 'object') continue;

    const item = variant as {
      id?: unknown;
      name?: unknown;
      sku?: unknown;
      price?: unknown;
      stock?: unknown;
    };

    if (typeof item.name !== 'string' || !item.name.trim()) continue;

    const price = Number(item.price);
    if (!Number.isFinite(price) || price < 0) continue;

    const stock = Number(item.stock);

    normalized.push({
      ...(typeof item.id === 'string' ? { id: item.id } : {}),
      name: item.name.trim(),
      sku: typeof item.sku === 'string' && item.sku.trim() ? item.sku.trim() : null,
      price,
      stock: Number.isInteger(stock) && stock >= 0 ? stock : 0,
    });
  }

  return normalized;
}

export type NormalizedImage = {
  url: string;
  isPrimary: boolean;
  displayOrder: number;
};

export function normalizeImagesForUpdate(images: unknown) {
  if (!Array.isArray(images)) {
    return { valid: true as const, images: null as NormalizedImage[] | null };
  }

  const normalized: NormalizedImage[] = [];

  for (let idx = 0; idx < images.length; idx += 1) {
    const img = images[idx];

    if (typeof img === 'string') {
      const url = img.trim();
      if (!url) {
        return {
          valid: false as const,
          error: `Ảnh tại vị trí ${idx} không hợp lệ`,
        };
      }

      normalized.push({
        url,
        isPrimary: normalized.length === 0,
        displayOrder: idx,
      });
      continue;
    }

    if (!img || typeof img !== 'object' || !('url' in img)) {
      return {
        valid: false as const,
        error: `Ảnh tại vị trí ${idx} không hợp lệ`,
      };
    }

    const imageObj = img as {
      url?: unknown;
      isPrimary?: unknown;
      displayOrder?: unknown;
    };

    if (typeof imageObj.url !== 'string' || !imageObj.url.trim()) {
      return {
        valid: false as const,
        error: `Ảnh tại vị trí ${idx} không hợp lệ`,
      };
    }

    normalized.push({
      url: imageObj.url.trim(),
      isPrimary:
        typeof imageObj.isPrimary === 'boolean'
          ? imageObj.isPrimary
          : normalized.length === 0,
      displayOrder:
        typeof imageObj.displayOrder === 'number' &&
        Number.isInteger(imageObj.displayOrder) &&
        imageObj.displayOrder >= 0
          ? imageObj.displayOrder
          : idx,
    });
  }

  return { valid: true as const, images: normalized };
}

export function validateUpdatePayload(body: Partial<UpdateProductRequest>) {
  if (body.name !== undefined && typeof body.name !== 'string') {
    return 'Tên sản phẩm không hợp lệ';
  }

  if (body.name !== undefined && !body.name.trim()) {
    return 'Tên sản phẩm không hợp lệ';
  }

  if (body.slug !== undefined && typeof body.slug !== 'string') {
    return 'Slug không hợp lệ';
  }

  const priceError = validateNumericField('Giá sản phẩm', body.price, { min: 0 });
  if (priceError) return priceError;

  const stockError = validateNumericField('Số lượng tồn kho', body.stock, {
    min: 0,
    integer: true,
  });
  if (stockError) return stockError;

  const comparePriceError = validateNumericField('Giá so sánh', body.comparePrice, {
    min: 0,
  });
  if (comparePriceError) return comparePriceError;

  const costPriceError = validateNumericField('Giá vốn', body.costPrice, {
    min: 0,
  });
  if (costPriceError) return costPriceError;

  const weightError = validateNumericField('Khối lượng', body.weight, {
    min: 0,
  });
  if (weightError) return weightError;

  if (body.categoryIds !== undefined && !Array.isArray(body.categoryIds)) {
    return 'Danh mục sản phẩm không hợp lệ';
  }

  if (
    Array.isArray(body.categoryIds) &&
    body.categoryIds.some((categoryId) => typeof categoryId !== 'string' || !categoryId.trim())
  ) {
    return 'Danh mục sản phẩm không hợp lệ';
  }

  const variantError = validateVariantPayload(body.variants);
  if (variantError) {
    return variantError;
  }

  return null;
}

export function getForeignVariantIdsForProduct(
  existingVariantIds: string[],
  incomingVariantIds: string[],
) {
  const existingSet = new Set(existingVariantIds);
  return incomingVariantIds.filter((id) => !existingSet.has(id));
}

export function isPrismaUniqueSlugError(error: unknown) {
  if (!error || typeof error !== 'object') return false;
  const maybe = error as { code?: string; meta?: { target?: unknown } };
  if (maybe.code !== 'P2002') return false;

  const target = maybe.meta?.target;
  if (Array.isArray(target)) {
    return target.includes('slug');
  }

  return false;
}

