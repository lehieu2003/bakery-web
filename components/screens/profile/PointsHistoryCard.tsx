'use client';

import { MOCK_POINT_HISTORY } from './constants';

export default function PointsHistoryCard() {
  return (
          <div className='bg-card rounded-2xl border border-border/50 p-6'>
            <h2 className='font-serif text-lg font-semibold text-foreground mb-5'>
              Lịch sử điểm
            </h2>
            <div className='space-y-3'>
              {MOCK_POINT_HISTORY.map((entry, i) => (
                <div
                  key={i}
                  className='flex items-center justify-between py-1.5 border-b border-border/40 last:border-0'
                >
                  <div>
                    <p className='text-sm font-medium text-foreground'>
                      {entry.label}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      {entry.date}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold ${entry.type === 'earn' ? 'text-primary' : 'text-muted-foreground'}`}
                  >
                    {entry.type === 'earn' ? '+' : ''}
                    {entry.points}
                  </span>
                </div>
              ))}
            </div>
          </div>
  );
}
