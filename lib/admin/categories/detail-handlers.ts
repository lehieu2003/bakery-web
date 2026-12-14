import { NextRequest } from 'next/server';
import { CATEGORY_DEPTH_ERROR, MAX_CATEGORY_LEVEL } from '@/lib/category-depth';
import { buildRequestCorrelation } from '@/lib/admin-action-audit';
import { type CategoryDetailDeps, type HandlerResult, defaultDeps } from '@/lib/admin/categories/detail-config';
import { parseUpdatePayload, collectDescendants } from '@/lib/admin/categories/detail-parse';

export async function handleAdminCategoryDetailGetRequest(
  params: Promise<{ id: string }>,
  deps: CategoryDetailDeps = defaultDeps,
): Promise<HandlerResult> {
  await deps.requireAdmin();
  const { id } = await params;

  const category = await deps.findCategoryById(id);
  if (!category) {
    return {
      status: 404,
      body: { success: false, error: 'Không tìm thấy danh mục' },
    };
  }

  return {
    status: 200,
    body: { success: true, data: { category } },
  };
}

export async function handleAdminCategoryUpdateRequest(
  request: NextRequest,
  params: Promise<{ id: string }>,
  deps: CategoryDetailDeps = defaultDeps,
): Promise<HandlerResult> {
  const admin = await deps.requireAdmin();
  const { id } = await params;
  const parsed = parseUpdatePayload(await request.json());

  if ('error' in parsed) {
    return {
      status: 400,
      body: { success: false, error: parsed.error },
    };
  }

  const existing = await deps.findCategoryNodeById(id);
  if (!existing) {
    return {
      status: 404,
      body: { success: false, error: 'Không tìm thấy danh mục' },
    };
  }

  if (parsed.payload.slug && parsed.payload.slug !== undefined) {
    const slugExists = await deps.findCategoryBySlug(parsed.payload.slug, id);
    if (slugExists) {
      return {
        status: 400,
        body: { success: false, error: 'Slug đã tồn tại' },
      };
    }
  }

  let nextLevel: number | undefined;
  if (parsed.payload.parentId !== undefined) {
    if (parsed.payload.parentId === id) {
      return {
        status: 400,
        body: { success: false, error: 'Danh mục không thể là danh mục cha của chính nó' },
      };
    }

    if (parsed.payload.parentId) {
      const descendants = await collectDescendants(id, deps);
      if (descendants.some((child) => child.id === parsed.payload.parentId)) {
        return {
          status: 400,
          body: {
            success: false,
            error: 'Không thể chọn danh mục con làm danh mục cha',
          },
        };
      }

      const parent = await deps.findCategoryNodeById(parsed.payload.parentId);
      if (!parent) {
        return {
          status: 400,
          body: { success: false, error: 'Không tìm thấy danh mục cha' },
        };
      }
      nextLevel = parent.level + 1;

      // The moved category brings its whole subtree with it.
      const subtreeDepth = descendants.reduce(
        (max, child) => Math.max(max, child.depth),
        0,
      );
      if (nextLevel + subtreeDepth > MAX_CATEGORY_LEVEL) {
        return {
          status: 400,
          body: { success: false, error: CATEGORY_DEPTH_ERROR },
        };
      }
    } else {
      nextLevel = 1;
    }
  }

  await deps.withTransaction(async (tx) => {
    await deps.updateCategory(
      id,
      {
        ...(parsed.payload.name !== undefined ? { name: parsed.payload.name } : {}),
        ...(parsed.payload.slug !== undefined ? { slug: parsed.payload.slug } : {}),
        ...(parsed.payload.description !== undefined
          ? { description: parsed.payload.description }
          : {}),
        ...(parsed.payload.imageUrl !== undefined
          ? { imageUrl: parsed.payload.imageUrl }
          : {}),
        ...(parsed.payload.parentId !== undefined
          ? { parentId: parsed.payload.parentId }
          : {}),
        ...(parsed.payload.displayOrder !== undefined
          ? { displayOrder: parsed.payload.displayOrder }
          : {}),
        ...(parsed.payload.isActive !== undefined
          ? { isActive: parsed.payload.isActive }
          : {}),
        ...(parsed.payload.showInMenu !== undefined
          ? { showInMenu: parsed.payload.showInMenu }
          : {}),
        ...(nextLevel !== undefined ? { level: nextLevel } : {}),
      },
      tx,
    );

    if (nextLevel !== undefined && nextLevel !== existing.level) {
      const descendants = await collectDescendants(id, {
        findChildrenByParentIds: (parentIds) =>
          tx.category.findMany({
            where: { parentId: { in: parentIds } },
            select: { id: true, parentId: true, level: true },
          }),
      });

      await Promise.all(
        descendants.map((node) =>
          deps.updateCategoryLevel(node.id, nextLevel + node.depth, tx),
        ),
      );
    }

  });

  const updatedCategory = await deps.findCategoryById(id);
  if (!updatedCategory) {
    return {
      status: 404,
      body: { success: false, error: 'Không tìm thấy danh mục' },
    };
  }

  if (deps.writeAdminAudit) {
    const headers =
      typeof (request as unknown as { headers?: Headers }).headers?.get === 'function'
        ? (request as unknown as { headers: Headers }).headers
        : new Headers();
    const method =
      typeof (request as unknown as { method?: string }).method === 'string'
        ? (request as unknown as { method: string }).method
        : 'PUT';
    await deps.writeAdminAudit({
      module: 'catalog',
      entity: 'category',
      entityId: id,
      mutationType: 'UPDATE',
      summary: `Cập nhật danh mục ${id}`,
      actorUserId: admin.id,
      actorRole: admin.role,
      correlation: buildRequestCorrelation(
        { headers, method },
        '/api/admin/categories/[id]',
      ),
    });
  }

  return {
    status: 200,
    body: { success: true, data: { category: updatedCategory } },
  };
}

export async function handleAdminCategoryDeleteRequest(
  request: NextRequest,
  params: Promise<{ id: string }>,
  deps: CategoryDetailDeps = defaultDeps,
): Promise<HandlerResult> {
  const admin = await deps.requireAdmin();
  const { id } = await params;

  const category = await deps.findCategoryNodeById(id);
  if (!category) {
    return {
      status: 404,
      body: { success: false, error: 'Không tìm thấy danh mục' },
    };
  }

  const [productCount, childCount] = await Promise.all([
    deps.countCategoryProducts(id),
    deps.countCategoryChildren(id),
  ]);

  if (productCount > 0) {
    return {
      status: 400,
      body: {
        success: false,
        error: `Cannot delete category with ${productCount} products`,
      },
    };
  }

  if (childCount > 0) {
    return {
      status: 400,
      body: {
        success: false,
        error: `Cannot delete category with ${childCount} child categories`,
      },
    };
  }

  await deps.deleteCategory(id);

  if (deps.writeAdminAudit) {
    const headers =
      typeof (request as unknown as { headers?: Headers }).headers?.get === 'function'
        ? (request as unknown as { headers: Headers }).headers
        : new Headers();
    const method =
      typeof (request as unknown as { method?: string }).method === 'string'
        ? (request as unknown as { method: string }).method
        : 'DELETE';
    await deps.writeAdminAudit({
      module: 'catalog',
      entity: 'category',
      entityId: id,
      mutationType: 'DELETE',
      summary: `Xóa danh mục ${id}`,
      actorUserId: admin.id,
      actorRole: admin.role,
      correlation: buildRequestCorrelation(
        { headers, method },
        '/api/admin/categories/[id]',
      ),
    });
  }

  return {
    status: 200,
    body: {
      success: true,
      data: { message: 'Category deleted successfully' },
    },
  };
}

