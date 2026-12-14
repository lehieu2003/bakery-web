import { NextRequest, NextResponse } from 'next/server';
import { mapAuthErrorToStatus } from '@/lib/rbac';
import { handleAdminCategoryDetailGetRequest, handleAdminCategoryUpdateRequest, handleAdminCategoryDeleteRequest } from '@/lib/admin/categories/detail-handlers';

export { handleAdminCategoryDetailGetRequest, handleAdminCategoryUpdateRequest, handleAdminCategoryDeleteRequest } from '@/lib/admin/categories/detail-handlers';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const result = await handleAdminCategoryDetailGetRequest(params);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Get category error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { success: false, error: message || 'Không tải được category' },
      { status: mapAuthErrorToStatus(message) },
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const result = await handleAdminCategoryUpdateRequest(request, params);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Update category error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { success: false, error: message || 'Failed to update category' },
      { status: mapAuthErrorToStatus(message) },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const result = await handleAdminCategoryDeleteRequest(request, params);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error('Delete category error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { success: false, error: message || 'Failed to delete category' },
      { status: mapAuthErrorToStatus(message) },
    );
  }
}



