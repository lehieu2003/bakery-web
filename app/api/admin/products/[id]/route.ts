import { NextRequest, NextResponse } from 'next/server';
import { mapAuthErrorToStatus } from '@/lib/rbac';
import { type ProductDetailDeps, defaultDetailDeps } from '@/lib/admin/products/detail-config';
import { handleAdminProductUpdate } from '@/lib/admin/products/detail-update';
import { handleAdminProductDelete } from '@/lib/admin/products/detail-delete';

export { getForeignVariantIdsForProduct } from '@/lib/admin/products/detail-validation';

export async function handleAdminProductDetailRequest(
  _request: Pick<NextRequest, 'url'>,
  params: Promise<{ id: string }>,
  deps: ProductDetailDeps = defaultDetailDeps,
) {
  await deps.requireAdmin();

  const { id } = await params;
  const product = await deps.findProductById(id);

  if (!product) {
    return {
      status: 404,
      body: { success: false as const, error: 'Không tìm thấy sản phẩm' },
    };
  }

  return {
    status: 200,
    body: {
      success: true as const,
      data: { product },
    },
  };
}

// GET /api/admin/products/[id] - Get single product (admin only)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const result = await handleAdminProductDetailRequest(request, params);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Admin get product error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    const status = mapAuthErrorToStatus(errorMessage);
    return NextResponse.json(
      { success: false, error: errorMessage || 'Đã có lỗi xảy ra' },
      { status },
    );
  }
}

// PUT /api/admin/products/[id] - Update product
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return handleAdminProductUpdate(request, { params });
}

// DELETE /api/admin/products/[id] - Delete product
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return handleAdminProductDelete(_request, { params });
}

