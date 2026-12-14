import crypto from 'node:crypto';


/**
 * Admin accounts sign in from one trusted device per platform: one browser
 * and one phone. Another device has to confirm with a code emailed to the
 * admin, and then replaces the old device, whose sessions are revoked.
 * Customers are not affected.
 */

export type ClientPlatform = 'web' | 'mobile';

/** Browser device id: httpOnly, minted on the first sign-in attempt. */
export const DEVICE_COOKIE = 'bakery_device';
/** The app sends its device id (kept in secure storage) and platform. */
export const DEVICE_ID_HEADER = 'x-device-id';
export const CLIENT_PLATFORM_HEADER = 'x-client-platform';

export const DEVICE_ID_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;
export const DEVICE_COOKIE_MAX_AGE_SEC = 400 * 24 * 60 * 60;

/** Admin sessions are shorter than customers' 30 days on the web. */
export const ADMIN_SESSION_DAYS: Record<ClientPlatform, number> = {
  web: 7,
  mobile: 30,
};
export const LOGIN_CHALLENGE_TTL_MINUTES = 10;
export const LOGIN_CHALLENGE_MAX_ATTEMPTS = 5;
/**
 * New-device codes per account per window. A correct password resets the
 * per-IP login limit, so without this whoever holds the password could
 * mail-bomb the admin and collect unlimited guesses.
 */
export const LOGIN_CHALLENGES_PER_WINDOW = 5;
export const LOGIN_CHALLENGE_WINDOW_MINUTES = 15;

export function hashDeviceId(deviceId: string): string {
  return crypto.createHash('sha256').update(deviceId).digest('hex');
}

export type ClientDevice = {
  platform: ClientPlatform;
  /** Null for an app build too old to send one: never trusted. */
  deviceId: string | null;
  /** A browser device id minted for this request; set it as a cookie. */
  mintedCookie: string | null;
};

export type RequestLike = {
  headers: { get(name: string): string | null };
  cookies: { get(name: string): { value: string } | undefined };
};

/** The app's device, from its headers (app-only endpoints). */
export function resolveAppDevice(headers: RequestLike['headers']): ClientDevice {
  const header = headers.get(DEVICE_ID_HEADER)?.trim() ?? '';
  return {
    platform: 'mobile',
    deviceId: DEVICE_ID_PATTERN.test(header) ? header : null,
    mintedCookie: null,
  };
}

/** Which client is signing in, and its device id. */
export function resolveClientDevice(request: RequestLike): ClientDevice {
  const declared = request.headers.get(CLIENT_PLATFORM_HEADER)?.trim();
  const userAgent = request.headers.get('user-agent') ?? '';
  // The app's HTTP client identifies as "Dart/…"; builds before device ids
  // send no platform header but are still the app, not a browser.
  if (declared === 'mobile' || userAgent.startsWith('Dart/')) {
    return resolveAppDevice(request.headers);
  }

  const cookie = request.cookies.get(DEVICE_COOKIE)?.value ?? '';
  if (DEVICE_ID_PATTERN.test(cookie)) {
    return { platform: 'web', deviceId: cookie, mintedCookie: null };
  }
  const minted = crypto.randomBytes(24).toString('base64url');
  return { platform: 'web', deviceId: minted, mintedCookie: minted };
}

export const DEVICE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: DEVICE_COOKIE_MAX_AGE_SEC,
  path: '/',
};

/** "a***n@gmail.com", so the screen says where the code went. */
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  const head = local[0];
  const tail = local.length > 2 ? local[local.length - 1] : '';
  return `${head}***${tail}@${domain}`;
}

/** Short device description for emails and the device list. */
export function describeDevice(platform: ClientPlatform, userAgent?: string | null) {
  const ua = userAgent ?? '';
  if (platform === 'mobile') return 'Ứng dụng điện thoại';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /Chrome\//.test(ua)
      ? 'Chrome'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Safari\//.test(ua)
          ? 'Safari'
          : 'Trình duyệt';
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /Mac OS X/.test(ua) && !/Mobile/.test(ua)
      ? 'macOS'
      : /Android/.test(ua)
        ? 'Android'
        : /iPhone|iPad/.test(ua)
          ? 'iOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : null;
  return os ? `${browser} trên ${os}` : browser;
}

