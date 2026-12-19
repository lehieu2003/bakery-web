import { prisma } from '@/lib/prisma';
import { emailService } from '@/lib/email';
import { type ClientPlatform, LOGIN_CHALLENGE_MAX_ATTEMPTS, LOGIN_CHALLENGE_TTL_MINUTES } from '@/lib/auth/admin-device/device';
import { type AdminDeviceDeps } from '@/lib/auth/admin-device/sign-in';
import { type VerifyDeps } from '@/lib/auth/admin-device/verify';

// --- Prisma + email wiring -------------------------------------------------

export function formatTime(at: Date) {
  return at.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const revokePlatformSessions = async (userId: string, platform: ClientPlatform) => {
  await prisma.session.updateMany({
    where: {
      userId,
      revokedAt: null,
      OR: [{ platform }, { platform: null }],
    },
    data: { revokedAt: new Date() },
  });
};

export const prismaAdminDeviceDeps: AdminDeviceDeps = {
  now: () => new Date(),
  findTrustedDevice: (userId, platform) =>
    prisma.trustedDevice.findUnique({
      where: { userId_platform: { userId, platform } },
      select: { deviceIdHash: true },
    }),
  countRecentChallenges: (userId, since) =>
    prisma.loginChallenge.count({ where: { userId, createdAt: { gte: since } } }),
  createChallenge: (data) =>
    prisma.loginChallenge.create({ data, select: { id: true } }),
  sendChallengeEmail: ({ to, code, device, ipAddress, at }) =>
    emailService.send(
      to,
      `Mã xác minh đăng nhập quản trị: ${code}`,
      `<p>Có yêu cầu đăng nhập tài khoản quản trị Phương Loan Bakery từ một thiết bị mới.</p>
       <p><strong>Thiết bị:</strong> ${escapeHtml(device)}<br/>
       <strong>IP:</strong> ${escapeHtml(ipAddress ?? 'không rõ')}<br/>
       <strong>Lúc:</strong> ${escapeHtml(formatTime(at))}</p>
       <p>Mã xác minh: <strong style="font-size:20px;letter-spacing:4px">${code}</strong>
       (hết hạn sau ${LOGIN_CHALLENGE_TTL_MINUTES} phút).</p>
       <p>Nếu không phải bạn, <strong>đừng đưa mã này cho ai</strong> và đổi mật khẩu ngay.</p>`,
    ),
  revokePlatformSessions,
  touchTrustedDevice: async (userId, platform, lastIp) => {
    await prisma.trustedDevice.update({
      where: { userId_platform: { userId, platform } },
      data: { lastUsedAt: new Date(), lastIp },
    });
  },
};

export const prismaVerifyDeps: VerifyDeps = {
  now: () => new Date(),
  findChallenge: (id) =>
    prisma.loginChallenge.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
        platform: true,
        deviceIdHash: true,
        otpHash: true,
        attempts: true,
        expiresAt: true,
        usedAt: true,
        userAgent: true,
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
            emailVerifiedAt: true,
          },
        },
      },
    }),
  claimAttempt: async (id) => {
    const claimed = await prisma.loginChallenge.updateMany({
      where: { id, usedAt: null, attempts: { lt: LOGIN_CHALLENGE_MAX_ATTEMPTS } },
      data: { attempts: { increment: 1 } },
    });
    return claimed.count > 0;
  },
  trustDevice: ({ challengeId, userId, platform, deviceIdHash, label, lastIp, at }) =>
    prisma.$transaction(async (tx) => {
      const used = await tx.loginChallenge.updateMany({
        where: { id: challengeId, usedAt: null },
        data: { usedAt: at },
      });
      if (used.count === 0) return false;
      await tx.trustedDevice.upsert({
        where: { userId_platform: { userId, platform } },
        create: { userId, platform, deviceIdHash, label, lastIp, lastUsedAt: at },
        update: { deviceIdHash, label, lastIp, lastUsedAt: at, createdAt: at },
      });
      await tx.session.updateMany({
        where: {
          userId,
          revokedAt: null,
          OR: [{ platform }, { platform: null }],
        },
        data: { revokedAt: at },
      });
      return true;
    }),
  sendNewDeviceAlert: ({ to, device, ipAddress, at }) =>
    emailService.send(
      to,
      'Thiết bị mới đã đăng nhập tài khoản quản trị',
      `<p>Tài khoản quản trị Phương Loan Bakery vừa được xác minh trên một thiết bị mới.
       Thiết bị cũ cùng loại đã bị đăng xuất.</p>
       <p><strong>Thiết bị:</strong> ${escapeHtml(device)}<br/>
       <strong>IP:</strong> ${escapeHtml(ipAddress ?? 'không rõ')}<br/>
       <strong>Lúc:</strong> ${escapeHtml(formatTime(at))}</p>
       <p>Nếu không phải bạn, hãy đổi mật khẩu và mật khẩu email ngay.</p>`,
    ),
};

