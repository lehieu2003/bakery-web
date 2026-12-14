import type { CreateProductRequest } from '@/types/api.types';

export function validateVariantPayload(variants: unknown) {
  if (variants === undefined) return null;
  if (!Array.isArray(variants)) return 'Variants must be an array';

  for (const [index, variant] of variants.entries()) {
    if (!variant || typeof variant !== 'object') {
      return `Variant at index ${index} is invalid`;
    }

    const item = variant as {
      name?: unknown;
      price?: unknown;
      stock?: unknown;
      sku?: unknown;
      id?: unknown;
    };

    if (item.id !== undefined && typeof item.id !== 'string') {
      return `Variant at index ${index} has invalid id`;
    }

    if (item.sku !== undefined && item.sku !== null && typeof item.sku !== 'string') {
      return `Variant at index ${index} has invalid sku`;
    }

    if (typeof item.name !== 'string' || !item.name.trim()) {
      return `Variant at index ${index} must include a valid name`;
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

export function normalizeVariantCreateData(variants: unknown) {
  if (!Array.isArray(variants)) return [];

  const normalized: {
    name: string;
    sku: string | null;
    price: number;
    stock: number;
  }[] = [];

  for (const variant of variants) {
    if (!variant || typeof variant !== 'object') continue;

    const item = variant as {
      name?: unknown;
      sku?: unknown;
      price?: unknown;
      stock?: unknown;
    };

    if (typeof item.name !== 'string' || !item.name.trim()) {
      continue;
    }

    const price = Number(item.price);
    if (!Number.isFinite(price) || price < 0) {
      continue;
    }

    const stock = Number(item.stock);
    normalized.push({
      name: item.name.trim(),
      sku: typeof item.sku === 'string' && item.sku.trim() ? item.sku.trim() : null,
      price,
      stock: Number.isInteger(stock) && stock >= 0 ? stock : 0,
    });
  }

  return normalized;
}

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

export function validateCreatePayload(body: Partial<CreateProductRequest>) {
  if (!body.name || !body.name.trim()) {
    return 'Thiếu thông tin bắt buộc';
  }

  if (body.slug !== undefined && typeof body.slug !== 'string') {
    return 'Slug không hợp lệ';
  }

  const normalizedPrice = Number(body.price);
  if (!Number.isFinite(normalizedPrice) || normalizedPrice <= 0) {
    return 'Giá sản phẩm không hợp lệ';
  }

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

  if (body.categoryIds && !Array.isArray(body.categoryIds)) {
    return 'Danh mục sản phẩm không hợp lệ';
  }

  if (Array.isArray(body.categoryIds) && body.categoryIds.some((id) => typeof id !== 'string' || !id.trim())) {
    return 'Danh mục sản phẩm không hợp lệ';
  }

  const variantError = validateVariantPayload(body.variants);
  if (variantError) {
    return variantError;
  }

  return null;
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

