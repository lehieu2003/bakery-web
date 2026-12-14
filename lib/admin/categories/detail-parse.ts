import { slugify } from '@/lib/slug';
import { type UpdateCategoryPayload, type CategoryDetailDeps } from '@/lib/admin/categories/detail-config';

export function parseUpdatePayload(raw: unknown) {
  if (!raw || typeof raw !== 'object') {
    return { error: 'Dữ liệu không hợp lệ' } as const;
  }

  const body = raw as Record<string, unknown>;
  const payload: UpdateCategoryPayload = {};

  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || !body.name.trim()) {
      return { error: 'name must be a non-empty string' } as const;
    }
    payload.name = body.name.trim();
  }

  if (body.slug !== undefined || body.name !== undefined) {
    const source =
      typeof body.slug === 'string' && body.slug.trim()
        ? body.slug
        : typeof body.name === 'string'
          ? body.name
          : '';

    const normalized = slugify(source || '');
    if (!normalized) {
      return { error: 'slug must be a non-empty string' } as const;
    }
    payload.slug = normalized;
  }

  if (body.description !== undefined) {
    if (body.description !== null && typeof body.description !== 'string') {
      return { error: 'description must be a string or null' } as const;
    }
    payload.description =
      typeof body.description === 'string' ? body.description.trim() || null : null;
  }

  if (body.imageUrl !== undefined) {
    if (body.imageUrl !== null && typeof body.imageUrl !== 'string') {
      return { error: 'imageUrl must be a string or null' } as const;
    }
    payload.imageUrl =
      typeof body.imageUrl === 'string' ? body.imageUrl.trim() || null : null;
  }

  if (body.parentId !== undefined) {
    if (body.parentId === null) {
      payload.parentId = null;
    } else if (typeof body.parentId === 'string') {
      payload.parentId = body.parentId.trim() || null;
    } else {
      return { error: 'parentId must be a string or null' } as const;
    }
  }

  if (body.displayOrder !== undefined) {
    const displayOrder = Number(body.displayOrder);
    if (!Number.isInteger(displayOrder) || displayOrder < 0) {
      return { error: 'Thứ tự hiển thị phải là số nguyên không âm' } as const;
    }
    payload.displayOrder = displayOrder;
  }

  if (body.isActive !== undefined) {
    if (typeof body.isActive !== 'boolean') {
      return { error: 'isActive must be a boolean' } as const;
    }
    payload.isActive = body.isActive;
  }

  if (body.showInMenu !== undefined) {
    if (typeof body.showInMenu !== 'boolean') {
      return { error: 'showInMenu must be a boolean' } as const;
    }
    payload.showInMenu = body.showInMenu;
  }

  return { payload } as const;
}

export async function collectDescendants(
  rootId: string,
  deps: Pick<CategoryDetailDeps, 'findChildrenByParentIds'>,
) {
  const descendants: Array<{ id: string; depth: number }> = [];
  const visited = new Set<string>([rootId]);
  const queue: Array<{ id: string; depth: number }> = [{ id: rootId, depth: 0 }];

  while (queue.length > 0) {
    const levelIds = queue.map((item) => item.id);
    const children = await deps.findChildrenByParentIds(levelIds);
    if (children.length === 0) break;

    const depthByParent = new Map(queue.map((item) => [item.id, item.depth]));
    queue.length = 0;

    for (const child of children) {
      if (visited.has(child.id)) {
        continue;
      }
      visited.add(child.id);

      const parentDepth = depthByParent.get(child.parentId ?? '') ?? 0;
      const depth = parentDepth + 1;
      descendants.push({ id: child.id, depth });
      queue.push({ id: child.id, depth });
    }
  }

  return descendants;
}

