'use client';

import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/lib/cart-store';
import { useMembershipBenefits } from '@/hooks/use-membership-benefits';
import { useAvailableIncentives } from '@/hooks/use-available-incentives';
import { orderService, type PreviewIncentiveResponse } from '@/services/order.service';
import { ApiError } from '@/lib/api/client';
import { useRouter } from 'next/navigation';
import { canSubmitOrderRequest, shouldKeepIdempotencyKey } from '@/lib/checkout-utils';

export function useCheckoutPaymentState() {
  const { user, cart, checkoutInfo, clearCart } = useCart();
  const router = useRouter();
  const membershipBenefitsQuery = useMembershipBenefits({
    enabled: Boolean(user),
  });
  const discountPercent =
    membershipBenefitsQuery.data?.benefits.currentTier?.discountPercent ?? 0;
  const memberLabel =
    membershipBenefitsQuery.data?.benefits.currentTier?.label ??
    user?.level ??
    'thành viên';
  const membershipPoints =
    membershipBenefitsQuery.data?.user?.points ?? user?.points ?? 0;
  const eligibilityMessage = membershipBenefitsQuery.isLoading
    ? 'Đang kiểm tra ưu đãi thành viên...'
    : membershipBenefitsQuery.data?.benefits.eligibility?.message ??
      'Tạm thời không hiển thị được ưu đãi thành viên.';
  const [payMethod, setPayMethod] = useState<
    'COD' | 'MOMO' | 'VNPAY' | 'BANK_TRANSFER'
  >('COD');
  const [incentiveCodeInput, setIncentiveCodeInput] = useState('');
  const [selectedIncentiveCodes, setSelectedIncentiveCodes] = useState<string[]>([]);
  const [incentiveAssistMessage, setIncentiveAssistMessage] = useState('');
  const [incentiveError, setIncentiveError] = useState('');
  const [previewPricing, setPreviewPricing] =
    useState<PreviewIncentiveResponse | null>(null);
  // Set when the fee-aware preview request fails so ordering can still
  // proceed instead of blocking on an unavailable endpoint.
  const [isFeePreviewUnavailable, setIsFeePreviewUnavailable] = useState(false);
  const [isApplyingIncentive, setIsApplyingIncentive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const isSubmittingRef = useRef(false);
  /** Idempotency-Key of the checkout attempt in flight; see shouldKeepIdempotencyKey. */
  const checkoutKeyRef = useRef<string | null>(null);

  const parseablePickupDates = cart
    .map((item) => item.pickupDate)
    .filter(
      (date): date is string =>
        Boolean(date) && !Number.isNaN(new Date(date ?? '').getTime()),
    );
  const earliestPickupDate =
    parseablePickupDates.length > 0
      ? parseablePickupDates.reduce((earliest, current) =>
          new Date(current).getTime() < new Date(earliest).getTime()
            ? current
            : earliest,
        )
      : undefined;

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartContext = Array.from(
    cart.reduce((acc, item) => {
      const current = acc.get(item.productId) ?? 0;
      acc.set(item.productId, current + item.quantity);
      return acc;
    }, new Map<string, number>()),
  ).map(([productId, quantity]) => ({ productId, quantity }));
  const discountRate = user ? discountPercent / 100 : 0;
  const discount = Math.round(subtotal * discountRate);
  const baseTotal = subtotal - discount;
  const deliveryMethod = checkoutInfo?.deliveryMethod;
  // Same rule as the API routes: only an explicit 'delivery' pays the fee.
  const isDelivery = deliveryMethod === 'delivery';
  const deliveryFee = isDelivery ? (previewPricing?.deliveryFee ?? 0) : 0;
  const availableIncentivesQuery = useAvailableIncentives({
    subtotal,
    cart: cartContext,
    enabled: cart.length > 0,
  });
  const availableIncentives = availableIncentivesQuery.data ?? [];
  const couponDiscount = previewPricing?.couponDiscount ?? 0;
  const total = previewPricing?.total ?? baseTotal;
  // The charged total must never exceed the displayed total: every order
  // waits for the fee-aware preview before enabling Place Order.
  const isFeePreviewPending =
    previewPricing === null && !isFeePreviewUnavailable;
  const appliedIncentiveCodes =
    previewPricing?.appliedIncentives?.map((item) => item.code) ??
    selectedIncentiveCodes;
  const membershipDiscountApplied = previewPricing
    ? Math.max(previewPricing.totalDiscount - previewPricing.couponDiscount, 0)
    : discount;
  // Client auth state may lag the session the backend sees (stale cookies),
  // so derive the displayed percent from the authoritative preview amounts.
  const membershipDiscountPercentShown =
    previewPricing && subtotal > 0
      ? Math.round((membershipDiscountApplied / subtotal) * 100)
      : discountPercent;

  useEffect(() => {
    setPreviewPricing(null);
    setIncentiveAssistMessage('');
    setIncentiveError('');
  }, [subtotal, discount]);

  // The preview is the authoritative price for EVERY order: the backend can
  // apply a membership discount server-side even when the client-side auth
  // state still says guest, so the displayed total must always come from it.
  useEffect(() => {
    if (cart.length === 0 || previewPricing || isFeePreviewUnavailable) return;
    let cancelled = false;
    orderService
      .previewIncentive({
        items: cart.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
        deliveryMethod,
      })
      .then((preview) => {
        if (!cancelled) setPreviewPricing(preview);
      })
      .catch(() => {
        if (!cancelled) setIsFeePreviewUnavailable(true);
      });
    return () => {
      cancelled = true;
    };
  }, [
    subtotal,
    previewPricing,
    isFeePreviewUnavailable,
    deliveryMethod,
    cart,
  ]);

  async function previewWithCodes(codes: string[]) {
    const preview = await orderService.previewIncentive({
      incentiveCodes: codes,
      items: cart.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      })),
      deliveryMethod,
    });
    setPreviewPricing(preview);
    setSelectedIncentiveCodes(codes);
    return preview;
  }

  async function handleApplyIncentive(rawCode?: string) {
    const normalizedCode = (rawCode ?? incentiveCodeInput).trim().toUpperCase();

    if (!normalizedCode) {
      setIncentiveError('Vui lòng nhập mã giảm giá.');
      setPreviewPricing(null);
      return;
    }

    const nextCodes = Array.from(
      new Set([...selectedIncentiveCodes, normalizedCode]),
    );
    if (nextCodes.length > 5) {
      setIncentiveError('Bạn chỉ có thể dùng tối đa 5 mã giảm giá.');
      return;
    }

    setIncentiveError('');
    setError('');
    setIncentiveAssistMessage('');
    setIsApplyingIncentive(true);

    try {
      const preview = await previewWithCodes(nextCodes);
      setIncentiveCodeInput('');
      setIncentiveAssistMessage(
        `Đã áp dụng ${nextCodes.length} mã. Giảm giá: -${preview.couponDiscount.toLocaleString('vi-VN')}đ.`,
      );
    } catch (caught) {
      if (caught instanceof ApiError && caught.data?.error) {
        setIncentiveError(caught.data.error);
      } else {
        setIncentiveError('Tạm thời không áp dụng được mã. Vui lòng thử lại.');
      }
    } finally {
      setIsApplyingIncentive(false);
    }
  }

  async function handleRemoveIncentive(code: string) {
    const nextCodes = selectedIncentiveCodes.filter((item) => item !== code);
    setIncentiveError('');
    setError('');
    setIncentiveAssistMessage('');
    setIsApplyingIncentive(true);

    try {
      if (nextCodes.length === 0) {
        setSelectedIncentiveCodes([]);
        setPreviewPricing(null);
        return;
      }

      const preview = await previewWithCodes(nextCodes);
      setIncentiveAssistMessage(
        `Đã cập nhật mã. Giảm giá: -${preview.couponDiscount.toLocaleString('vi-VN')}đ.`,
      );
    } catch (caught) {
      if (caught instanceof ApiError && caught.data?.error) {
        setIncentiveError(caught.data.error);
      } else {
        setIncentiveError('Tạm thời không cập nhật được mã. Vui lòng thử lại.');
      }
    } finally {
      setIsApplyingIncentive(false);
    }
  }

  async function handlePlaceOrder() {
    if (
      !canSubmitOrderRequest({
        isSubmitting,
        hasInFlightRequest: isSubmittingRef.current,
      })
    ) {
      return;
    }

    if (!checkoutInfo) {
      router.push('/checkout/info');
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setError('');
    setIncentiveAssistMessage('');
    setIncentiveError('');
    const idempotencyKey = (checkoutKeyRef.current ??= crypto.randomUUID());

    try {
      const result = await orderService.createOrder({
        customerName: checkoutInfo.customerName,
        customerPhone: checkoutInfo.customerPhone,
        customerEmail: checkoutInfo.customerEmail,
        customerAddress: checkoutInfo.customerAddress,
        paymentMethod: payMethod,
        deliveryMethod,
        incentiveCodes:
          selectedIncentiveCodes.length > 0 ? selectedIncentiveCodes : undefined,
        pickupDate:
          checkoutInfo.deliveryMethod === 'pickup'
            ? earliestPickupDate
            : undefined,
        addressId: checkoutInfo.addressId,
        items: cart.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          message: item.message,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
      }, { idempotencyKey });
      checkoutKeyRef.current = null;

      // If payment gateway returned a URL, redirect to payment gateway
      if (result.paymentUrl) {
        window.location.href = result.paymentUrl;
        return;
      }

      // If payment gateway failed (e.g. MoMo/VNPay config issue)
      if (result.paymentError) {
        setError(result.paymentError);
        return;
      }

      // Cash payment — clear cart and go to success page
      clearCart();
      router.push(`/checkout/success?order=${result.order.orderNumber}`);
    } catch (caught) {
      if (
        !shouldKeepIdempotencyKey(caught instanceof ApiError ? caught.status : null)
      ) {
        checkoutKeyRef.current = null;
      }
      if (caught instanceof ApiError && caught.data?.error) {
        setError(caught.data.error);
      } else {
        setError('Đặt bánh chưa thành công. Vui lòng thử lại.');
      }
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return {
    user,
    cart,
    checkoutInfo,
    clearCart,
    router,
    membershipBenefitsQuery,
    discountPercent,
    memberLabel,
    membershipPoints,
    eligibilityMessage,
    payMethod,
    setPayMethod,
    incentiveCodeInput,
    setIncentiveCodeInput,
    selectedIncentiveCodes,
    setSelectedIncentiveCodes,
    incentiveAssistMessage,
    setIncentiveAssistMessage,
    incentiveError,
    setIncentiveError,
    previewPricing,
    setPreviewPricing,
    isFeePreviewUnavailable,
    setIsFeePreviewUnavailable,
    isApplyingIncentive,
    setIsApplyingIncentive,
    isSubmitting,
    setIsSubmitting,
    error,
    setError,
    isSubmittingRef,
    checkoutKeyRef,
    parseablePickupDates,
    earliestPickupDate,
    subtotal,
    cartContext,
    discountRate,
    discount,
    baseTotal,
    deliveryMethod,
    isDelivery,
    deliveryFee,
    availableIncentivesQuery,
    availableIncentives,
    couponDiscount,
    total,
    isFeePreviewPending,
    appliedIncentiveCodes,
    membershipDiscountApplied,
    membershipDiscountPercentShown,
    previewWithCodes,
    handleApplyIncentive,
    handleRemoveIncentive,
    handlePlaceOrder,
  };
}

export type CheckoutPaymentState = ReturnType<typeof useCheckoutPaymentState>;
