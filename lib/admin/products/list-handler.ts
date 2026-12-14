import { NextRequest } from 'next/server';
import { type ProductListDeps, defaultListDeps, normalizePage, normalizeLimit, buildListWhere } from '@/lib/admin/products/list-config';

export async function handleAdminProductsGetRequest(
  request: Pick<NextRequest, 'url'>,
  deps: ProductListDeps = defaultListDeps,
) {
  const { searchParams } = new URL(request.url);
  const page = normalizePage(searchParams.get('page'));
  const limit = normalizeLimit(searchParams.get('limit'));

  await deps.requireAdmin();

  const { where, categoryId, search } = buildListWhere(request.url);

  if (categoryId) {
    const childCategoryIds = await deps.findChildCategoryIds(categoryId);
    where.categories = {
      some: { categoryId: { in: [categoryId, ...childCategoryIds] } },
    };
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    deps.findProducts({ where, skip, take: limit }),
    deps.countProducts(where),
  ]);

  return {
    status: 200,
    body: {
      success: true as const,
      data: {
        products,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    },
  };
}

