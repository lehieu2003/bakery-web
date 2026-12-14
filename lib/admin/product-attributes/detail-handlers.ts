import { NextRequest } from 'next/server';
import { type DetailDeps, type HandlerResult, defaultDeps } from '@/lib/admin/product-attributes/detail-config';
import { parseUpdatePayload } from '@/lib/admin/product-attributes/detail-parse';

export async function handleAdminProductAttributeDetailGetRequest(
  params: Promise<{ id: string }>,
  deps: DetailDeps = defaultDeps,
): Promise<HandlerResult> {
  await deps.requireAdmin();
  const { id } = await params;

  const attribute = await deps.findAttributeById(id);
  if (!attribute) {
    return {
      status: 404,
      body: { success: false, error: 'Không tìm thấy thuộc tính' },
    };
  }

  return {
    status: 200,
    body: { success: true, data: { attribute } },
  };
}

export async function handleAdminProductAttributeUpdateRequest(
  request: NextRequest,
  params: Promise<{ id: string }>,
  deps: DetailDeps = defaultDeps,
): Promise<HandlerResult> {
  await deps.requireAdmin();
  const { id } = await params;

  const existing = await deps.findAttributeForUpdate(id);
  if (!existing) {
    return {
      status: 404,
      body: { success: false, error: 'Không tìm thấy thuộc tính' },
    };
  }

  const parsed = parseUpdatePayload(await request.json());
  if ('error' in parsed) {
    return {
      status: 400,
      body: { success: false, error: parsed.error },
    };
  }

  if (parsed.payload.slug && parsed.payload.slug !== existing.slug) {
    const slugExists = await deps.findAttributeBySlug(parsed.payload.slug, id);
    if (slugExists) {
      return {
        status: 400,
        body: { success: false, error: 'Thuộc tính đã tồn tại (slug)' },
      };
    }
  }

  if (parsed.payload.code && parsed.payload.code !== existing.code) {
    const codeExists = await deps.findAttributeByCode(parsed.payload.code, id);
    if (codeExists) {
      return {
        status: 400,
        body: { success: false, error: 'Thuộc tính đã tồn tại (mã)' },
      };
    }
  }

  const attribute = await deps.withTransaction(async (tx) => {
    await deps.updateAttribute(id, parsed.payload, tx);

    if (parsed.values) {
      const existingBySlug = new Map(
        existing.values.map((value) => [value.slug.toLowerCase(), value]),
      );

      const nextSlugKeys = new Set(parsed.values.map((value) => value.slug.toLowerCase()));
      const toDelete = existing.values.filter(
        (value) => !nextSlugKeys.has(value.slug.toLowerCase()),
      );

      if (toDelete.length > 0) {
        const assignedCount = await deps.countAssignmentsByValueIds(
          toDelete.map((value) => value.id),
          tx,
        );

        if (assignedCount > 0) {
          throw new Error('Không thể xóa giá trị đang được gán cho sản phẩm');
        }

        await deps.deleteValuesByIds(
          toDelete.map((value) => value.id),
          tx,
        );
      }

      for (const value of parsed.values) {
        const existingValue = existingBySlug.get(value.slug.toLowerCase());
        if (existingValue) {
          await deps.updateValueById(existingValue.id, value, tx);
        } else {
          await deps.createValue(id, value, tx);
        }
      }
    }

    return deps.findAttributeDetailById(id, tx);
  });

  return {
    status: 200,
    body: {
      success: true,
      data: { attribute },
    },
  };
}

export async function handleAdminProductAttributeDeleteRequest(
  params: Promise<{ id: string }>,
  deps: DetailDeps = defaultDeps,
): Promise<HandlerResult> {
  await deps.requireAdmin();
  const { id } = await params;

  const existing = await deps.findAttributeById(id);
  if (!existing) {
    return {
      status: 404,
      body: { success: false, error: 'Không tìm thấy thuộc tính' },
    };
  }

  await deps.deleteAttribute(id);

  return {
    status: 200,
    body: {
      success: true,
      data: { message: 'Deleted attribute' },
    },
  };
}

