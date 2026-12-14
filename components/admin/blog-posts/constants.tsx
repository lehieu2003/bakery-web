import { Globe, EyeOff, Archive } from 'lucide-react';
import type { BlogPostStatus } from '@/types/api.types';

export const statusConfig: Record<
  BlogPostStatus,
  { label: string; icon: React.ReactNode; className: string }
> = {
  DRAFT: {
    label: 'Nháp',
    icon: <EyeOff size={10} />,
    className: 'bg-muted text-muted-foreground',
  },
  PUBLISHED: {
    label: 'Đã xuất bản',
    icon: <Globe size={10} />,
    className: 'bg-emerald-500/10 text-emerald-600',
  },
  ARCHIVED: {
    label: 'Lưu trữ',
    icon: <Archive size={10} />,
    className: 'bg-amber-500/10 text-amber-600',
  },
};
