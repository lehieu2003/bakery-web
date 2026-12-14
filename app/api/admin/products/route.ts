import { NextRequest, NextResponse } from 'next/server';
import { mapAuthErrorToStatus } from '@/lib/rbac';
import { handleAdminProductsGetRequest } from '@/lib/admin/products/list-handler';
import { handleAdminProductCreate } from '@/lib/admin/products/create-handler';

export { handleAdminProductsGetRequest } from '@/lib/admin/products/list-handler';
export { validateVariantPayload, normalizeVariantCreateData } from '@/lib/admin/products/create-validation';

// GET /api/admin/products - List all products (admin only)
export async function GET(request: NextRequest) {
  try {
    const result = await handleAdminProductsGetRequest(request);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Admin products list error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    const status = mapAuthErrorToStatus(errorMessage);
    return NextResponse.json(
      { success: false, error: errorMessage || 'Đã có lỗi xảy ra' },
      { status },
    );
  }
}

// POST /api/admin/products - Create product
export async function POST(request: NextRequest) {
  return handleAdminProductCreate(request);
}

