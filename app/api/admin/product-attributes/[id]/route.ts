import { NextRequest, NextResponse } from 'next/server';
import { mapAuthErrorToStatus } from '@/lib/rbac';
import { handleAdminProductAttributeDetailGetRequest, handleAdminProductAttributeUpdateRequest, handleAdminProductAttributeDeleteRequest } from '@/lib/admin/product-attributes/detail-handlers';

export { handleAdminProductAttributeDetailGetRequest, handleAdminProductAttributeUpdateRequest, handleAdminProductAttributeDeleteRequest } from '@/lib/admin/product-attributes/detail-handlers';

// GET /api/admin/product-attributes/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const result = await handleAdminProductAttributeDetailGetRequest(params);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Admin get product attribute detail error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { success: false, error: message || 'Đã có lỗi xảy ra' },
      { status: mapAuthErrorToStatus(message) },
    );
  }
}

// PUT /api/admin/product-attributes/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const result = await handleAdminProductAttributeUpdateRequest(request, params);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Admin update product attribute error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status =
      message === 'Không thể xóa giá trị đang được gán cho sản phẩm'
        ? 400
        : mapAuthErrorToStatus(message);

    return NextResponse.json(
      { success: false, error: message || 'Đã có lỗi xảy ra' },
      { status },
    );
  }
}

// DELETE /api/admin/product-attributes/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const result = await handleAdminProductAttributeDeleteRequest(params);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Admin delete product attribute error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { success: false, error: message || 'Đã có lỗi xảy ra' },
      { status: mapAuthErrorToStatus(message) },
    );
  }
}



