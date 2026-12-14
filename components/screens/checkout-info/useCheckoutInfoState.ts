'use client';

import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/lib/cart-store';
import { useMembershipBenefits } from '@/hooks/use-membership-benefits';
import type { Address } from '@/types/api.types';
import { useRouter } from 'next/navigation';
import { useOptionalAuth, addressToOneLine } from './helpers';
import type { SavedAddressPickerHandle } from './SavedAddressPicker';

export function useCheckoutInfoState() {
  const { user, cart, setCheckoutInfo, checkoutInfo } = useCart();
  const router = useRouter();
  const membershipBenefitsQuery = useMembershipBenefits({
    enabled: Boolean(user),
  });
  const discountPercent =
    membershipBenefitsQuery.data?.benefits.currentTier?.discountPercent ?? 0;
  const memberLabel =
    membershipBenefitsQuery.data?.benefits.currentTier?.label ??
    user?.level ??
    'Thành viên';
  const membershipPoints =
    membershipBenefitsQuery.data?.user?.points ?? user?.points ?? 0;
  const eligibilityMessage = membershipBenefitsQuery.isLoading
    ? 'Đang kiểm tra ưu đãi thành viên...'
    : membershipBenefitsQuery.data?.benefits.eligibility?.message ??
      'Tạm thời không hiển thị được ưu đãi thành viên.';
  const [name, setName] = useState(
    checkoutInfo?.customerName || user?.name || '',
  );
  const [phone, setPhone] = useState(checkoutInfo?.customerPhone || '');
  const [email, setEmail] = useState(checkoutInfo?.customerEmail || '');
  const [address, setAddress] = useState(checkoutInfo?.customerAddress || '');
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [addressError, setAddressError] = useState('');
  const [method, setMethod] = useState<'pickup' | 'delivery'>(
    checkoutInfo?.deliveryMethod || 'pickup',
  );
  const auth = useOptionalAuth();
  const showSavedAddresses = auth?.isAuthenticated === true;
  // The one-shot useState initializers above run before auth resolves on a
  // direct load — sync contact fields from the profile once the user arrives,
  // without overwriting anything already typed or restored from the draft.
  useEffect(() => {
    const profile = auth?.user;
    if (!profile) return;
    if (!checkoutInfo?.customerName) {
      setName((current) => current || profile.name || '');
    }
    if (!checkoutInfo?.customerPhone) {
      setPhone((current) => current || profile.phone || '');
    }
  }, [auth?.user, checkoutInfo?.customerName, checkoutInfo?.customerPhone]);
  const pickerHandleRef = useRef<SavedAddressPickerHandle | null>(null);
  const [isSavingNewAddress, setIsSavingNewAddress] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    checkoutInfo?.addressId ?? null,
  );
  // One-line text of the currently selected saved card. Hand-edits that no
  // longer match it must drop the id, or the backend would snapshot the saved
  // address and silently discard the edited text.
  const selectedAddressLineRef = useRef<string | null>(null);

  const fillFromSavedAddress = (savedAddress: Address) => {
    setName(savedAddress.fullName);
    setPhone(savedAddress.phone);
    setAddress(addressToOneLine(savedAddress));
    setPhoneError('');
    setAddressError('');
    setSelectedAddressId(savedAddress.id);
    selectedAddressLineRef.current = addressToOneLine(savedAddress);
  };

  const handleAddressChange = (nextAddress: string) => {
    setAddress(nextAddress);
    if (
      selectedAddressId !== null &&
      nextAddress !== selectedAddressLineRef.current
    ) {
      setSelectedAddressId(null);
      selectedAddressLineRef.current = null;
    }
    if (addressError) validateAddress(nextAddress, method);
  };

  // Vietnamese phone: 0xx or +84xx, 9-11 digits
  const VN_PHONE_REGEX = /^(0|\+84)(3|5|7|8|9)\d{8}$/;

  function validatePhone(value: string): boolean {
    const cleaned = value.replace(/[\s.-]/g, '');
    if (!cleaned) {
      setPhoneError('Vui lòng nhập số điện thoại');
      return false;
    }
    if (!VN_PHONE_REGEX.test(cleaned)) {
      setPhoneError('Số điện thoại chưa hợp lệ');
      return false;
    }
    setPhoneError('');
    return true;
  }

  function validateEmail(value: string): boolean {
    const trimmed = value.trim();
    if (!trimmed) {
      setEmailError('');
      return true;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setEmailError('Email chưa hợp lệ');
      return false;
    }

    setEmailError('');
    return true;
  }

  function validateAddress(value: string, collectionMethod: 'pickup' | 'delivery'): boolean {
    if (collectionMethod === 'pickup') {
      setAddressError('');
      return true;
    }

    if (!value.trim()) {
      setAddressError('Vui lòng nhập địa chỉ giao hàng');
      return false;
    }

    setAddressError('');
    return true;
  }

  const cakeItems = cart.filter((i) => i.type === 'cake');
  const pickupDates = [
    ...new Set(cakeItems.map((i) => i.pickupDate).filter(Boolean)),
  ];

  return {
    user,
    cart,
    setCheckoutInfo,
    checkoutInfo,
    router,
    membershipBenefitsQuery,
    discountPercent,
    memberLabel,
    membershipPoints,
    eligibilityMessage,
    name,
    setName,
    phone,
    setPhone,
    email,
    setEmail,
    address,
    setAddress,
    phoneError,
    setPhoneError,
    emailError,
    setEmailError,
    addressError,
    setAddressError,
    method,
    setMethod,
    auth,
    showSavedAddresses,
    pickerHandleRef,
    isSavingNewAddress,
    setIsSavingNewAddress,
    selectedAddressId,
    setSelectedAddressId,
    selectedAddressLineRef,
    fillFromSavedAddress,
    handleAddressChange,
    VN_PHONE_REGEX,
    cakeItems,
    pickupDates,
    validatePhone,
    validateEmail,
    validateAddress,
  };
}

export type CheckoutInfoState = ReturnType<typeof useCheckoutInfoState>;
