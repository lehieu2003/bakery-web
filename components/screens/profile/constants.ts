import type { ReorderUnavailableItem } from '@/services/order.service';

/** Perks every member level actually gets, besides its discount. */
export const MEMBER_PERKS = [
  'Tích điểm mỗi lần mua hàng',
  'Hạng đã đạt không bị hạ',
];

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
