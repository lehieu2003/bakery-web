import type { Metadata } from 'next';
import SuccessScreen from '@/components/screens/SuccessScreen';

export const metadata: Metadata = {
  title: 'Xác nhận đơn hàng',
  description: 'Xác nhận đơn hàng Phương Loan Bakery.',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{
    order?: string;
    paymentStatus?: string;
    resultCode?: string;
  }>;
}) {
  const params = await searchParams;
  const orderNumber = params.order || 'N/A';
  // VNPay returns with paymentStatus, MoMo appends its own resultCode.
  const paymentFailed =
    params.paymentStatus === 'FAILED' ||
    (params.resultCode !== undefined && params.resultCode !== '0');
  return (
    <SuccessScreen orderNumber={orderNumber} paymentFailed={paymentFailed} />
  );
}
