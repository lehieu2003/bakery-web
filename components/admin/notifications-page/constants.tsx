import { Globe, EyeOff, Archive } from 'lucide-react';
import type { NotificationStatus } from '@/types/api.types';

export const statusConfig: Record<
  NotificationStatus,
  { label: string; icon: React.ReactNode; className: string }
> = {
  DRAFT: {
    label: 'Draft',
    icon: <EyeOff size={10} />,
    className: 'bg-muted text-muted-foreground',
  },
  PUBLISHED: {
    label: 'Published',
    icon: <Globe size={10} />,
    className: 'bg-emerald-500/10 text-emerald-600',
  },
  ARCHIVED: {
    label: 'Archived',
    icon: <Archive size={10} />,
    className: 'bg-amber-500/10 text-amber-600',
  },
};

export function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}
