import { type NotificationDispatchStatus } from '@prisma/client';

export type NotificationEventType =
  | 'ORDER_STATUS_CHANGED'
  | 'ACCOUNT_VERIFIED'
  | 'CAMPAIGN_TRIGGERED';

export type NotificationDispatchEvent = {
  eventType: NotificationEventType;
  entityId: string;
  correlationKey: string;
  occurredAt?: Date;
  targetUserId?: string | null;
  targetEmail?: string | null;
  payload?: Record<string, unknown>;
};

export type DispatchLifecyclePayload = {
  status: NotificationDispatchStatus;
  attemptCount: number;
  channel: string | null;
  error: string | null;
  notificationId: string | null;
  processedAt: Date;
};

export type NotificationDispatchDeps = {
  now: () => Date;
  sleep: (ms: number) => Promise<void>;
  logEvent: (event: string, payload: Record<string, unknown>) => void;
  ensureDispatchStart: (event: NotificationDispatchEvent) => Promise<{
    dispatchId: string | null;
    replayed: boolean;
  }>;
  resolveCreatorId: (
    event: NotificationDispatchEvent,
  ) => Promise<string | null>;
  createInAppNotification: (args: {
    creatorId: string;
    title: string;
    content: string;
    targetUserId: string | null;
    linkUrl?: string | null;
    imageUrl?: string | null;
    publishedAt: Date;
  }) => Promise<{ id: string }>;
  finalizeDispatch: (
    correlationKey: string,
    payload: DispatchLifecyclePayload,
  ) => Promise<void>;
  sendEmail: (args: {
    to: string;
    subject: string;
    html: string;
  }) => Promise<boolean>;
  isPushEnabled: () => boolean;
  findActiveDeviceTokens: (userId: string) => Promise<string[]>;
  sendTopicPush: (args: {
    topic: string;
    title: string;
    body: string;
    data?: Record<string, string>;
    imageUrl?: string | null;
  }) => Promise<unknown>;
  sendPush: (args: {
    tokens: string[];
    title: string;
    body: string;
    data?: Record<string, string>;
    linkUrl?: string | null;
  }) => Promise<{
    attempted: number;
    successCount: number;
    failureCount: number;
    successfulTokens: string[];
    permanentFailureTokens: string[];
    retryableFailureTokens: string[];
  }>;
  deactivateDeviceTokens: (tokens: string[], now: Date) => Promise<void>;
  createPushLogs: (args: {
    userId: string | null;
    eventType: string;
    correlationKey: string;
    orderId: string | null;
    transactionId: string | null;
    attempt: string | null;
    providerResponseClass: 'SUCCESS' | 'PARTIAL_FAILURE' | 'TOTAL_FAILURE' | 'SKIPPED';
    retryable: boolean;
    successfulTokens: string[];
    permanentFailureTokens: string[];
    retryableFailureTokens: string[];
    attemptedAt: Date;
    errorSummary: string | null;
  }) => Promise<void>;
};

export type DispatchOptions = {
  maxEmailAttempts?: number;
  backoffMs?: number;
};

export const DEFAULT_MAX_EMAIL_ATTEMPTS = 3;
export const DEFAULT_BACKOFF_MS = 250;
