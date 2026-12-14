'use client';

import { LogOut } from 'lucide-react';
import { type MemberLevel } from '@/lib/cart-store';
import Link from 'next/link';

type LevelStyle = { bg: string; text: string; border: string; barColor: string };

export default function ProfileHero({
  lc,
  displayName,
  userLevel,
  userPoints,
  handleLogout,
}: {
  lc: LevelStyle;
  displayName: string;
  userLevel: MemberLevel;
  userPoints: number;
  handleLogout: () => void;
}) {
  return (
    <>
      <div className={`bg-gradient-to-br ${lc.bg} border-b ${lc.border}`}>
        <div className='max-w-7xl mx-auto px-6 lg:px-8 py-10 flex items-center justify-between'>
          <div className='flex items-center gap-6'>
            <div
              className={`w-20 h-20 rounded-full border-2 ${lc.border} bg-white/80 flex items-center justify-center flex-shrink-0`}
            >
              <span className={`font-serif text-3xl font-bold ${lc.text}`}>
                {displayName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className={`font-serif text-2xl font-semibold ${lc.text}`}>
                {displayName}
              </p>
              <span
                className={`text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/60 ${lc.text} inline-block mt-1`}
              >
                Thành viên hạng {userLevel}
              </span>
            </div>
          </div>
          <div className='flex items-center gap-6'>
            <div className='text-right'>
              <p className={`font-serif text-3xl font-bold ${lc.text}`}>
                {userPoints.toLocaleString()}
              </p>
              <p className={`text-sm ${lc.text} opacity-70`}>điểm tích luỹ</p>
            </div>
            <button
              onClick={handleLogout}
              className='flex items-center gap-2 px-4 py-2 rounded-full border border-current/20 text-sm font-medium text-muted-foreground hover:bg-background/60 transition-colors'
              aria-label='Đăng xuất'
            >
              <LogOut size={15} />
              Đăng xuất
            </button>
            <Link
              href='/xoa-tai-khoan'
              className='text-xs text-muted-foreground underline-offset-4 hover:text-destructive hover:underline'
            >
              Xóa tài khoản
            </Link>
          </div>
        </div>

        {/* Progress */}
        <div className='max-w-7xl mx-auto px-6 lg:px-8 pb-8'>
          <div className='max-w-sm'>
            <div className='h-2 rounded-full bg-white/60 overflow-hidden mb-2'>
              <div
                className={`h-full rounded-full ${lc.barColor}`}
                style={{ width: '84%' }}
              />
            </div>
            <p className={`text-xs ${lc.text} opacity-70`}>
              {userLevel !== 'platinum'
                ? 'Còn 60 điểm nữa để lên hạng Platinum'
                : 'Bạn đã đạt hạng cao nhất của chúng tôi. Cảm ơn sự gắn bó của bạn.'}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
