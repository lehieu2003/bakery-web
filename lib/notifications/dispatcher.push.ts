import { type NotificationDispatchEvent } from '@/lib/notifications/dispatcher.types';

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

export function isRetryablePushError(error: unknown): boolean {
  const message = getErrorMessage(error).toLowerCase();
  if (
    message.includes('credentials are missing') ||
    message.includes('invalid-registration-token') ||
    message.includes('registration-token-not-registered')
  ) {
    return false;
  }
  return true;
}

export function classifyPushProviderResponse(args: {
  attempted: number;
  successCount: number;
  failureCount: number;
}): 'SUCCESS' | 'PARTIAL_FAILURE' | 'TOTAL_FAILURE' | 'SKIPPED' {
  if (args.attempted === 0) return 'SKIPPED';
  if (args.failureCount === 0) return 'SUCCESS';
  if (args.successCount > 0) return 'PARTIAL_FAILURE';
  return 'TOTAL_FAILURE';
}

/**
 * Data sent with a push, read by the app to open the right screen on tap:
 * the order for ORDER_STATUS_CHANGED, the notifications list otherwise.
 */
export function pushData(event: NotificationDispatchEvent): Record<string, string> {
  const data: Record<string, string> = {
    eventType: event.eventType,
    entityId: event.entityId,
    correlationKey: event.correlationKey,
  };
  const orderNumber = event.payload?.orderNumber;
  if (typeof orderNumber === 'string' && orderNumber) {
    data.orderNumber = orderNumber;
  }
  return data;
}

