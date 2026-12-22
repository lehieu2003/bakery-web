import test from 'node:test';
import assert from 'node:assert/strict';

// The order and its customer as the database holds them. Installed before the
// route loads so that lib/prisma picks it up.
type OrderRow = {
  id: string;
  status: string;
  userId: string | null;
  total: number;
  customerName: string;
};
type UserRow = { id: string; points: number; memberLevel: string };

let order: OrderRow;
let user: UserRow;
let settings: Array<{ key: string; value: string }> = [];

const tx = {
  order: {
    updateMany: async ({
      where,
      data,
    }: {
      where: { id: string; status: string };
      data: { status: string };
    }) => {
      if (order.status !== where.status) return { count: 0 };
      order.status = data.status;
      return { count: 1 };
    },
    update: async () => ({ ...order }),
  },
  user: {
    update: async ({
      where,
      data,
    }: {
      where: { id: string };
      data: { points?: { increment: number }; memberLevel?: string };
    }) => {
      assert.equal(where.id, user.id);
      if (data.points) user.points += data.points.increment;
      if (data.memberLevel) user.memberLevel = data.memberLevel;
      return { ...user };
    },
  },
  setting: {
    findMany: async () => settings,
  },
  couponRedemption: { findMany: async () => [] },
  orderAuditLog: { create: async () => {} },
};

(globalThis as Record<string, unknown>).prisma = {
  $transaction: (run: (client: typeof tx) => Promise<unknown>) => run(tx),
};

async function moveOrder(args: {
  seenStatus: string;
  storedStatus?: string;
  to: string;
  total?: number;
  userId?: string | null;
}) {
  const route = await import('@/app/api/admin/orders/[id]/route');
  order = {
    id: 'order-1',
    status: args.storedStatus ?? args.seenStatus,
    userId: args.userId === undefined ? 'user-1' : args.userId,
    total: args.total ?? 799000,
    customerName: 'Linh',
  };
  return route.handleAdminOrderPatchRequest(
    { json: async () => ({ status: args.to }) } as never,
    Promise.resolve({ id: 'order-1' }),
    {
      requireAdmin: async () => ({ id: 'admin-1', role: 'ADMIN' }),
      findOrderById: async () => ({
        id: 'order-1',
        status: args.seenStatus as never,
        customerName: 'Linh',
        customerPhone: '0900000001',
        customerEmail: null,
        customerAddress: null,
      }),
      updateOrderWithLifecycleAndAudit: route.updateOrderWithLifecycleAndAudit,
    },
  );
}

test.beforeEach(() => {
  user = { id: 'user-1', points: 0, memberLevel: 'SILVER' };
  settings = [];
});

test('completing an order credits its points to the customer', async () => {
  const result = await moveOrder({ seenStatus: 'READY', to: 'COMPLETED', total: 799000 });

  assert.equal(result.status, 200);
  assert.equal(user.points, 79);
  assert.equal(user.memberLevel, 'SILVER');
});

test('points follow the shop setting for VND per point', async () => {
  settings = [{ key: 'membership_points_per_order', value: '1000' }];

  await moveOrder({ seenStatus: 'READY', to: 'COMPLETED', total: 799000 });

  assert.equal(user.points, 799);
});

test('a completed order that reaches the next tier raises the customer to it', async () => {
  user.points = 250;

  await moveOrder({ seenStatus: 'READY', to: 'COMPLETED', total: 500000 });

  assert.equal(user.points, 300);
  assert.equal(user.memberLevel, 'GOLD');
});

test('a customer above their points tier is not moved down', async () => {
  user = { id: 'user-1', points: 10, memberLevel: 'PLATINUM' };

  await moveOrder({ seenStatus: 'READY', to: 'COMPLETED', total: 100000 });

  assert.equal(user.points, 20);
  assert.equal(user.memberLevel, 'PLATINUM');
});

test('a guest order completes without crediting anyone', async () => {
  const result = await moveOrder({ seenStatus: 'READY', to: 'COMPLETED', userId: null });

  assert.equal(result.status, 200);
  assert.equal(order.status, 'COMPLETED');
  assert.equal(user.points, 0);
});

test('moving an order to any other status credits nothing', async () => {
  await moveOrder({ seenStatus: 'PROCESSING', to: 'READY' });

  assert.equal(user.points, 0);
});

test('a completion that lost a race credits nothing', async () => {
  const result = await moveOrder({
    seenStatus: 'READY',
    storedStatus: 'COMPLETED',
    to: 'COMPLETED',
  });

  // The order was already completed (and credited) by another request.
  assert.equal(result.status, 409);
  assert.equal(user.points, 0);
});
