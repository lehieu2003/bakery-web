import { type NotificationDispatchEvent } from '@/lib/notifications/dispatcher.types';

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function normalizeSafeHttpUrl(value?: string | null): string | null {
  if (!value || !value.trim()) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function buildNotificationMessage(event: NotificationDispatchEvent): {
  title: string;
  content: string;
  subject: string;
  linkUrl?: string | null;
  imageUrl?: string | null;
} {
  const payload = event.payload ?? {};

  if (event.eventType === 'ORDER_STATUS_CHANGED') {
    const orderNumber =
      typeof payload.orderNumber === 'string' ? payload.orderNumber : null;
    const orderStatus =
      typeof payload.orderStatus === 'string' ? payload.orderStatus : 'UPDATED';
    const { title, content } = orderStatusMessage(
      orderStatus.toUpperCase(),
      orderNumber ? `#${orderNumber}` : 'của bạn',
    );

    return {
      title,
      content,
      subject: title,
      linkUrl: typeof payload.linkUrl === 'string' ? payload.linkUrl : null,
      imageUrl: typeof payload.imageUrl === 'string' ? payload.imageUrl : null,
    };
  }

  if (event.eventType === 'ACCOUNT_VERIFIED') {
    const displayName =
      typeof payload.userName === 'string' && payload.userName.trim()
        ? payload.userName.trim()
        : 'bạn';

    return {
      title: 'Tài khoản đã được xác minh',
      content: `Chào ${displayName}, tài khoản của bạn đã được xác minh thành công.`,
      subject: 'Xác minh tài khoản thành công',
      linkUrl: typeof payload.linkUrl === 'string' ? payload.linkUrl : null,
      imageUrl: typeof payload.imageUrl === 'string' ? payload.imageUrl : null,
    };
  }

  const campaignTitle =
    typeof payload.campaignTitle === 'string' && payload.campaignTitle.trim()
      ? payload.campaignTitle.trim()
      : 'Thông báo từ tiệm';
  const campaignContent =
    typeof payload.campaignContent === 'string' && payload.campaignContent.trim()
      ? payload.campaignContent.trim()
      : 'Tiệm có thông báo mới dành cho bạn.';

  return {
    title: campaignTitle,
    content: campaignContent,
    subject: campaignTitle,
    linkUrl: typeof payload.linkUrl === 'string' ? payload.linkUrl : null,
    imageUrl: typeof payload.imageUrl === 'string' ? payload.imageUrl : null,
  };
}

/**
 * What the customer reads (push, in-app, email subject) when their order
 * moves to [status]. [orderLabel] is `#BK…` or a generic fallback.
 */
export function orderStatusMessage(
  status: string,
  orderLabel: string,
): { title: string; content: string } {
  switch (status) {
    case 'PENDING':
      return {
        title: 'Đã nhận đơn hàng',
        content: `Đơn ${orderLabel} đã được ghi nhận, tiệm sẽ xác nhận sớm.`,
      };
    case 'CONFIRMED':
      return {
        title: 'Đơn hàng đã được xác nhận',
        content: `Đơn ${orderLabel} đã được xác nhận và sắp được chuẩn bị.`,
      };
    case 'PROCESSING':
      return {
        title: 'Đang chuẩn bị đơn hàng',
        content: `Tiệm đang chuẩn bị đơn ${orderLabel}.`,
      };
    case 'READY':
      return {
        title: 'Đơn hàng đã sẵn sàng',
        content: `Đơn ${orderLabel} đã sẵn sàng để nhận hoặc giao.`,
      };
    case 'COMPLETED':
      return {
        title: 'Đơn hàng đã hoàn tất',
        content: `Cảm ơn bạn! Đơn ${orderLabel} đã hoàn tất.`,
      };
    case 'CANCELLED':
      return {
        title: 'Đơn hàng đã bị huỷ',
        content: `Đơn ${orderLabel} đã bị huỷ. Liên hệ tiệm nếu bạn cần hỗ trợ.`,
      };
    default:
      return {
        title: 'Cập nhật đơn hàng',
        content: `Đơn ${orderLabel} vừa được cập nhật.`,
      };
  }
}

export function buildEmailHtml(args: {
  title: string;
  content: string;
  linkUrl?: string | null;
}): string {
  const safeTitle = escapeHtml(args.title);
  const safeContent = escapeHtml(args.content);
  const safeLinkUrl = normalizeSafeHttpUrl(args.linkUrl);
  const cta = safeLinkUrl
    ? `<p><a href="${escapeHtml(safeLinkUrl)}" style="display:inline-block;padding:10px 16px;background:#111;color:#fff;text-decoration:none;border-radius:6px;">Xem chi tiết</a></p>`
    : '';

  return `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;">
      <h2 style="margin:0 0 12px;">${safeTitle}</h2>
      <p style="margin:0 0 16px;">${safeContent}</p>
      ${cta}
    </div>
  `;
}

