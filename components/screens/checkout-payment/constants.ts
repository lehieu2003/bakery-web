import { Banknote, Wallet, CreditCard } from 'lucide-react';

export const PAYMENT_METHODS = [
  {
    id: 'COD' as const,
    label: 'Tiền mặt khi nhận',
    icon: Banknote,
    desc: 'Thanh toán bằng tiền mặt khi nhận bánh',
  },
  {
    id: 'MOMO' as const,
    label: 'MoMo',
    icon: Wallet,
    desc: 'Thanh toán qua ví điện tử MoMo',
    logo: '/images/momo-logo.png',
  },
  {
    id: 'VNPAY' as const,
    label: 'VNPAY',
    icon: CreditCard,
    desc: 'Thanh toán qua VNPAY (QR code, thẻ ATM, Visa, MasterCard)',
  },
  {
    id: 'BANK_TRANSFER' as const,
    label: 'Chuyển khoản ngân hàng',
    icon: Wallet,
    desc: 'Chuyển khoản và xác nhận thanh toán sau khi đặt bánh',
  },
];
