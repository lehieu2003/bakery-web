'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { X, Loader2 } from 'lucide-react';
import { useImageUpload } from '@/hooks/use-image-upload';
import { Form } from '@/components/ui/form';
import { ProductType } from '@/lib/admin-data';
import { slugify } from '@/lib/slug';
import { useCreateProduct, useProductAudit, useUpdateProduct, useProduct } from '@/hooks/admin/use-products';
import { useCategories } from '@/hooks/admin/use-categories';
import { useProductAttributes } from '@/hooks/admin/use-product-attributes';
import { useToast } from '@/hooks/use-toast';
import AuditLogList from '@/components/admin/AuditLogList';
import type { Category, ProductAttribute } from '@/types/api.types';

import { productSchema } from './product-form/schema';
import type { ImageItem, VariantRow } from './product-form/types';
import ProductFormHeader from './product-form/ProductFormHeader';
import ProductBasicInfoSection from './product-form/ProductBasicInfoSection';
import ProductMediaSection from './product-form/ProductMediaSection';
import ProductVariantsSection from './product-form/ProductVariantsSection';
import ProductOptionsSection from './product-form/ProductOptionsSection';
import ProductSeoSection from './product-form/ProductSeoSection';
import ProductActionBar from './product-form/ProductActionBar';

export default function ProductForm({ productId }: { productId?: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isEdit = !!productId;
  const { toast } = useToast();

  // API hooks
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const { data: categoriesData, isLoading: categoriesLoading } =
    useCategories();
  const { data: attributesData, isLoading: attributesLoading } =
    useProductAttributes();
  const { upload: uploadImage } = useImageUpload();

  // Load existing product when editing
  const {
    data: productData,
    isLoading: productLoading,
    error: productError,
  } = useProduct(productId || '');
  const existingProduct = productData;
  const {
    data: productAudit,
    isLoading: productAuditLoading,
    error: productAuditError,
  } = useProductAudit(productId || '', 1, 10);

  const initialType = existingProduct?.categories?.length
    ? 'CAKE' // Default, since we don't have type in Product model
    : (searchParams.get('type')?.toUpperCase() as ProductType) || 'CAKE';

  // React Hook Form
  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      slug: '',
      categoryIds: [],
      price: 0,
      shortDesc: '',
      fullDesc: '',
      isActive: true,
    },
  });

  const [productType, setProductType] = useState<ProductType>(initialType);
  const [selectedAttributeValues, setSelectedAttributeValues] = useState<
    Record<string, string[]>
  >({});

  // Images — array of { url, file? } where file means pending upload
  const [images, setImages] = useState<ImageItem[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  // Variants
  const [variants, setVariants] = useState<VariantRow[]>([]);

  // Populate form when editing existing product
  useEffect(() => {
    if (existingProduct) {
      form.reset({
        name: existingProduct.name,
        slug: existingProduct.slug,
        categoryIds:
          existingProduct.categories?.map((pc: { categoryId: string }) => pc.categoryId) || [],
        price: existingProduct.price,
        shortDesc: existingProduct.description?.slice(0, 80) || '',
        fullDesc: existingProduct.description || '',
        isActive: existingProduct.isActive,
      });
      
      // Populate images from product
      if (existingProduct.images && existingProduct.images.length > 0) {
        setImages(
          existingProduct.images.map((img: { url: string; isPrimary?: boolean }, idx: number) => ({
            url: img.url,
            isPrimary: img.isPrimary || idx === 0,
          })),
        );
      }

      // Populate variants
      if (existingProduct.variants && existingProduct.variants.length > 0) {
        setVariants(
          existingProduct.variants.map((v: { id?: string; name: string; sku?: string | null; price: number; stock: number }) => ({
            id: v.id,
            name: v.name,
            sku: v.sku || '',
            price: v.price,
            stock: v.stock,
          })),
        );
      }

      const nextAssignments: Record<string, string[]> = {};
      for (const assignment of existingProduct.attributeAssignments || []) {
        if (!assignment.attributeId || !assignment.valueId) continue;
        nextAssignments[assignment.attributeId] = [
          ...(nextAssignments[assignment.attributeId] || []),
          assignment.valueId,
        ];
      }
      setSelectedAttributeValues(nextAssignments);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingProduct]);

  // Auto-slug only for new products (don't override slug when editing)
  const [slugEdited, setSlugEdited] = useState(isEdit);
  const nameValue = form.watch('name');

  useEffect(() => {
    if (slugEdited || !nameValue) return;
    const s = slugify(nameValue);
    form.setValue('slug', s, { shouldValidate: true });
  }, [nameValue, slugEdited, form]);

  // Get categories from API (filter active ones)
  const categories = (categoriesData || []).filter((c: Category) => c.isActive);
  const assignableAttributes = (attributesData || []).filter(
    (attribute: ProductAttribute) =>
      attribute.isActive &&
      ['SELECT', 'MULTI_SELECT'].includes(attribute.type),
  );

  // Loading state
  if (isEdit && productLoading) {
    return (
      <div className='flex flex-col items-center justify-center py-24 text-center'>
        <Loader2 className='w-8 h-8 animate-spin text-primary mb-4' />
        <p className='text-sm text-muted-foreground'>Loading product...</p>
      </div>
    );
  }

  if (isEdit && productError) {
    return (
      <div className='flex flex-col items-center justify-center py-24 text-center'>
        <div className='w-14 h-14 bg-muted rounded-xl flex items-center justify-center mb-4'>
          <X size={24} className='text-muted-foreground' />
        </div>
        <h2 className='font-serif text-lg font-semibold text-foreground mb-1'>
          Failed to load product
        </h2>
        <p className='text-xs text-muted-foreground mb-4'>
          An error occurred while loading the product.
        </p>
        <button
          onClick={() => router.back()}
          className='text-xs text-primary underline underline-offset-4'
        >
          Go back
        </button>
      </div>
    );
  }
  // Not found guard for edit mode
  if (isEdit && productError) {
    return (
      <div className='flex flex-col items-center justify-center py-24 text-center'>
        <div className='w-14 h-14 bg-muted rounded-xl flex items-center justify-center mb-4'>
          <X size={24} className='text-muted-foreground' />
        </div>
        <h2 className='font-serif text-lg font-semibold text-foreground mb-1'>
          Failed to load product
        </h2>
        <p className='text-xs text-muted-foreground mb-4'>
          An error occurred while loading the product.
        </p>
        <button
          onClick={() => router.back()}
          className='text-xs text-primary underline underline-offset-4'
        >
          Go back
        </button>
      </div>
    );
  }

  if (isEdit && !existingProduct && !productLoading) {
    return (
      <div className='flex flex-col items-center justify-center py-24 text-center'>
        <div className='w-14 h-14 bg-muted rounded-xl flex items-center justify-center mb-4'>
          <X size={24} className='text-muted-foreground' />
        </div>
        <h2 className='font-serif text-lg font-semibold text-foreground mb-1'>
          Product not found
        </h2>
        <p className='text-xs text-muted-foreground mb-4'>
          The product you are trying to edit does not exist.
        </p>
        <button
          onClick={() => router.back()}
          className='text-xs text-primary underline underline-offset-4'
        >
          Go back
        </button>
      </div>
    );
  }

  const handleSave = async (
    values: z.infer<typeof productSchema>,
    publish = true,
  ) => {
    try {
      setUploadingImages(true);

      // Upload all pending images
      const finalImages: { url: string; isPrimary: boolean }[] = [];
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        if (img.file) {
          const result = await uploadImage(img.file, 'products');
          if (result) {
            finalImages.push({ url: result.url, isPrimary: img.isPrimary });
          }
        } else {
          finalImages.push({ url: img.url, isPrimary: img.isPrimary });
        }
      }
      setUploadingImages(false);

      const productData = {
        name: values.name.trim(),
        slug: slugify(values.slug.trim()),
        description: values.fullDesc?.trim() || undefined,
        price: values.price,
        stock: 100, // Default stock
        categoryIds: values.categoryIds,
        images: finalImages,
        isActive: publish ? values.isActive : false,
        isFeatured: false,
        variants: variants
          .filter((v) => v.name.trim())
          .map((v) => ({
            ...(v.id ? { id: v.id } : {}),
            name: v.name.trim(),
            sku: v.sku.trim() || undefined,
            price: v.price,
            stock: v.stock,
          })),
        attributeAssignments: assignableAttributes
          .map((attribute: ProductAttribute) => ({
            attributeId: attribute.id,
            valueIds: selectedAttributeValues[attribute.id] || [],
          }))
          .filter(
            (assignment: { attributeId: string; valueIds: string[] }) =>
              assignment.valueIds.length > 0,
          ),
      };

      if (isEdit && productId) {
        // Update existing product
        await updateMutation.mutateAsync({
          id: productId,
          data: productData,
        });

        toast({
          title: 'Success',
          description: 'Product updated successfully',
        });
      } else {
        // Create new product
        await createMutation.mutateAsync(productData);

        toast({
          title: 'Success',
          description: `Product ${publish ? 'published' : 'saved as draft'} successfully`,
        });

        // Redirect to products list
        router.push('/admin/products');
      }
    } catch (error) {
      setUploadingImages(false);
      console.error('Save product error:', error);
      toast({
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'Failed to save product',
        variant: 'destructive',
      });
    }
  };


  return (
    <Form {...form}>
      <div className='max-w-3xl'>
        {/* Header */}
        <ProductFormHeader isEdit={isEdit} />

        <div className='space-y-4'>
          {/* A) Basic Info */}
          <ProductBasicInfoSection
            form={form}
            isEdit={isEdit}
            productType={productType}
            setProductType={setProductType}
            setSlugEdited={setSlugEdited}
            categories={categories}
            categoriesLoading={categoriesLoading}
          />

          {/* B) Media */}
          <ProductMediaSection images={images} setImages={setImages} />

          {/* C) Variants */}
          <ProductVariantsSection
            form={form}
            variants={variants}
            setVariants={setVariants}
          />

          {/* D) Options */}
          <ProductOptionsSection
            selectedAttributeValues={selectedAttributeValues}
            setSelectedAttributeValues={setSelectedAttributeValues}
            assignableAttributes={assignableAttributes}
            attributesLoading={attributesLoading}
          />

          {/* E) SEO */}
          <ProductSeoSection />

          {isEdit && productId ? (
            <AuditLogList
              title='Product Audit History'
              logs={productAudit?.logs}
              isLoading={productAuditLoading}
              error={!!productAuditError}
              emptyText='No product audit entries yet.'
            />
          ) : null}
        </div>

        {/* Sticky action bar */}
        <ProductActionBar
          form={form}
          isEdit={isEdit}
          uploadingImages={uploadingImages}
          handleSave={handleSave}
          createMutation={createMutation}
          updateMutation={updateMutation}
        />
      </div>
    </Form>
  );
}
