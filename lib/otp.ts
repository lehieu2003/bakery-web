import crypto from 'crypto';
import { prisma } from './prisma';
import { OtpPurpose } from '@prisma/client';

const OTP_EXPIRY_MINUTES = 5;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60 * 1000;

/** Another code was issued to this address moments ago. */
export class OtpCooldownError extends Error {
  constructor(public retryAfter: number) {
    super(`Vui lòng đợi ${retryAfter} giây trước khi gửi lại OTP`);
    this.name = 'OtpCooldownError';
  }
}

/**
 * Generate a random 6-digit OTP
 */
export function generateOtp(): string {
  return crypto.randomInt(100000, 999999).toString();
}

/**
 * Hash OTP using SHA-256
 */
export function hashOtp(otp: string): string {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

/**
 * Verify if provided OTP matches the hash
 */
export function verifyOtpHash(otp: string, hash: string): boolean {
  return hashOtp(otp) === hash;
}

/**
 * Create and store OTP verification record.
 *
 * Every send is its own row: the per-email limit and the cooldown count rows
 * by `createdAt`. The lock makes the cooldown hold for concurrent requests,
 * which can all pass the route's earlier checks.
 */
export async function createOtpVerification(
  email: string,
  purpose: OtpPurpose,
  otp: string,
) {
  const otpHash = hashOtp(otp);

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${email}))`;

    const now = Date.now();
    const latest = await tx.otpVerification.findFirst({
      where: { email },
      orderBy: { createdAt: 'desc' },
    });
    const waitMs = latest
      ? latest.createdAt.getTime() + RESEND_COOLDOWN_MS - now
      : 0;
    if (waitMs > 0) {
      throw new OtpCooldownError(Math.ceil(waitMs / 1000));
    }

    // Retire earlier codes, so using the new one cannot revive an old one.
    await tx.otpVerification.updateMany({
      where: { email, purpose, usedAt: null },
      data: { expiresAt: new Date(0) },
    });

    return tx.otpVerification.create({
      data: {
        email,
        purpose,
        otpHash,
        expiresAt: new Date(now + OTP_EXPIRY_MINUTES * 60 * 1000),
      },
    });
  });
}

/**
 * Verify OTP for an email and purpose
 */
export async function verifyOtp(
  email: string,
  purpose: OtpPurpose,
  otp: string,
): Promise<{
  success: boolean;
  message: string;
}> {
  // Find the most recent valid OTP record
  const record = await prisma.otpVerification.findFirst({
    where: {
      email,
      purpose,
      usedAt: null,
      expiresAt: { gte: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!record) {
    return {
      success: false,
      message: 'OTP không hợp lệ hoặc đã hết hạn',
    };
  }

  // Check if OTP has expired
  if (record.expiresAt < new Date()) {
    return {
      success: false,
      message: 'OTP đã hết hạn. Vui lòng yêu cầu OTP mới',
    };
  }

  // Take one attempt before comparing: the conditional update lets at most
  // MAX_ATTEMPTS guesses through, however many arrive at once.
  const claimed = await prisma.otpVerification.updateMany({
    where: { id: record.id, usedAt: null, attempts: { lt: MAX_ATTEMPTS } },
    data: { attempts: { increment: 1 } },
  });
  if (claimed.count === 0) {
    return {
      success: false,
      message: `Đã nhập sai quá nhiều lần. Vui lòng yêu cầu OTP mới`,
    };
  }

  // Verify OTP hash
  const isValid = verifyOtpHash(otp, record.otpHash);

  if (!isValid) {
    const attemptsRemaining = Math.max(0, MAX_ATTEMPTS - record.attempts - 1);
    return {
      success: false,
      message:
        attemptsRemaining > 0
          ? `OTP không đúng. Còn ${attemptsRemaining} lần thử`
          : `Đã nhập sai quá nhiều lần. Vui lòng yêu cầu OTP mới`,
    };
  }

  // Single use: of two concurrent correct submissions only one wins.
  const used = await prisma.otpVerification.updateMany({
    where: { id: record.id, usedAt: null },
    data: { usedAt: new Date() },
  });
  if (used.count === 0) {
    return { success: false, message: 'OTP không hợp lệ hoặc đã hết hạn' };
  }

  return {
    success: true,
    message: 'Xác thực thành công',
  };
}

/**
 * Cleanup expired OTP records
 */
export async function cleanupExpiredOtps() {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  await prisma.otpVerification.deleteMany({
    where: {
      OR: [
        { expiresAt: { lt: new Date() }, usedAt: { not: null } },
        { createdAt: { lt: oneDayAgo } },
      ],
    },
  });
}
