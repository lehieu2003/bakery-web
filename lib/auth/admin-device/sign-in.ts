import { generateOtp, hashOtp } from '@/lib/otp';
import { type ClientPlatform, ADMIN_SESSION_DAYS, LOGIN_CHALLENGE_TTL_MINUTES, LOGIN_CHALLENGES_PER_WINDOW, LOGIN_CHALLENGE_WINDOW_MINUTES, hashDeviceId, type ClientDevice, maskEmail, describeDevice } from '@/lib/auth/admin-device/device';
import { prismaAdminDeviceDeps } from '@/lib/auth/admin-device/wiring';

export type SessionBinding = {
  platform: ClientPlatform;
  deviceIdHash: string;
  expiresInDays: number;
};

export type SignInUser = { id: string; email: string; role: string };

export type SignInContext = {
  user: SignInUser;
  device: ClientDevice;
  userAgent?: string;
  ipAddress?: string;
};

export type AdminDeviceDeps = {
  now: () => Date;
  findTrustedDevice: (
    userId: string,
    platform: ClientPlatform,
  ) => Promise<{ deviceIdHash: string } | null>;
  countRecentChallenges: (userId: string, since: Date) => Promise<number>;
  createChallenge: (data: {
    userId: string;
    platform: ClientPlatform;
    deviceIdHash: string;
    otpHash: string;
    userAgent?: string;
    ipAddress?: string;
    expiresAt: Date;
  }) => Promise<{ id: string }>;
  sendChallengeEmail: (args: {
    to: string;
    code: string;
    device: string;
    ipAddress?: string;
    at: Date;
  }) => Promise<boolean>;
  /** Revokes the user's live sessions on [platform] (and unbound ones). */
  revokePlatformSessions: (userId: string, platform: ClientPlatform) => Promise<void>;
  touchTrustedDevice: (
    userId: string,
    platform: ClientPlatform,
    lastIp?: string,
  ) => Promise<void>;
};

export type SignInDecision =
  | { kind: 'session'; binding: SessionBinding | null }
  | {
      kind: 'challenge';
      challengeId: string;
      maskedEmail: string;
      expiresAt: Date;
    }
  /** An app build without device ids cannot complete an admin sign-in. */
  | { kind: 'update_app' }
  | { kind: 'rate_limited' };

/**
 * Whether this sign-in (password already checked) gets a session now, or
 * needs the emailed code first. A trusted admin sign-in replaces the other
 * sessions on the same platform: one browser, one phone.
 */
export async function decideSignIn(
  ctx: SignInContext,
  deps: AdminDeviceDeps = prismaAdminDeviceDeps,
): Promise<SignInDecision> {
  if (ctx.user.role !== 'ADMIN') return { kind: 'session', binding: null };

  const { platform, deviceId } = ctx.device;
  if (!deviceId) return { kind: 'update_app' };
  const deviceIdHash = hashDeviceId(deviceId);

  const trusted = await deps.findTrustedDevice(ctx.user.id, platform);
  if (trusted && trusted.deviceIdHash === deviceIdHash) {
    await deps.revokePlatformSessions(ctx.user.id, platform);
    await deps.touchTrustedDevice(ctx.user.id, platform, ctx.ipAddress);
    return {
      kind: 'session',
      binding: {
        platform,
        deviceIdHash,
        expiresInDays: ADMIN_SESSION_DAYS[platform],
      },
    };
  }

  const now = deps.now();
  const windowStart = new Date(
    now.getTime() - LOGIN_CHALLENGE_WINDOW_MINUTES * 60 * 1000,
  );
  const recent = await deps.countRecentChallenges(ctx.user.id, windowStart);
  if (recent >= LOGIN_CHALLENGES_PER_WINDOW) return { kind: 'rate_limited' };

  const code = generateOtp();
  const expiresAt = new Date(
    now.getTime() + LOGIN_CHALLENGE_TTL_MINUTES * 60 * 1000,
  );
  const challenge = await deps.createChallenge({
    userId: ctx.user.id,
    platform,
    deviceIdHash,
    otpHash: hashOtp(code),
    userAgent: ctx.userAgent,
    ipAddress: ctx.ipAddress,
    expiresAt,
  });
  await deps.sendChallengeEmail({
    to: ctx.user.email,
    code,
    device: describeDevice(platform, ctx.userAgent),
    ipAddress: ctx.ipAddress,
    at: now,
  });
  return {
    kind: 'challenge',
    challengeId: challenge.id,
    maskedEmail: maskEmail(ctx.user.email),
    expiresAt,
  };
}

