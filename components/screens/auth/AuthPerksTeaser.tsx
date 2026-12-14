'use client';

import { Check } from 'lucide-react';

export default function AuthPerksTeaser() {
  return (
                <div className='bg-secondary/70 rounded-xl p-4 mb-6 space-y-2'>
                  {[
                    'Giảm đến 15% cho mỗi đơn hàng',
                    'Tích điểm với mỗi lần mua hàng',
                    'Ưu đãi độc quyền dành riêng cho thành viên',
                  ].map((perk) => (
                    <div key={perk} className='flex items-center gap-2.5'>
                      <span className='w-4 h-4 rounded-full bg-primary/15 flex items-center justify-center shrink-0'>
                        <Check
                          size={10}
                          className='text-primary'
                          strokeWidth={3}
                        />
                      </span>
                      <span className='text-xs text-foreground'>{perk}</span>
                    </div>
                  ))}
                </div>
  );
}
