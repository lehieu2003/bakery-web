import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { buildProductAttributeAssignmentRows } from '@/lib/product-attributes';
import { writeProductAuditLogWithClient } from '@/lib/product-audit';
import { mapAuthErrorToStatus } from '@/lib/rbac';
import { requireAdmin } from '@/lib/session';
import { slugify } from '@/lib/slug';
import type { CreateProductRequest } from '@/types/api.types';
import { productInclude } from '@/lib/admin/products/list-config';
import { sanitizeProductForAudit } from '@/lib/admin/products/create-audit';
import { normalizeVariantCreateData, validateCreatePayload, isPrismaUniqueSlugError } from '@/lib/admin/products/create-validation';

// POST /api/admin/products - Create product
export async function handleAdminProductCreate(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    const body = (await request.json()) as Partial<CreateProductRequest>;
    const validationError = validateCreatePayload(body);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 },
      );
    }

    const {
      name,
      description,
      shortDescription,
      price,
      comparePrice,
      costPrice,
      sku,
      barcode,
      categoryIds,
      stock,
      trackStock,
      weight,
      images,
      variants,
      attributeAssignments,
      isActive,
      isFeatured,
    } = body;
    const slugSource =
      typeof body.slug === 'string' && body.slug.trim()
        ? body.slug
        : (name ?? '');
    const slug = slugify(slugSource);

    if (!slug) {
      return NextResponse.json(
        { success: false, error: 'Slug không hợp lệ' },
        { status: 400 },
      );
    }

    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Slug đã tồn tại' },
        { status: 400 },
      );
    }

    const imageCreateData: {
      url: string;
      isPrimary: boolean;
      displayOrder: number;
    }[] = [];
    if (images && Array.isArray(images)) {
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        const url = typeof img === 'string' ? img.trim() : img?.url?.trim();
        if (!url) {
          return NextResponse.json(
            { success: false, error: `Ảnh tại vị trí ${i} không hợp lệ` },
            { status: 400 },
          );
        }

        if (!imageCreateData.some((d) => d.url === url)) {
          imageCreateData.push({
            url,
            isPrimary: imageCreateData.length === 0,
            displayOrder: i,
          });
        }
      }
    }

    const variantCreateData = normalizeVariantCreateData(variants);

    const product = await prisma.$transaction(async (tx) => {
      const createdProduct = await tx.product.create({
        data: {
          name: name!.trim(),
          slug,
          description,
          shortDescription,
          price: Number(price),
          comparePrice:
            comparePrice === undefined || comparePrice === null
              ? undefined
              : Number(comparePrice),
          costPrice:
            costPrice === undefined || costPrice === null
              ? undefined
              : Number(costPrice),
          sku,
          barcode,
          stock: stock === undefined ? 0 : Number(stock),
          trackStock: trackStock !== undefined ? trackStock : true,
          weight:
            weight === undefined || weight === null ? undefined : Number(weight),
          isActive: isActive !== undefined ? isActive : true,
          isFeatured: isFeatured || false,
          ...(imageCreateData.length > 0
            ? { images: { create: imageCreateData } }
            : {}),
          ...(variantCreateData.length > 0
            ? { variants: { create: variantCreateData } }
            : {}),
          ...(Array.isArray(categoryIds) && categoryIds.length > 0
            ? {
                categories: {
                  create: categoryIds.map((categoryId) => ({ categoryId })),
                },
              }
            : {}),
        },
        include: productInclude,
      });

      if (Array.isArray(attributeAssignments)) {
        const assignmentRows = await buildProductAttributeAssignmentRows(
          attributeAssignments,
          createdProduct.id,
        );

        if (assignmentRows.length > 0) {
          await tx.productAttributeAssignment.createMany({
            data: assignmentRows,
          });
        }
      }

      const productWithAttributes = await tx.product.findUnique({
        where: { id: createdProduct.id },
        include: productInclude,
      });

      if (!productWithAttributes) {
        throw new Error('Created product could not be loaded');
      }

      await writeProductAuditLogWithClient(tx, {
        productId: productWithAttributes.id,
        mutationType: 'CREATE',
        actorUserId: admin.id,
        actorRole: admin.role,
        afterData: sanitizeProductForAudit(productWithAttributes),
        metadata: {
          source: 'admin.products.create',
        },
      });

      return productWithAttributes;
    });

    return NextResponse.json({
      success: true,
      data: { product },
    });
  } catch (error) {
    console.error('Admin create product error:', error);

    if (isPrismaUniqueSlugError(error)) {
      return NextResponse.json(
        { success: false, error: 'Slug đã tồn tại' },
        { status: 400 },
      );
    }

    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    const status = mapAuthErrorToStatus(errorMessage);
    return NextResponse.json(
      { success: false, error: errorMessage || 'Đã có lỗi xảy ra' },
      { status },
    );
  }
}

