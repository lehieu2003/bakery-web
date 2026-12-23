import { ANNOUNCEMENTS_TOPIC } from '@/lib/notifications/firebase';
import { type NotificationDispatchEvent, type NotificationDispatchDeps, type DispatchOptions } from '@/lib/notifications/dispatcher.types';
import { DEFAULT_MAX_EMAIL_ATTEMPTS, DEFAULT_BACKOFF_MS } from '@/lib/notifications/dispatcher.types';
import { buildNotificationMessage, buildEmailHtml } from '@/lib/notifications/dispatcher.messages';
import { getErrorMessage, isRetryablePushError, classifyPushProviderResponse, pushData } from '@/lib/notifications/dispatcher.push';
import { defaultDeps } from '@/lib/notifications/dispatcher.deps';

export type {
  NotificationEventType,
  NotificationDispatchEvent,
} from '@/lib/notifications/dispatcher.types';
export { orderStatusMessage } from '@/lib/notifications/dispatcher.messages';

export async function processNotificationDispatch(
  event: NotificationDispatchEvent,
  options: DispatchOptions = {},
  deps: NotificationDispatchDeps = defaultDeps,
) {
  const now = deps.now();
  const maxAttempts = Math.max(1, options.maxEmailAttempts ?? DEFAULT_MAX_EMAIL_ATTEMPTS);
  const backoffMs = Math.max(0, options.backoffMs ?? DEFAULT_BACKOFF_MS);

  const start = await deps.ensureDispatchStart(event);
  if (start.replayed) {
    deps.logEvent('notification.dispatch.replay_ignored', {
      correlationKey: event.correlationKey,
      eventType: event.eventType,
      entityId: event.entityId,
    });
    return { replayed: true };
  }

  const message = buildNotificationMessage(event);
  const shouldUseExistingCampaignNotification =
    event.eventType === 'CAMPAIGN_TRIGGERED';
  const shouldCreateTargetedInAppNotification =
    !shouldUseExistingCampaignNotification && !!event.targetUserId;
  const inAppRequested =
    shouldUseExistingCampaignNotification || shouldCreateTargetedInAppNotification;
  const emailRequested = !!event.targetEmail;
  let createdNotificationId: string | null = null;
  let emailAttempts = 0;
  let emailDelivered = false;
  let emailError: string | null = null;
  let inAppDelivered = false;
  let pushDelivered = false;
  let pushError: string | null = null;
  let pushAttemptedTokens: string[] = [];
  let pushSuccessfulTokens: string[] = [];
  let pushPermanentFailureTokens: string[] = [];
  let pushRetryableFailureTokens: string[] = [];
  let pushRequested = false;
  let pushProviderResponseClass: 'SUCCESS' | 'PARTIAL_FAILURE' | 'TOTAL_FAILURE' | 'SKIPPED' =
    'SKIPPED';
  let pushRetryable = false;

  try {
    if (shouldUseExistingCampaignNotification) {
      createdNotificationId = event.entityId;
      inAppDelivered = true;
    } else if (shouldCreateTargetedInAppNotification) {
      const creatorId = await deps.resolveCreatorId(event);
      if (creatorId) {
        const notification = await deps.createInAppNotification({
          creatorId,
          title: message.title,
          content: message.content,
          targetUserId: event.targetUserId ?? null,
          linkUrl: message.linkUrl,
          imageUrl: message.imageUrl,
          publishedAt: now,
        });
        createdNotificationId = notification.id;
        inAppDelivered = true;
      }
    }

    if (event.targetEmail) {
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        emailAttempts = attempt;
        try {
          const sent = await deps.sendEmail({
            to: event.targetEmail,
            subject: message.subject,
            html: buildEmailHtml({
              title: message.title,
              content: message.content,
              linkUrl: message.linkUrl,
            }),
          });

          if (sent) {
            emailDelivered = true;
            emailError = null;
            break;
          }

          emailError = 'email_provider_returned_false';
          deps.logEvent('notification.dispatch.retry', {
            correlationKey: event.correlationKey,
            attempt,
            reason: emailError,
          });
        } catch (error) {
          emailError = getErrorMessage(error);
          deps.logEvent('notification.dispatch.retry', {
            correlationKey: event.correlationKey,
            attempt,
            reason: emailError,
          });
        }

        if (attempt < maxAttempts) {
          await deps.sleep(backoffMs * attempt);
        }
      }
    }

    pushRequested =
      deps.isPushEnabled() &&
      event.eventType === 'ORDER_STATUS_CHANGED' &&
      !!event.targetUserId;
    if (pushRequested && event.targetUserId) {
      try {
        const tokens = await deps.findActiveDeviceTokens(event.targetUserId);
        pushAttemptedTokens = tokens;
        if (tokens.length > 0) {
          const result = await deps.sendPush({
            tokens,
            title: message.title,
            body: message.content,
            linkUrl: message.linkUrl,
            data: pushData(event, message.linkUrl),
          });
          pushSuccessfulTokens = result.successfulTokens;
          pushPermanentFailureTokens = result.permanentFailureTokens;
          pushRetryableFailureTokens = result.retryableFailureTokens;
          pushProviderResponseClass = classifyPushProviderResponse({
            attempted: result.attempted,
            successCount: result.successCount,
            failureCount: result.failureCount,
          });
          pushRetryable =
            result.retryableFailureTokens.length > 0;

          if (pushPermanentFailureTokens.length > 0) {
            await deps.deactivateDeviceTokens(pushPermanentFailureTokens, deps.now());
          }
          pushDelivered = result.failureCount === 0 || result.successCount > 0;
          if (!pushDelivered) {
            pushError = 'push_delivery_failed';
          }
        } else {
          pushDelivered = true;
          pushProviderResponseClass = 'SKIPPED';
        }
      } catch (error) {
        pushError = getErrorMessage(error);
        pushProviderResponseClass = 'TOTAL_FAILURE';
        pushRetryable = isRetryablePushError(error);
      }
    } else {
      pushDelivered = true;
    }

    // Shop-wide announcements go to every install through one topic message,
    // not a fan-out over every user's tokens.
    let topicPushSent = false;
    if (deps.isPushEnabled() && event.eventType === 'CAMPAIGN_TRIGGERED') {
      try {
        await deps.sendTopicPush({
          topic: ANNOUNCEMENTS_TOPIC,
          title: message.title,
          body: message.content,
          imageUrl: message.imageUrl,
          data: pushData(event, message.linkUrl),
        });
        topicPushSent = true;
      } catch (error) {
        pushDelivered = false;
        pushError = getErrorMessage(error);
      }
    }

    const deliveredInApp = inAppRequested ? inAppDelivered : true;
    const deliveredEmail = emailRequested ? emailDelivered : true;
    const delivered = deliveredInApp && deliveredEmail && pushDelivered;
    const channel =
      [
        createdNotificationId || inAppDelivered ? 'IN_APP' : null,
        emailDelivered ? 'EMAIL' : null,
        (pushAttemptedTokens.length > 0 && pushDelivered) || topicPushSent
          ? 'PUSH'
          : null,
      ]
        .filter(Boolean)
        .join('+') || null;
    const failureReasons: string[] = [];
    if (!deliveredInApp) {
      failureReasons.push('in_app_delivery_failed');
    }
    if (!deliveredEmail) {
      failureReasons.push(emailError ?? 'email_delivery_failed');
    }
    if (!pushDelivered) {
      failureReasons.push(pushError ?? 'push_delivery_failed');
    }
    const errorValue =
      failureReasons.length > 0 ? failureReasons.join(';') : null;

    if (pushRequested && (pushAttemptedTokens.length > 0 || pushError || pushProviderResponseClass === 'SKIPPED')) {
      await deps.createPushLogs({
        userId: event.targetUserId ?? null,
        eventType: event.eventType,
        correlationKey: event.correlationKey,
        orderId:
          typeof event.payload?.orderId === 'string' ? event.payload.orderId : null,
        transactionId:
          typeof event.payload?.transactionId === 'string'
            ? event.payload.transactionId
            : null,
        attempt:
          typeof event.payload?.attempt === 'string' ? event.payload.attempt : null,
        providerResponseClass: pushProviderResponseClass,
        retryable: pushRetryable,
        successfulTokens: pushSuccessfulTokens,
        permanentFailureTokens: pushPermanentFailureTokens,
        retryableFailureTokens: pushRetryableFailureTokens,
        attemptedAt: deps.now(),
        errorSummary: pushError,
      });
    }

    await deps.finalizeDispatch(event.correlationKey, {
      status: delivered ? 'SUCCESS' : 'FAILED',
      attemptCount: emailAttempts,
      channel,
      error: errorValue,
      notificationId: createdNotificationId,
      processedAt: deps.now(),
    });

    if (!delivered) {
      deps.logEvent('notification.dispatch.failed', {
        correlationKey: event.correlationKey,
        eventType: event.eventType,
        entityId: event.entityId,
        error: emailError ?? pushError ?? 'no_delivery_channel_succeeded',
      });
    } else {
      deps.logEvent('notification.dispatch.processed', {
        correlationKey: event.correlationKey,
        eventType: event.eventType,
        entityId: event.entityId,
        channel,
        attemptCount: emailAttempts,
      });
    }
  } catch (error) {
    const message = getErrorMessage(error);
    await deps.finalizeDispatch(event.correlationKey, {
      status: 'FAILED',
      attemptCount: emailAttempts,
      channel: null,
      error: message,
      notificationId: createdNotificationId,
      processedAt: deps.now(),
    });
    deps.logEvent('notification.dispatch.failed', {
      correlationKey: event.correlationKey,
      eventType: event.eventType,
      entityId: event.entityId,
      error: message,
    });
  }

  return { replayed: false };
}

export async function dispatchNotificationEvent(
  event: NotificationDispatchEvent,
  options: DispatchOptions = {},
) {
  return processNotificationDispatch(event, options, defaultDeps);
}
