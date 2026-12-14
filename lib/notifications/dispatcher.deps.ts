import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { emailService } from '@/lib/email';
import { sendTopicPushNotification, sendTransactionalPushNotification } from '@/lib/notifications/firebase';
import { type NotificationDispatchDeps } from '@/lib/notifications/dispatcher.types';

export const defaultDeps: NotificationDispatchDeps = {
  now: () => new Date(),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  logEvent: (event, payload) => {
    console.info(
      JSON.stringify({
        event,
        scope: 'notification.dispatch',
        ...payload,
      }),
    );
  },
  ensureDispatchStart: async (event) => {
    try {
      const created = await prisma.notificationDispatch.create({
        data: {
          correlationKey: event.correlationKey,
          eventType: event.eventType,
          entityId: event.entityId,
          targetUserId: event.targetUserId ?? null,
          targetEmail: event.targetEmail ?? null,
          status: 'PENDING',
        },
        select: { id: true },
      });
      return { dispatchId: created.id, replayed: false };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return { dispatchId: null, replayed: true };
      }
      throw error;
    }
  },
  resolveCreatorId: async (event) => {
    if (event.targetUserId) return event.targetUserId;

    const admin = await prisma.user.findFirst({
      where: { role: 'ADMIN', isActive: true },
      select: { id: true },
      orderBy: { createdAt: 'asc' },
    });
    return admin?.id ?? null;
  },
  createInAppNotification: async (args) =>
    prisma.notification.create({
      data: {
        title: args.title,
        content: args.content,
        audience: args.targetUserId ? 'USER' : 'GLOBAL',
        targetUserId: args.targetUserId,
        linkUrl: args.linkUrl ?? null,
        imageUrl: args.imageUrl ?? null,
        status: 'PUBLISHED',
        publishedAt: args.publishedAt,
        createdById: args.creatorId,
      },
      select: { id: true },
    }),
  finalizeDispatch: async (correlationKey, payload) => {
    await prisma.notificationDispatch.update({
      where: { correlationKey },
      data: {
        status: payload.status,
        attemptCount: payload.attemptCount,
        channel: payload.channel,
        error: payload.error,
        notificationId: payload.notificationId,
        processedAt: payload.processedAt,
      },
    });
  },
  sendEmail: (args) => emailService.send(args.to, args.subject, args.html),
  isPushEnabled: () => process.env.PUSH_TX_ENABLED === 'true',
  findActiveDeviceTokens: async (userId) => {
    const records = await prisma.deviceToken.findMany({
      where: { userId, isActive: true },
      select: { token: true },
      orderBy: { updatedAt: 'desc' },
    });
    return records.map((record) => record.token);
  },
  sendPush: sendTransactionalPushNotification,
  sendTopicPush: sendTopicPushNotification,
  deactivateDeviceTokens: async (tokens, now) => {
    if (tokens.length === 0) return;
    await prisma.deviceToken.updateMany({
      where: { token: { in: tokens }, isActive: true },
      data: {
        isActive: false,
        deactivatedAt: now,
      },
    });
  },
  createPushLogs: async ({
    userId,
    eventType,
    correlationKey,
    orderId,
    transactionId,
    attempt,
    providerResponseClass,
    retryable,
    successfulTokens,
    permanentFailureTokens,
    retryableFailureTokens,
    attemptedAt,
    errorSummary,
  }) => {
    const rows: Array<{
      userId: string | null;
      token: string | null;
      eventType: string;
      correlationKey: string;
      status: string;
      error: string | null;
      metadata: Record<string, string | null>;
    }> = [
      ...successfulTokens.map((token) => ({
        userId,
        token,
        eventType,
        correlationKey,
        status: 'SUCCESS',
        error: null,
        metadata: {
          failureType: null,
          providerResponseClass,
          retryable: String(retryable),
          orderId,
          transactionId,
          attempt,
          loggedAt: attemptedAt.toISOString(),
        },
      })),
      ...permanentFailureTokens.map((token) => ({
        userId,
        token,
        eventType,
        correlationKey,
        status: 'FAILED',
        error: 'permanent_token_error',
        metadata: {
          failureType: 'permanent',
          providerResponseClass,
          retryable: 'false',
          orderId,
          transactionId,
          attempt,
          loggedAt: attemptedAt.toISOString(),
        },
      })),
      ...retryableFailureTokens.map((token) => ({
        userId,
        token,
        eventType,
        correlationKey,
        status: 'FAILED',
        error: 'retryable_provider_error',
        metadata: {
          failureType: 'retryable',
          providerResponseClass,
          retryable: 'true',
          orderId,
          transactionId,
          attempt,
          loggedAt: attemptedAt.toISOString(),
        },
      })),
    ];

    if (rows.length === 0 && errorSummary) {
      rows.push({
        userId,
        token: null,
        eventType,
        correlationKey,
        status: 'FAILED',
        error: errorSummary,
        metadata: {
          failureType: 'dispatch_setup',
          providerResponseClass,
          retryable: String(retryable),
          orderId,
          transactionId,
          attempt,
          loggedAt: attemptedAt.toISOString(),
        },
      });
    }

    if (rows.length > 0) {
      await prisma.pushNotificationLog.createMany({ data: rows });
    }
  },
};
