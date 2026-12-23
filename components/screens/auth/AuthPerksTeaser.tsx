'use client';

import { Check } from 'lucide-react';
import { useMemberLevelDiscounts } from '@/hooks/use-member-level-discounts';

export default function AuthPerksTeaser() {
  const { maxDiscount } = useMemberLevelDiscounts();
  return (
                <div className='bg-secondary/70 rounded-xl p-4 mb-6 space-y-2'>
                  {[
                    `Giảm đến ${maxDiscount}% cho mỗi đơn hàng`,
                    'Tích điểm với mỗi lần mua hàng',
                    'Hạng đã đạt không bị hạ, điểm không hết hạn',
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
