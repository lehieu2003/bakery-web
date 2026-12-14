import type { UserRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { writeSettingAuditLogWithClient } from '@/lib/setting-audit';

export const LEGACY_SETTINGS_KEY_MAP = {
  min_order_delivery: 'min_order_amount',
  min_order_free_delivery: 'free_delivery_threshold',
} as const;

export const SETTINGS_KEYS = {
  STORE_NAME: 'store_name',
  STORE_EMAIL: 'store_email',
  STORE_PHONE: 'store_phone',
  STORE_ADDRESS: 'store_address',
  OPENING_HOURS: 'opening_hours',
  PICKUP_SLOTS: 'pickup_slots',
  ALLOW_DELIVERY: 'allow_delivery',
  MIN_ORDER_AMOUNT: 'min_order_amount',
  DELIVERY_FEE: 'delivery_fee',
  FREE_DELIVERY_THRESHOLD: 'free_delivery_threshold',
} as const;

export const SETTINGS_DEFAULTS = {
  [SETTINGS_KEYS.STORE_NAME]: 'Bakery Shop',
  [SETTINGS_KEYS.STORE_EMAIL]: 'hello@bakeryshop.com',
  [SETTINGS_KEYS.STORE_PHONE]: '028 3820 1234',
  [SETTINGS_KEYS.STORE_ADDRESS]: '12 Nguyen Thi Minh Khai, Dist 1, HCMC',
  [SETTINGS_KEYS.OPENING_HOURS]: 'Mon - Sat: 8:00 AM - 7:00 PM\nSun: 9:00 AM - 5:00 PM',
  [SETTINGS_KEYS.PICKUP_SLOTS]: JSON.stringify([
    '09:00',
    '10:00',
    '11:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
  ]),
  [SETTINGS_KEYS.ALLOW_DELIVERY]: 'true',
  [SETTINGS_KEYS.MIN_ORDER_AMOUNT]: '0',
  [SETTINGS_KEYS.DELIVERY_FEE]: '30000',
  [SETTINGS_KEYS.FREE_DELIVERY_THRESHOLD]: '500000',
} as const;

export const CANONICAL_SETTING_KEYS: string[] = Object.values(SETTINGS_KEYS);
export const PICKUP_SLOT_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export type AdminUser = {
  id: string;
  role: UserRole;
};

export type SettingsHandlerResult = {
  status: number;
  body: {
    success: boolean;
    data?: unknown;
    error?: string;
    message?: string;
  };
};

export type SettingsRow = {
  key: string;
  value: string;
};

export type SettingsDeps = {
  requireAdmin: () => Promise<AdminUser>;
  findSettings: (keys?: string[]) => Promise<SettingsRow[]>;
  updateSettingsAndWriteAudit: (args: {
    actor: AdminUser;
    updates: Array<{ key: string; value: string }>;
    beforeValuesByKey: Record<string, string | undefined>;
  }) => Promise<void>;
};

export type NormalizedStoreSettings = {
  store_name: string;
  store_email: string;
  store_phone: string;
  store_address: string;
  opening_hours: string;
  pickup_slots: string[];
  allow_delivery: boolean;
  min_order_amount: number;
  delivery_fee: number;
  free_delivery_threshold: number;
};

export type StoreSettingsUpdatePayload = Partial<NormalizedStoreSettings>;

export const defaultDeps: SettingsDeps = {
  requireAdmin,
  findSettings: (keys) =>
    prisma.setting.findMany({
      where: keys?.length
        ? {
            key: { in: keys },
          }
        : undefined,
      select: {
        key: true,
        value: true,
      },
    }),
  updateSettingsAndWriteAudit: async ({ actor, updates, beforeValuesByKey }) => {
    await prisma.$transaction(async (tx) => {
      for (const update of updates) {
        await tx.setting.upsert({
          where: { key: update.key },
          update: { value: update.value },
          create: {
            key: update.key,
            value: update.value,
          },
        });

        await writeSettingAuditLogWithClient(tx, {
          settingKey: update.key,
          mutationType: 'UPSERT',
          actorUserId: actor.id,
          actorRole: actor.role,
          beforeValue: beforeValuesByKey[update.key] ?? null,
          afterValue: update.value,
          metadata: {
            domain: 'store-settings',
          },
        });
      }
    });
  },
};



