'use client';

import { useImperativeHandle, useState, type RefObject } from 'react';
import { useAddresses, useCreateAddress } from '@/hooks/use-addresses';
import type { Address } from '@/types/api.types';
import { addressToOneLine } from './helpers';

export type SavedAddressPickerHandle = {
  // Runs on the checkout form's valid submit. Returns false when the save was
  // requested but failed (the message is rendered inside the picker) so the
  // caller can abort navigation.
  saveNewAddress: (contact: {
    fullName: string;
    phone: string;
  }) => Promise<boolean>;
};

export default function SavedAddressPicker({
  onUseSaved,
  onUseNew,
  handleRef,
}: {
  onUseSaved: (address: Address) => void;
  onUseNew?: () => void;
  handleRef: RefObject<SavedAddressPickerHandle | null>;
}) {
  const addressesQuery = useAddresses();
  const addresses = addressesQuery.data ?? [];
  const {
    mutateAsync: createAddress,
    isPending: isSavingAddress,
  } = useCreateAddress();
  const [selectedId, setSelectedId] = useState<string | 'new' | null>(null);
  const [saveRequested, setSaveRequested] = useState(false);
  const [street, setStreet] = useState('');
  const [ward, setWard] = useState('');
  const [district, setDistrict] = useState('');
  const [province, setProvince] = useState('');
  const [saveError, setSaveError] = useState('');

  useImperativeHandle(handleRef, () => ({
    saveNewAddress: async (contact) => {
      if (!saveRequested) return true;

      const payload = {
        fullName: contact.fullName.trim(),
        phone: contact.phone.trim(),
        street: street.trim(),
        ward: ward.trim(),
        district: district.trim(),
        province: province.trim(),
      };
      if (
        !payload.street ||
        !payload.ward ||
        !payload.district ||
        !payload.province
      ) {
        setSaveError(
          'Điền đầy đủ đường, phường/xã, quận/huyện và tỉnh/thành để lưu địa chỉ này.',
        );
        return false;
      }

      try {
        await createAddress(payload);
        return true;
      } catch {
        setSaveError(
          'Không lưu được địa chỉ. Bạn có thể thử lại hoặc tiếp tục mà không lưu.',
        );
        return false;
      }
    },
  }));

  // Authenticated members with no saved addresses keep the free-text flow.
  if (addresses.length === 0) {
    return null;
  }

  const radioCardClass = (isSelected: boolean) =>
    `w-full text-left rounded-2xl border p-4 transition-colors ${
      isSelected
        ? 'bg-primary/10 border-primary'
        : 'border-border bg-card hover:border-primary/50'
    }`;

  return (
    <div>
      <label className='text-xs font-semibold text-muted-foreground uppercase tracking-widest block mb-2.5'>
        Địa chỉ đã lưu
      </label>
      <div
        role='radiogroup'
        aria-label='Danh sách địa chỉ đã lưu'
        className='space-y-2.5 mb-4'
      >
        {addresses.map((savedAddress) => (
          <button
            key={savedAddress.id}
            type='button'
            role='radio'
            aria-checked={selectedId === savedAddress.id}
            onClick={() => {
              setSelectedId(savedAddress.id);
              setSaveRequested(false);
              setSaveError('');
              onUseSaved(savedAddress);
            }}
            className={radioCardClass(selectedId === savedAddress.id)}
          >
            <div className='flex items-center justify-between gap-2'>
              <span className='text-sm font-semibold text-foreground'>
                {savedAddress.fullName}
              </span>
              {savedAddress.isDefault && (
                <span className='text-xs bg-primary text-white px-1.5 py-0.5 rounded-full font-semibold'>
                  Mặc định
                </span>
              )}
            </div>
            <p className='text-xs text-muted-foreground mt-0.5'>
              {savedAddress.phone}
            </p>
            <p className='text-xs text-muted-foreground'>
              {addressToOneLine(savedAddress)}
            </p>
          </button>
        ))}
        <button
          type='button'
          role='radio'
          aria-checked={selectedId === 'new'}
          onClick={() => {
            setSelectedId('new');
            onUseNew?.();
          }}
          className={radioCardClass(selectedId === 'new')}
        >
          <span className='text-sm font-medium text-foreground'>
            Dùng địa chỉ mới
          </span>
        </button>
      </div>

      {selectedId === 'new' && (
        <div className='rounded-2xl border border-border bg-secondary/40 p-4 mb-4 space-y-3'>
          <label className='flex items-center gap-2 text-sm text-foreground'>
            <input
              type='checkbox'
              checked={saveRequested}
              onChange={(e) => {
                setSaveRequested(e.target.checked);
                if (!e.target.checked) setSaveError('');
              }}
              disabled={isSavingAddress}
            />
            Lưu địa chỉ này cho lần sau
          </label>
          {saveRequested && (
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <input
                type='text'
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder='Đường'
                aria-label='Đường'
                className='px-4 py-2.5 rounded-xl border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:border-primary transition-colors'
              />
              <input
                type='text'
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                placeholder='Phường/Xã'
                aria-label='Phường/Xã'
                className='px-4 py-2.5 rounded-xl border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:border-primary transition-colors'
              />
              <input
                type='text'
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder='Quận/Huyện'
                aria-label='Quận/Huyện'
                className='px-4 py-2.5 rounded-xl border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:border-primary transition-colors'
              />
              <input
                type='text'
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                placeholder='Tỉnh/Thành phố'
                aria-label='Tỉnh/Thành phố'
                className='px-4 py-2.5 rounded-xl border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:border-primary transition-colors'
              />
            </div>
          )}
          {saveError && (
            <p className='text-xs text-destructive' aria-live='polite'>
              {saveError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

