'use client';

import type { CheckoutInfoState } from './useCheckoutInfoState';
import SavedAddressPicker from './SavedAddressPicker';

export default function CheckoutAddressSection({
  ctx,
}: {
  ctx: CheckoutInfoState;
}) {
  const {
    address,
    addressError,
    method,
    showSavedAddresses,
    pickerHandleRef,
    setSelectedAddressId,
    selectedAddressLineRef,
    fillFromSavedAddress,
    handleAddressChange,
    validateAddress,
  } = ctx;
  return (
    <>
          {showSavedAddresses && (
            <SavedAddressPicker
              onUseSaved={fillFromSavedAddress}
              onUseNew={() => {
                setSelectedAddressId(null);
                selectedAddressLineRef.current = null;
              }}
              handleRef={pickerHandleRef}
            />
          )}

          <div>
            <label className='text-xs font-semibold text-muted-foreground uppercase tracking-widest block mb-2.5'>
              Địa chỉ giao hàng {method === 'delivery' ? '' : '(không bắt buộc)'}
            </label>
            <textarea
              value={address}
              onChange={(e) => handleAddressChange(e.target.value)}
              onBlur={() => validateAddress(address, method)}
              placeholder={
                method === 'delivery'
                  ? 'Đường, phường/xã, quận/huyện, thành phố'
                  : 'Không bắt buộc khi nhận tại cửa hàng'
              }
              rows={3}
              className={`w-full px-5 py-3.5 rounded-2xl border bg-card text-sm text-foreground placeholder:text-muted-foreground transition-colors resize-none ${
                addressError
                  ? 'border-destructive focus:border-destructive'
                  : 'border-border focus:border-primary'
              }`}
            />
            {addressError && (
              <p className='text-xs text-destructive mt-1.5'>{addressError}</p>
            )}
          </div>
    </>
  );
}
