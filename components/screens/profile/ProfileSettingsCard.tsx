'use client';

import { useAuth } from '@/providers/auth-provider';
import type { Dispatch, SetStateAction } from 'react';

type ProfileAuthUser = NonNullable<ReturnType<typeof useAuth>['user']>;

export default function ProfileSettingsCard({
  authUser,
  isEditingProfile,
  profileName,
  profilePhone,
  userPoints,
  isUpdatingProfile,
  setDraftProfile,
  handleSaveProfile,
}: {
  authUser: ProfileAuthUser;
  isEditingProfile: boolean;
  profileName: string;
  profilePhone: string;
  userPoints: number;
  isUpdatingProfile: boolean;
  setDraftProfile: Dispatch<
    SetStateAction<{ name: string; phone: string } | null>
  >;
  handleSaveProfile: () => void;
}) {
  return (
          <div className='bg-card rounded-2xl border border-border/50 p-6'>
            <div className='flex items-center justify-between mb-4'>
              <h2 className='font-serif text-lg font-semibold text-foreground'>
                Cài đặt hồ sơ
              </h2>
              {!isEditingProfile ? (
                <button
                  onClick={() =>
                    setDraftProfile({
                      name: authUser.name ?? '',
                      phone: authUser.phone ?? '',
                    })
                  }
                  className='text-sm font-medium text-primary hover:opacity-80'
                >
                  Sửa
                </button>
              ) : null}
            </div>

            <div className='space-y-3'>
              <label className='block'>
                <span className='text-xs text-muted-foreground'>Họ tên</span>
                <input
                  value={profileName}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({
                      name: e.target.value,
                      phone: prev?.phone ?? authUser.phone ?? '',
                    }))
                  }
                  disabled={!isEditingProfile || isUpdatingProfile}
                  className='mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary disabled:opacity-60'
                  placeholder='Tên của bạn'
                />
              </label>

              <label className='block'>
                <span className='text-xs text-muted-foreground'>Số điện thoại</span>
                <input
                  value={profilePhone}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({
                      name: prev?.name ?? authUser.name ?? '',
                      phone: e.target.value,
                    }))
                  }
                  disabled={!isEditingProfile || isUpdatingProfile}
                  className='mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary disabled:opacity-60'
                  placeholder='Số điện thoại của bạn'
                />
              </label>

              <label className='block'>
                <span className='text-xs text-muted-foreground'>
                  Hạng thành viên
                </span>
                <input
                  value={authUser.memberLevel ?? 'SILVER'}
                  readOnly
                  className='mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm text-muted-foreground'
                />
              </label>

              <label className='block'>
                <span className='text-xs text-muted-foreground'>
                  Điểm tích luỹ
                </span>
                <input
                  value={String(userPoints)}
                  readOnly
                  className='mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm text-muted-foreground'
                />
              </label>
            </div>

            {isEditingProfile ? (
              <div className='mt-4 flex gap-2'>
                <button
                  onClick={handleSaveProfile}
                  disabled={isUpdatingProfile}
                  className='rounded-full bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-60'
                >
                  {isUpdatingProfile ? 'Đang lưu…' : 'Lưu'}
                </button>
                <button
                  onClick={() => {
                    setDraftProfile(null);
                  }}
                  disabled={isUpdatingProfile}
                  className='rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary disabled:opacity-60'
                >
                  Hủy
                </button>
              </div>
            ) : null}
          </div>
  );
}
