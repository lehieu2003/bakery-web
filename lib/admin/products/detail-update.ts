import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { buildProductAttributeAssignmentRows } from '@/lib/product-attributes';
import { writeProductAuditLogWithClient } from '@/lib/product-audit';
import { mapAuthErrorToStatus } from '@/lib/rbac';
import { requireAdmin } from '@/lib/session';
import { slugify } from '@/lib/slug';
import type { UpdateProductRequest } from '@/types/api.types';
import { productInclude } from '@/lib/admin/products/detail-config';
import { sanitizeProductForAudit } from '@/lib/admin/products/detail-audit';
import { normalizeVariantsForUpdate, normalizeImagesForUpdate, validateUpdatePayload, getForeignVariantIdsForProduct, isPrismaUniqueSlugError } from '@/lib/admin/products/detail-validation';

// PUT /api/admin/products/[id] - Update product
export async function handleAdminProductUpdate(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const body = (await request.json()) as Partial<UpdateProductRequest> &
      Record<string, unknown>;

    const validationError = validateUpdatePayload(body);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 },
      );
    }

    const normalizedImagesResult = normalizeImagesForUpdate(body.images);
    if (!normalizedImagesResult.valid) {
      return NextResponse.json(
        { success: false, error: normalizedImagesResult.error },
        { status: 400 },
      );
    }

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

    const normalizedSlug =
      typeof body.slug === 'string'
        ? slugify(body.slug || (typeof body.name === 'string' ? body.name : ''))
        : undefined;

    if (normalizedSlug) {
      const slugExists = await prisma.product.findFirst({
        where: { slug: normalizedSlug, id: { not: id } },
        select: { id: true },
      });
      if (slugExists) {
        return NextResponse.json(
          { success: false, error: 'Slug đã tồn tại' },
          { status: 400 },
        );
      }
      body.slug = normalizedSlug;
    }

    const { variants, categoryIds, attributeAssignments, ...rest } = body;
    const updateData = Object.fromEntries(
      Object.entries(rest).filter(
        ([key, value]) =>
          !['categories', 'category', 'imageUrl', 'images'].includes(key) &&
          value !== undefined,
      ),
    );

    if (updateData.price !== undefined) updateData.price = Number(updateData.price);
    if (updateData.stock !== undefined) updateData.stock = Number(updateData.stock);
    if (updateData.comparePrice !== undefined)
      updateData.comparePrice = Number(updateData.comparePrice);
    if (updateData.costPrice !== undefined)
      updateData.costPrice = Number(updateData.costPrice);
    if (updateData.weight !== undefined) updateData.weight = Number(updateData.weight);

    const normalizedVariants = normalizeVariantsForUpdate(variants);

    const product = await prisma.$transaction(async (tx) => {
      if (Array.isArray(categoryIds)) {
        await tx.productCategory.deleteMany({ where: { productId: id } });
        if (categoryIds.length > 0) {
          await tx.productCategory.createMany({
            data: categoryIds.map((cid: string) => ({
              productId: id,
              categoryId: cid,
            })),
          });
        }
      }

      if (normalizedImagesResult.images !== null) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        if (normalizedImagesResult.images.length > 0) {
          await tx.productImage.createMany({
            data: normalizedImagesResult.images.map((img) => ({
              productId: id,
              url: img.url,
              isPrimary: img.isPrimary,
              displayOrder: img.displayOrder,
            })),
          });
        }
      }

      if (Array.isArray(variants)) {
        const incomingIds = normalizedVariants
          .filter((variant) => variant.id)
          .map((variant) => variant.id as string);

        const existingVariantRows = await tx.productVariant.findMany({
          where: { productId: id },
          select: { id: true },
        });
        const existingVariantIds = existingVariantRows.map((row) => row.id);
        const foreignVariantIds = getForeignVariantIdsForProduct(
          existingVariantIds,
          incomingIds,
        );

        if (foreignVariantIds.length > 0) {
          throw new Error('Variant does not belong to product');
        }

        await tx.productVariant.deleteMany({
          where: { productId: id, id: { notIn: incomingIds } },
        });

        for (const variant of normalizedVariants) {
          if (variant.id) {
            const updated = await tx.productVariant.updateMany({
              where: { id: variant.id, productId: id },
              data: {
                name: variant.name,
                sku: variant.sku,
                price: variant.price,
                stock: variant.stock,
              },
            });

            if (updated.count !== 1) {
              throw new Error('Variant does not belong to product');
            }
          } else {
            await tx.productVariant.create({
              data: {
                productId: id,
                name: variant.name,
                sku: variant.sku,
                price: variant.price,
                stock: variant.stock,
              },
            });
          }
        }
      }

      if (Array.isArray(attributeAssignments)) {
        await tx.productAttributeAssignment.deleteMany({
          where: { productId: id },
        });

        const assignmentRows = await buildProductAttributeAssignmentRows(
          attributeAssignments,
          id,
        );

        if (assignmentRows.length > 0) {
          await tx.productAttributeAssignment.createMany({
            data: assignmentRows,
          });
        }
      }

      await tx.product.update({
        where: { id },
        data: updateData as Prisma.ProductUpdateInput,
      });

      const updatedProduct = await tx.product.findUnique({
        where: { id },
        include: productInclude,
      });

      if (!updatedProduct) {
        throw new Error('Updated product could not be loaded');
      }

      await writeProductAuditLogWithClient(tx, {
        productId: id,
        mutationType: 'UPDATE',
        actorUserId: admin.id,
        actorRole: admin.role,
        beforeData: sanitizeProductForAudit(existingProduct),
        afterData: sanitizeProductForAudit(updatedProduct),
        metadata: {
          source: 'admin.products.update',
        },
      });

      return updatedProduct;
    });

    return NextResponse.json({
      success: true,
      data: { product },
    });
  } catch (error) {
    console.error('Admin update product error:', error);

    if (isPrismaUniqueSlugError(error)) {
      return NextResponse.json(
        { success: false, error: 'Slug đã tồn tại' },
        { status: 400 },
      );
    }

    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';

    if (errorMessage === 'Variant does not belong to product') {
      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 400 },
      );
    }

    const status =
      mapAuthErrorToStatus(errorMessage);
    return NextResponse.json(
      { success: false, error: errorMessage || 'Đã có lỗi xảy ra' },
      { status },
    );
  }
}

