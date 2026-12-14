'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function ProductSeoSection() {
  return (
          <div className='bg-card rounded-xl border border-border p-5 shadow-sm space-y-4'>
            <h2 className='font-serif text-sm font-semibold text-foreground pb-2 border-b border-border'>
              SEO (Optional)
            </h2>
            <div>
              <Label className='text-xs font-medium'>Meta Title</Label>
              <Input
                className='h-8 text-xs mt-1.5'
                placeholder='Page title for search engines'
              />
            </div>
            <div>
              <Label className='text-xs font-medium'>Meta Description</Label>
              <Textarea
                className='text-xs mt-1.5 resize-none'
                rows={2}
                placeholder='Description shown in search results...'
              />
            </div>
          </div>
  );
}
