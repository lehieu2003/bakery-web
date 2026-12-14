import { MemberLevel } from '@/lib/admin-data';

export type LevelFilter = 'ALL' | MemberLevel;

export interface CustomerData {
  id: string;
  name: string | null;
  email: string;
  phone: string | null | undefined;
  level: MemberLevel;
  points: number;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
}
