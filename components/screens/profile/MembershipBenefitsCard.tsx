'use client';

import { type MemberLevel } from '@/lib/cart-store';
import { useMemberLevelDiscounts } from '@/hooks/use-member-level-discounts';
import { MEMBER_PERKS } from './constants';

export default function MembershipBenefitsCard({
  userLevel,
}: {
  userLevel: MemberLevel;
}) {
  const { discounts } = useMemberLevelDiscounts();
  return (
          <div className='bg-card rounded-2xl border border-border/50 p-6'>
            <h2 className='font-serif text-lg font-semibold text-foreground mb-5'>
              Quyền lợi thành viên
            </h2>
            <div className='space-y-3'>
              {(['silver', 'gold', 'platinum'] as MemberLevel[]).map(
                (level) => {
                  const isCurrent = userLevel === level;
                  const isUnlocked =
                    ['silver', 'gold', 'platinum'].indexOf(level) <=
                    ['silver', 'gold', 'platinum'].indexOf(userLevel);
                  return (
                    <div
                      key={level}
                      className={`rounded-xl p-4 border ${isCurrent ? 'border-primary bg-primary/8' : 'border-border bg-secondary/30'}`}
                    >
                      <div className='flex items-center gap-2 mb-1.5'>
                        <span
                          className={`text-xs font-bold uppercase tracking-wider capitalize ${isCurrent ? 'text-primary' : isUnlocked ? 'text-foreground' : 'text-muted-foreground'}`}
                        >
                          {level}
                        </span>
                        {isCurrent && (
                          <span className='text-xs bg-primary text-white px-1.5 py-0.5 rounded-full font-semibold'>
                            Hiện tại

                          </span>
                        )}
                      </div>
                      <p
                        className={`text-sm font-semibold mb-2 ${isCurrent ? 'text-primary' : isUnlocked ? 'text-accent' : 'text-muted-foreground'}`}
                      >
                        Giảm {discounts[level]}% cho mọi đơn hàng
                      </p>
                      <div className='flex flex-wrap gap-1.5'>
                        {MEMBER_PERKS.map((perk) => (
                          <span
                            key={perk}
                            className={`text-xs px-2 py-0.5 rounded-full ${isUnlocked ? 'bg-background text-foreground border border-border' : 'bg-border/40 text-muted-foreground'}`}
                          >
                            {perk}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          </div>
  );
}
