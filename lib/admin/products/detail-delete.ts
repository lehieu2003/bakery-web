import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { writeProductAuditLogWithClient } from '@/lib/product-audit';
import { mapAuthErrorToStatus } from '@/lib/rbac';
import { requireAdmin } from '@/lib/session';
import { productInclude } from '@/lib/admin/products/detail-config';
import { sanitizeProductForAudit } from '@/lib/admin/products/detail-audit';

// DELETE /api/admin/products/[id] - Delete product
export async function handleAdminProductDelete(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;

    const existingProduct = await prisma.product.findUnique({
      where: { id },
      include: productInclude,
    });

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy sản phẩm' },
        { status: 404 },
      );
    }

    await prisma.$transaction(async (tx) => {
      await writeProductAuditLogWithClient(tx, {
        productId: id,
        mutationType: 'DELETE',
        actorUserId: admin.id,
        actorRole: admin.role,
        beforeData: sanitizeProductForAudit(existingProduct),
        metadata: {
          source: 'admin.products.delete',
        },
      });

      await tx.product.delete({ where: { id } });
    });

    return NextResponse.json({
      success: true,
      data: { message: 'Xóa sản phẩm thành công' },
    });
  } catch (error) {
    console.error('Admin delete product error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    const status = mapAuthErrorToStatus(errorMessage);
    return NextResponse.json(
      { success: false, error: errorMessage || 'Đã có lỗi xảy ra' },
      { status },
    );
  }
}

