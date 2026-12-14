import type { ProductAttributeType } from '@prisma/client';
import { slugifyProductAttribute } from '@/lib/product-attributes';
import type { ProductAttributeValueInput, UpdateProductAttributeRequest } from '@/types/api.types';
import { type NormalizedValue, type ParseError, type ParseValuesSuccess, type ParseUpdateSuccess, ALLOWED_ATTRIBUTE_TYPES } from '@/lib/admin/product-attributes/detail-config';

export function normalizeValues(values: unknown): ParseError | ParseValuesSuccess {
  if (values === undefined) return { values: undefined };
  if (!Array.isArray(values)) return { error: 'values phải là một mảng' };

  const normalized: NormalizedValue[] = [];
  for (const [index, item] of values.entries()) {
    if (!item || typeof item !== 'object') {
      return { error: `Giá trị tại vị trí ${index} không hợp lệ` };
    }

    const value = item as ProductAttributeValueInput;
    const label = typeof value.label === 'string' ? value.label.trim() : '';
    if (!label) {
      return { error: `Giá trị tại vị trí ${index} cần nhãn` };
    }

    const slugSource =
      typeof value.slug === 'string' && value.slug.trim()
        ? value.slug
        : label;
    const slug = slugifyProductAttribute(slugSource);
    if (!slug) {
      return { error: `Giá trị tại vị trí ${index} có slug không hợp lệ` };
    }

    const valueText =
      typeof value.value === 'string' && value.value.trim()
        ? value.value.trim()
        : label;

    const displayOrder = Number(value.displayOrder ?? index);
    if (!Number.isInteger(displayOrder) || displayOrder < 0) {
      return {
        error: `Giá trị tại vị trí ${index} có thứ tự hiển thị không hợp lệ`,
      };
    }

    if (value.isActive !== undefined && typeof value.isActive !== 'boolean') {
      return { error: `value at index ${index} has invalid isActive` };
    }

    if (value.colorHex !== undefined && value.colorHex !== null && typeof value.colorHex !== 'string') {
      return { error: `Giá trị tại vị trí ${index} có màu không hợp lệ` };
    }

    if (value.imageUrl !== undefined && value.imageUrl !== null && typeof value.imageUrl !== 'string') {
      return { error: `Giá trị tại vị trí ${index} có ảnh không hợp lệ` };
    }

    normalized.push({
      label,
      value: valueText,
      slug,
      colorHex:
        typeof value.colorHex === 'string' ? value.colorHex.trim() || null : null,
      imageUrl:
        typeof value.imageUrl === 'string' ? value.imageUrl.trim() || null : null,
      displayOrder,
      isActive: value.isActive ?? true,
    });
  }

  const seenSlug = new Set<string>();
  const seenValue = new Set<string>();
  for (const row of normalized) {
    const slugKey = row.slug.toLowerCase();
    if (seenSlug.has(slugKey)) {
      return { error: `Trùng slug giá trị: ${row.slug}` };
    }
    seenSlug.add(slugKey);

    const valueKey = row.value.toLowerCase();
    if (seenValue.has(valueKey)) {
      return { error: `Trùng giá trị: ${row.value}` };
    }
    seenValue.add(valueKey);
  }

  return { values: normalized };
}

export function parseUpdatePayload(raw: unknown): ParseError | ParseUpdateSuccess {
  if (!raw || typeof raw !== 'object') {
    return { error: 'Dữ liệu không hợp lệ' };
  }

  const body = raw as UpdateProductAttributeRequest;

  if (body.name !== undefined && (typeof body.name !== 'string' || !body.name.trim())) {
    return { error: 'name must be a non-empty string' };
  }

  if (body.slug !== undefined && (typeof body.slug !== 'string' || !body.slug.trim())) {
    return { error: 'slug must be a non-empty string' };
  }

  if (body.code !== undefined && (typeof body.code !== 'string' || !body.code.trim())) {
    return { error: 'code must be a non-empty string' };
  }

  if (body.type !== undefined && !ALLOWED_ATTRIBUTE_TYPES.has(body.type as ProductAttributeType)) {
    return { error: 'Loại thuộc tính không hợp lệ' };
  }

  if (
    body.displayOrder !== undefined &&
    (!Number.isInteger(body.displayOrder) || Number(body.displayOrder) < 0)
  ) {
    return { error: 'Thứ tự hiển thị phải là số nguyên không âm' };
  }

  if (body.isRequired !== undefined && typeof body.isRequired !== 'boolean') {
    return { error: 'isRequired must be a boolean' };
  }
  if (body.isFilterable !== undefined && typeof body.isFilterable !== 'boolean') {
    return { error: 'isFilterable must be a boolean' };
  }
  if (body.isVariantAxis !== undefined && typeof body.isVariantAxis !== 'boolean') {
    return { error: 'isVariantAxis must be a boolean' };
  }
  if (body.isActive !== undefined && typeof body.isActive !== 'boolean') {
    return { error: 'isActive must be a boolean' };
  }

  const parsedValues = normalizeValues(body.values);
  if ('error' in parsedValues) return parsedValues;

  return {
    payload: {
      ...(body.name !== undefined ? { name: body.name.trim() } : {}),
      ...(body.slug !== undefined
        ? { slug: slugifyProductAttribute(body.slug.trim()) }
        : {}),
      ...(body.code !== undefined ? { code: body.code.trim() } : {}),
      ...(body.type !== undefined ? { type: body.type as ProductAttributeType } : {}),
      ...(body.description !== undefined
        ? {
            description:
              typeof body.description === 'string'
                ? body.description.trim() || null
                : null,
          }
        : {}),
      ...(body.isRequired !== undefined ? { isRequired: body.isRequired } : {}),
      ...(body.isFilterable !== undefined ? { isFilterable: body.isFilterable } : {}),
      ...(body.isVariantAxis !== undefined ? { isVariantAxis: body.isVariantAxis } : {}),
      ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
      ...(body.displayOrder !== undefined
        ? { displayOrder: Number(body.displayOrder) }
        : {}),
    },
    values: parsedValues.values,
  };
}

