import test from 'node:test';
import assert from 'node:assert/strict';

// The order row as the database holds it, which may have moved on since the
// admin's request read it. Installed before the route loads so that
// lib/prisma picks it up.
let row: { id: string; status: string; customerName: string };
let writes: string[] = [];

type Where = { id: string; status?: string | { not: string } };
const statusMatches = (where: Where) =>
  where.status === undefined ||
  (typeof where.status === 'string'
    ? row.status === where.status
    : row.status !== where.status.not);

const tx = {
  order: {
    updateMany: async ({ where, data }: { where: Where; data: { status: string } }) => {
      if (!statusMatches(where)) return { count: 0 };
      row.status = data.status;
      writes.push(`status:${data.status}`);
      return { count: 1 };
    },
    update: async ({ data }: { data: Record<string, unknown> }) => {
      for (const [key, value] of Object.entries(data)) {
        if (value !== undefined) Object.assign(row, { [key]: value });
      }
      return { ...row };
    },
  },
  orderItem: {
    findMany: async () => [{ productId: 'p1', variantId: null, quantity: 2 }],
  },
  product: {
    updateMany: async () => {
      writes.push('restock');
      return { count: 1 };
    },
  },
  productVariant: { updateMany: async () => ({ count: 1 }) },
  couponRedemption: {
    findMany: async () => {
      writes.push('coupon');
      return [];
    },
  },
  orderAuditLog: {
    create: async () => {
      writes.push('audit');
    },
  },
};

(globalThis as Record<string, unknown>).prisma = {
  $transaction: (run: (client: typeof tx) => Promise<unknown>) => run(tx),
};

async function patch(
  seenStatus: string,
  storedStatus: string,
  body: Record<string, unknown>,
) {
  const route = await import('@/app/api/admin/orders/[id]/route');
  row = { id: 'order-1', status: storedStatus, customerName: 'Alice' };
  writes = [];
  return route.handleAdminOrderPatchRequest(
    { json: async () => body } as never,
    Promise.resolve({ id: 'order-1' }),
    {
      requireAdmin: async () => ({ id: 'admin-1', role: 'ADMIN' }),
      findOrderById: async () => ({
        id: 'order-1',
        status: seenStatus as never,
        customerName: 'Alice',
        customerPhone: '0900000001',
        customerEmail: null,
        customerAddress: null,
      }),
      updateOrderWithLifecycleAndAudit: route.updateOrderWithLifecycleAndAudit,
    },
  );
}

test('confirming an order cancelled meanwhile is refused and changes nothing', async () => {
  const result = await patch('PENDING', 'CANCELLED', { status: 'CONFIRMED' });

  assert.equal(result.status, 409);
  assert.equal(row.status, 'CANCELLED');
  assert.deepEqual(writes, []);
});

test('cancelling an order that moved on meanwhile is refused', async () => {
  const result = await patch('CONFIRMED', 'PROCESSING', { status: 'CANCELLED' });

  assert.equal(result.status, 409);
  assert.equal(row.status, 'PROCESSING');
  assert.deepEqual(writes, []);
});

test('a cancel on an up-to-date order restores stock exactly once', async () => {
  const result = await patch('CONFIRMED', 'CONFIRMED', { status: 'CANCELLED' });

  assert.equal(result.status, 200);
  assert.equal(row.status, 'CANCELLED');
  assert.equal(writes.filter((w) => w === 'restock').length, 1);
  assert.ok(writes.includes('audit'));
});

test('a status change on an up-to-date order goes through', async () => {
  const result = await patch('PENDING', 'PENDING', { status: 'CONFIRMED' });

  assert.equal(result.status, 200);
  assert.equal(row.status, 'CONFIRMED');
  assert.ok(writes.includes('audit'));
});

test('editing contact details never writes the status', async () => {
  const result = await patch('PENDING', 'CANCELLED', { customerName: 'Bob' });

  assert.equal(result.status, 200);
  assert.equal(row.status, 'CANCELLED');
  assert.equal(row.customerName, 'Bob');
});
