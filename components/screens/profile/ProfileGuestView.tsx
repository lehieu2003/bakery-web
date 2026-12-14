'use client';

import { type MemberLevel } from '@/lib/cart-store';
import Link from 'next/link';
import { LEVEL_BENEFITS } from './constants';

export default function ProfileGuestView() {
  return (
      <div className='bg-background'>
        <div className='border-b border-border/60 bg-card'>
          <div className='max-w-7xl mx-auto px-6 lg:px-8 py-10'>
            <h1 className='font-serif text-3xl font-semibold text-foreground'>
              Thành viên
            </h1>
            <p className='text-muted-foreground text-sm mt-1'>
              Tham gia câu lạc bộ độc quyền và nhận ưu đãi cao cấp.
            </p>
          </div>
        </div>

        <div className='max-w-7xl mx-auto px-6 lg:px-8 py-12 flex flex-col lg:flex-row gap-12 items-start'>
          {/* Left CTA */}
          <div className='flex-1'>
            <h2 className='font-serif text-2xl font-semibold text-foreground mb-3'>
              Tham gia câu lạc bộ thành viên
            </h2>
            <p className='text-muted-foreground text-sm leading-relaxed mb-8 max-w-md'>
              Tích điểm với mỗi đơn hàng, mở khóa ưu đãi giảm giá đến 15% và
              trải nghiệm dịch vụ bánh cao cấp ở mọi hạng thành viên.
            </p>
            <div className='flex gap-4'>
              <Link
                href='/auth'
                className='px-8 py-3.5 bg-primary text-white rounded-full text-sm font-medium hover:bg-primary/90 transition-colors shadow-md'
              >
                Đăng nhập
              </Link>
              <Link
                href='/auth'
                className='px-8 py-3.5 border border-primary text-primary rounded-full text-sm font-medium hover:bg-primary/8 transition-colors'
              >
                Tạo tài khoản
              </Link>
            </div>
          </div>

          {/* Level cards */}
          <div className='w-full lg:w-auto flex flex-col sm:flex-row lg:flex-col gap-4 lg:min-w-64'>
            {(['silver', 'gold', 'platinum'] as MemberLevel[]).map((level) => {
              const styles: Record<
                MemberLevel,
                { border: string; bg: string; text: string; badge: string }
              > = {
                silver: {
                  border: 'border-slate-200',
                  bg: 'bg-slate-50',
                  text: 'text-slate-700',
                  badge: 'bg-slate-200 text-slate-700',
                },
                gold: {
                  border: 'border-amber-200',
                  bg: 'bg-amber-50',
                  text: 'text-amber-800',
                  badge: 'bg-amber-100 text-amber-800',
                },
                platinum: {
                  border: 'border-rose-200',
                  bg: 'bg-rose-50',
                  text: 'text-rose-800',
                  badge: 'bg-rose-100 text-rose-800',
                },
              };
              const s = styles[level];
              return (
                <div
                  key={level}
                  className={`flex-1 rounded-2xl border ${s.border} ${s.bg} p-5`}
                >
                  <span
                    className={`text-xs font-bold uppercase tracking-widest px-2 py-1 rounded-full ${s.badge}`}
                  >
                    {level}
                  </span>
                  <p className={`text-sm font-semibold ${s.text} mt-3 mb-1`}>
                    {LEVEL_BENEFITS[level].discount}
                  </p>
                  <ul className='space-y-0.5'>
                    {LEVEL_BENEFITS[level].perks.slice(0, 3).map((p) => (
                      <li key={p} className={`text-xs ${s.text} opacity-70`}>
                        · {p}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
  );
}
