import test, { beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';

// In-memory stand-in for the OtpVerification table, installed before lib/otp
// loads so that lib/prisma picks it up. Reads return copies, like Prisma.
type Row = {
  id: string;
  email: string;
  purpose: string;
  otpHash: string;
  expiresAt: Date;
  attempts: number;
  usedAt: Date | null;
  createdAt: Date;
};

const rows: Row[] = [];
mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-01-01T00:00:00Z') });

const matches = (row: Record<string, unknown>, where: Record<string, unknown>) =>
  Object.entries(where).every(([key, condition]) => {
    const value = row[key] as number;
    if (condition && typeof condition === 'object') {
      const { gte, lt } = condition as { gte?: Date; lt?: number | Date };
      return (gte === undefined || value >= +gte) && (lt === undefined || value < +lt);
    }
    return value === condition;
  });

const select = (where: Record<string, unknown>) =>
  rows
    .filter((row) => matches(row, where))
    .sort((a, b) => +b.createdAt - +a.createdAt);

const apply = (row: Row, data: Record<string, unknown>) => {
  for (const [key, value] of Object.entries(data)) {
    const increment = (value as { increment?: number } | null)?.increment;
    (row as Record<string, unknown>)[key] =
      increment === undefined ? value : row.attempts + increment;
  }
};

type Where = { where: Record<string, unknown> };

const client = {
  otpVerification: {
    findFirst: async ({ where }: Where) => {
      const row = select(where)[0];
      return row ? { ...row } : null;
    },
    count: async ({ where }: Where) => select(where).length,
    create: async ({ data }: { data: Partial<Row> }) => {
      const row = {
        id: String(rows.length),
        attempts: 0,
        usedAt: null,
        createdAt: new Date(),
        ...data,
      } as Row;
      rows.push(row);
      return { ...row };
    },
    update: async ({ where, data }: Where & { data: Record<string, unknown> }) => {
      apply(select(where)[0], data);
      return { ...select(where)[0] };
    },
    updateMany: async ({ where, data }: Where & { data: Record<string, unknown> }) => {
      const found = select(where);
      for (const row of found) apply(row, data);
      return { count: found.length };
    },
  },
  $executeRaw: async () => 1,
};

// Transactions run one at a time, which is what the advisory lock gives.
let queue: Promise<unknown> = Promise.resolve();
(globalThis as Record<string, unknown>).prisma = {
  ...client,
  $transaction: (run: (tx: typeof client) => Promise<unknown>) => {
    const result = queue.then(() => run(client));
    queue = result.catch(() => undefined);
    return result;
  },
};

const email = 'user@example.com';
const load = () => import('@/lib/otp');

// Each test starts an hour later, outside the previous test's windows.
beforeEach(() => {
  rows.length = 0;
  mock.timers.tick(3_600_000);
});

test('parallel wrong guesses are compared at most 5 times', async () => {
  const { createOtpVerification, verifyOtp } = await load();
  await createOtpVerification(email, 'RESET_PASSWORD', '123456');

  const guesses = await Promise.all(
    Array.from({ length: 30 }, () => verifyOtp(email, 'RESET_PASSWORD', '000000')),
  );
  const late = await verifyOtp(email, 'RESET_PASSWORD', '123456');

  assert.equal(guesses.filter((g) => g.success).length, 0);
  assert.equal(rows[0].attempts, 5);
  assert.equal(late.success, false);
});

test('a code can be used only once, even by parallel requests', async () => {
  const { createOtpVerification, verifyOtp } = await load();
  await createOtpVerification(email, 'LOGIN', '123456');

  const results = await Promise.all([
    verifyOtp(email, 'LOGIN', '123456'),
    verifyOtp(email, 'LOGIN', '123456'),
  ]);

  assert.equal(results.filter((r) => r.success).length, 1);
});

test('every send counts toward the per-email limit and the cooldown', async () => {
  const { createOtpVerification } = await load();
  const { checkRateLimit, checkCooldown, RATE_LIMITS } = await import('@/lib/rate-limit');
  let sends = 0;

  for (let i = 0; i < 20; i++) {
    const limit = await checkRateLimit(email, 'email', RATE_LIMITS.OTP_SEND_PER_EMAIL);
    const cooldown = await checkCooldown(email);
    if (limit.allowed && cooldown.allowed) {
      await createOtpVerification(email, 'RESET_PASSWORD', '123456');
      sends++;
    }
    mock.timers.tick(61_000);
  }

  assert.equal(sends, 5);
});

test('parallel sends issue only one code', async () => {
  const { createOtpVerification, OtpCooldownError } = await load();

  const results = await Promise.allSettled(
    Array.from({ length: 10 }, () =>
      createOtpVerification(email, 'RESET_PASSWORD', '123456'),
    ),
  );

  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  const rejected = results.find((r) => r.status === 'rejected');
  assert.ok(rejected?.status === 'rejected' && rejected.reason instanceof OtpCooldownError);
});

test('a resend replaces the previous code', async () => {
  const { createOtpVerification, verifyOtp } = await load();
  await createOtpVerification(email, 'REGISTER', '111111');
  mock.timers.tick(61_000);
  await createOtpVerification(email, 'REGISTER', '222222');

  assert.equal((await verifyOtp(email, 'REGISTER', '111111')).success, false);
  assert.equal((await verifyOtp(email, 'REGISTER', '222222')).success, true);
  // Using the new code must not bring the old one back.
  assert.equal((await verifyOtp(email, 'REGISTER', '111111')).success, false);
});
