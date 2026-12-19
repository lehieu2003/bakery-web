import { hashOtp } from '@/lib/otp';
import { type ClientPlatform, ADMIN_SESSION_DAYS, hashDeviceId, type ClientDevice, describeDevice } from '@/lib/auth/admin-device/device';
import { type SessionBinding, type SignInUser } from '@/lib/auth/admin-device/sign-in';
import { prismaVerifyDeps } from '@/lib/auth/admin-device/wiring';

export type VerifyDeps = {
  now: () => Date;
  findChallenge: (id: string) => Promise<{
    id: string;
    userId: string;
    platform: string;
    deviceIdHash: string;
    otpHash: string;
    attempts: number;
    expiresAt: Date;
    usedAt: Date | null;
    userAgent: string | null;
    user: SignInUser & { isActive: boolean; emailVerifiedAt: Date | null };
  } | null>;
  /**
   * Takes one of the challenge's attempts, atomically. False when none are
   * left, however many requests arrive at once.
   */
  claimAttempt: (id: string) => Promise<boolean>;
  /**
   * Marks the challenge used, makes its device the trusted one for the
   * platform and revokes the platform's other sessions — atomically.
   * False when the challenge was already used (a concurrent verify won).
   */
  trustDevice: (args: {
    challengeId: string;
    userId: string;
    platform: ClientPlatform;
    deviceIdHash: string;
    label: string;
    lastIp?: string;
    at: Date;
  }) => Promise<boolean>;
  sendNewDeviceAlert: (args: {
    to: string;
    device: string;
    ipAddress?: string;
    at: Date;
  }) => Promise<boolean>;
};

export type VerifyResult =
  | { ok: true; user: SignInUser; binding: SessionBinding }
  | { ok: false; status: 400 | 410 | 429; error: string };

export const INVALID_CODE = 'Mã xác minh không đúng hoặc đã hết hạn';

/**
 * Completes an admin sign-in from a new device with the emailed code. The
 * request must come from the same device that started it.
 */
export async function verifySignInChallenge(
  input: { challengeId: string; code: string; device: ClientDevice; ipAddress?: string },
  deps: VerifyDeps = prismaVerifyDeps,
): Promise<VerifyResult> {
  const challenge = await deps.findChallenge(input.challengeId);
  const now = deps.now();
  if (!challenge || challenge.usedAt || challenge.expiresAt < now) {
    return { ok: false, status: 410, error: INVALID_CODE };
  }
  // Claimed before anything is compared, so a burst of guesses cannot all
  // pass on the same stale count.
  if (!(await deps.claimAttempt(challenge.id))) {
    return {
      ok: false,
      status: 429,
      error: 'Nhập sai quá nhiều lần. Vui lòng đăng nhập lại để nhận mã mới.',
    };
  }
  const deviceId = input.device.deviceId;
  if (
    !deviceId ||
    input.device.platform !== challenge.platform ||
    hashDeviceId(deviceId) !== challenge.deviceIdHash
  ) {
    // Another device is trying to use this code.
    return { ok: false, status: 400, error: INVALID_CODE };
  }
  if (!/^\d{6}$/.test(input.code) || hashOtp(input.code) !== challenge.otpHash) {
    return { ok: false, status: 400, error: INVALID_CODE };
  }
  if (!challenge.user.isActive || !challenge.user.emailVerifiedAt) {
    return { ok: false, status: 400, error: INVALID_CODE };
  }

  const platform = challenge.platform as ClientPlatform;
  const device = describeDevice(platform, challenge.userAgent);
  const trusted = await deps.trustDevice({
    challengeId: challenge.id,
    userId: challenge.userId,
    platform,
    deviceIdHash: challenge.deviceIdHash,
    label: device,
    lastIp: input.ipAddress,
    at: now,
  });
  if (!trusted) return { ok: false, status: 410, error: INVALID_CODE };

  await deps.sendNewDeviceAlert({
    to: challenge.user.email,
    device,
    ipAddress: input.ipAddress,
    at: now,
  });

  return {
    ok: true,
    user: challenge.user,
    binding: {
      platform,
      deviceIdHash: challenge.deviceIdHash,
      expiresInDays: ADMIN_SESSION_DAYS[platform],
    },
  };
}

/** Admin sessions are valid only when bound to a device. */
export function isAdminSessionBound(session: {
  platform: string | null;
  deviceIdHash: string | null;
  user: { role: string };
}): boolean {
  if (session.user.role !== 'ADMIN') return true;
  return !!session.platform && !!session.deviceIdHash;
}

