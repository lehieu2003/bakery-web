'use client';

import type { CheckoutInfoState } from './useCheckoutInfoState';

export default function CheckoutContinueButton({
  ctx,
}: {
  ctx: CheckoutInfoState;
}) {
  const {
    setCheckoutInfo,
    router,
    name,
    phone,
    email,
    address,
    method,
    showSavedAddresses,
    pickerHandleRef,
    isSavingNewAddress,
    setIsSavingNewAddress,
    selectedAddressId,
    validatePhone,
    validateEmail,
    validateAddress,
  } = ctx;
  return (
    <>
          <button
            onClick={async () => {
              if (!validatePhone(phone)) return;
              if (!validateEmail(email)) return;
              if (!validateAddress(address, method)) return;

              if (showSavedAddresses) {
                setIsSavingNewAddress(true);
                try {
                  const saved = await pickerHandleRef.current?.saveNewAddress({
                    fullName: name,
                    phone,
                  });
                  if (saved === false) return;
                } finally {
                  setIsSavingNewAddress(false);
                }
              }

              setCheckoutInfo({
                customerName: name.trim(),
                customerPhone: phone.replace(/[\s.-]/g, ''),
                customerEmail: email.trim() || undefined,
                customerAddress: address.trim() || undefined,
                deliveryMethod: method,
                addressId: selectedAddressId ?? undefined,
              });
              router.push('/checkout/payment');
            }}
            disabled={
              !name.trim() ||
              !phone.trim() ||
              (method === 'delivery' && !address.trim()) ||
              isSavingNewAddress
            }
            className='w-full py-4 bg-primary text-white rounded-full font-medium text-sm shadow-md hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed'
          >
            Tiếp tục thanh toán
          </button>
    </>
  );
}
