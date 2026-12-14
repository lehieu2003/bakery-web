import { DEVICE_COOKIE, type ClientDevice, DEVICE_COOKIE_OPTIONS } from '@/lib/auth/admin-device/device';
import { type SignInDecision } from '@/lib/auth/admin-device/sign-in';

// --- Route helpers ---------------------------------------------------------

/**
 * The response for a sign-in that gets no session yet: the code step, an
 * app too old for it, or too many codes. Null when a session is issued.
 */
export function pendingSignInResponse(decision: SignInDecision): {
  status: number;
  body: Record<string, unknown>;
} | null {
  switch (decision.kind) {
    case 'session':
      return null;
    case 'challenge':
      return {
        status: 202,
        body: {
          success: true,
          data: {
            requiresVerification: true,
            challengeId: decision.challengeId,
            email: decision.maskedEmail,
            expiresAt: decision.expiresAt.toISOString(),
          },
        },
      };
    case 'update_app':
      return {
        status: 403,
        body: {
          success: false,
          error:
            'Vui lòng cập nhật ứng dụng lên bản mới nhất để đăng nhập tài khoản quản trị.',
        },
      };
    case 'rate_limited':
      return {
        status: 429,
        body: {
          success: false,
          error: 'Đã gửi quá nhiều mã xác minh. Vui lòng thử lại sau 15 phút.',
        },
      };
  }
}

/** Keeps a newly minted browser device id. */
export function setDeviceCookie(
  response: { cookies: { set: (name: string, value: string, options: typeof DEVICE_COOKIE_OPTIONS) => unknown } },
  device: ClientDevice,
) {
  if (device.mintedCookie) {
    response.cookies.set(DEVICE_COOKIE, device.mintedCookie, DEVICE_COOKIE_OPTIONS);
  }
}


