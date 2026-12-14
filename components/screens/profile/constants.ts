import type { MemberLevel } from '@/lib/cart-store';
import type { ReorderUnavailableItem } from '@/services/order.service';

export const LEVEL_BENEFITS: Record<
  MemberLevel,
  { discount: string; perks: string[] }
> = {
  silver: {
    discount: 'Giảm 5% cho mọi đơn hàng',
    perks: ['Giảm giá bánh sinh nhật', 'Nhận thông báo khuyến mãi sớm'],
  },
  gold: {
    discount: 'Giảm 10% cho mọi đơn hàng',
    perks: [
      'Giảm giá bánh sinh nhật',
      'Nhận thông báo khuyến mãi sớm',
      'Viết chữ trên bánh miễn phí',
      'Ưu tiên nhận bánh tại cửa hàng',
    ],
  },
  platinum: {
    discount: 'Giảm 15% cho mọi đơn hàng',
    perks: [
      'Giảm giá bánh sinh nhật',
      'Nhận thông báo khuyến mãi sớm',
      'Viết chữ trên bánh miễn phí',
      'Ưu tiên nhận bánh tại cửa hàng',
      'Hộp dùng thử miễn phí',
      'Nhân viên chăm sóc đơn riêng',
    ],
  },
};

export const MOCK_POINT_HISTORY = [
  { label: 'Đơn #BK20341', date: '15 thg 3', points: 90, type: 'earn' },
  { label: 'Đơn #BK20280', date: '01 thg 3', points: 41, type: 'earn' },
  { label: 'Thưởng giới thiệu', date: '20 thg 2', points: 50, type: 'earn' },
  { label: 'Đơn #BK20210', date: '14 thg 2', points: 76, type: 'earn' },
  { label: 'Đổi điểm lấy giảm giá', date: '14 thg 2', points: -100, type: 'redeem' },
];

export type ReorderFeedbackState = {
  orderId: string;
  tone: 'success' | 'warning' | 'danger';
  message: string;
  unavailableItems: ReorderUnavailableItem[];
  hasPreparedItems: boolean;
};
