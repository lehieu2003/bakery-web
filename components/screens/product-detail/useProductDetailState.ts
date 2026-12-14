'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useCart } from '@/lib/cart-store';
import { useCategories, useProductDetail } from '@/hooks/use-products';
import { getProductImage } from '@/lib/utils';
import { ProductVariant } from '@/types/api.types';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { useToggleWishlist } from '@/hooks/use-wishlist';
import { recordRecentlyViewed } from '@/lib/recently-viewed';
import { useAuth } from '@/providers/auth-provider';
import { useMembershipBenefits } from '@/hooks/use-membership-benefits';
import { usePathname, useRouter } from 'next/navigation';
import type { ProductDetailScreenProps } from './types';

export function useProductDetailState({ productId }: ProductDetailScreenProps) {
  const { user, addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const {
    data: selectedProduct,
    isLoading,
    error,
  } = useProductDetail(productId);
  const { isFavorite, toggleFavorite, isToggling } = useToggleWishlist(
    selectedProduct?.id,
  );
  const { data: categoriesData } = useCategories();
  const membershipBenefitsQuery = useMembershipBenefits({
    enabled: Boolean(user),
  });
  const memberDiscountPercent =
    membershipBenefitsQuery.data?.benefits.currentTier?.discountPercent ?? 0;
  const memberTierLabel =
    membershipBenefitsQuery.data?.benefits.currentTier?.label ?? '';
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    null,
  );
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const autoplayRef = useRef(
    Autoplay({
      delay: 3000,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
      stopOnFocusIn: true,
    }),
  );
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    autoplayRef.current,
  ]);
  const [autoPlayOn, setAutoPlayOn] = useState(true);

  const toggleAutoPlay = () => {
    if (autoPlayOn) {
      autoplayRef.current.stop();
      setAutoPlayOn(false);
    } else {
      autoplayRef.current.play();
      setAutoPlayOn(true);
    }
  };

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setActiveImageIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi],
  );

  const [message, setMessage] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  // Earliest pickup is tomorrow; computed once (Date.now() is impure, so it
  // must not run on every render).
  const [minPickupDate] = useState(() =>
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Prevent background scroll when lightbox is open
  useEffect(() => {
    if (zoomOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [zoomOpen]);

  const variants = useMemo(
    () => selectedProduct?.variants ?? [],
    [selectedProduct?.variants],
  );

  // Auto-select first variant when product loads
  useEffect(() => {
    if (variants.length > 0 && !selectedVariant) {
      setSelectedVariant(variants[0]);
    }
  }, [variants, selectedVariant]);

  // Remember this product for the "Sản phẩm bạn vừa xem" strip on the home page
  useEffect(() => {
    if (!selectedProduct) return;
    recordRecentlyViewed({
      id: selectedProduct.id,
      slug: selectedProduct.slug ?? null,
      name: selectedProduct.name,
      price: Number(selectedVariant?.price ?? selectedProduct.price),
      image: getProductImage(selectedProduct),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProduct?.id]);

  return {
    productId,
    user,
    addToCart,
    isAuthenticated,
    router,
    pathname,
    selectedProduct,
    isLoading,
    error,
    isFavorite,
    toggleFavorite,
    isToggling,
    categoriesData,
    membershipBenefitsQuery,
    memberDiscountPercent,
    memberTierLabel,
    selectedVariant,
    setSelectedVariant,
    activeImageIndex,
    setActiveImageIndex,
    autoplayRef,
    emblaRef,
    emblaApi,
    autoPlayOn,
    setAutoPlayOn,
    toggleAutoPlay,
    onSelect,
    scrollTo,
    message,
    setMessage,
    pickupDate,
    setPickupDate,
    minPickupDate,
    quantity,
    setQuantity,
    added,
    setAdded,
    zoomOpen,
    setZoomOpen,
    variants,
  };
}

export type ProductDetailState = ReturnType<typeof useProductDetailState>;
