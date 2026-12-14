import { getProductImage } from '@/lib/utils';
import { categoryHrefFromTrail, findCategoryTrailById } from '@/lib/category-path';
import { productSpecRows } from '@/lib/product-specs';
import type { ProductDetailState } from './useProductDetailState';

export function deriveProductDetail(ctx: ProductDetailState, selectedProduct: NonNullable<ProductDetailState['selectedProduct']>) {
  const {
    addToCart,
    isAuthenticated,
    router,
    pathname,
    toggleFavorite,
    categoriesData,
    selectedVariant,
    message,
    pickupDate,
    quantity,
    setAdded,
  } = ctx;
  const firstCategory = selectedProduct.categories?.[0]?.category;
  const categoryName = firstCategory?.name;
  const categoryTrail = firstCategory?.id
    ? findCategoryTrailById(categoriesData || [], firstCategory.id)
    : undefined;
  const categoryHref = categoryTrail
    ? categoryHrefFromTrail(categoryTrail)
    : '/';

  // Cake-like personalisation (message, pickup date) only makes sense for
  // bakery products; ingredients/drinks are told apart by their root category.
  const INGREDIENT_ROOT_SLUGS = new Set([
    'do-pha-che',
    'do-lam-banh',
    'do-uong',
    'ingredients',
  ]);
  const rootCategorySlug = categoryTrail?.[0]?.slug;
  const isCake =
    rootCategorySlug != null
      ? !INGREDIENT_ROOT_SLUGS.has(rootCategorySlug)
      : (selectedProduct.categories || []).length > 0;
  const specRows = productSpecRows(selectedProduct.attributeAssignments);

  function handleAddToCart() {
    const variantSuffix = selectedVariant ? `-${selectedVariant.id}` : '';
    addToCart({
      id: selectedProduct!.id + variantSuffix,
      productId: selectedProduct!.id,
      name: selectedProduct!.name,
      price: selectedVariant?.price ?? selectedProduct!.price,
      image: getProductImage(selectedProduct!),
      type: isCake ? ('cake' as const) : ('ingredient' as const),
      variantId: selectedVariant?.id,
      variantName: selectedVariant?.name,
      message: isCake ? message : undefined,
      pickupDate: isCake ? pickupDate : undefined,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  async function handleToggleFavorite() {
    if (!selectedProduct) return;

    if (!isAuthenticated) {
      const redirectPath = pathname || `/products/${selectedProduct.id}`;
      router.push(`/auth?redirect=${encodeURIComponent(redirectPath)}`);
      return;
    }

    await toggleFavorite();
  }

  return {
    firstCategory,
    categoryName,
    categoryTrail,
    categoryHref,
    INGREDIENT_ROOT_SLUGS,
    rootCategorySlug,
    isCake,
    specRows,
    handleAddToCart,
    handleToggleFavorite,
  };
}

export type ProductDetailDerived = ReturnType<typeof deriveProductDetail>;
