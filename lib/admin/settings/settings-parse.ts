import { LEGACY_SETTINGS_KEY_MAP, SETTINGS_KEYS, SETTINGS_DEFAULTS, CANONICAL_SETTING_KEYS, PICKUP_SLOT_PATTERN, type SettingsRow, type NormalizedStoreSettings, type StoreSettingsUpdatePayload } from '@/lib/admin/settings/settings-config';

export function normalizeInt(value: string, fallback: number, min = 0) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return fallback;
  if (parsed < min) return min;
  return parsed;
}

export function parsePickupSlots(raw: string) {
  const text = raw.trim();
  if (!text) return [];

  try {
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) return [];
    const slots = parsed
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .filter((item) => PICKUP_SLOT_PATTERN.test(item));
    return Array.from(new Set(slots));
  } catch {
    const slots = text
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .filter((item) => PICKUP_SLOT_PATTERN.test(item));
    return Array.from(new Set(slots));
  }
}

export function parseBooleanLike(value: unknown) {
  if (typeof value === 'boolean') return value;
  if (typeof value !== 'string') return null;

  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') {
    return true;
  }
  if (normalized === 'false' || normalized === '0' || normalized === 'no') {
    return false;
  }

  return null;
}

export function parseNonNegativeIntegerLike(value: unknown) {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0) {
    return value;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const parsed = Number.parseInt(trimmed, 10);
    if (Number.isInteger(parsed) && parsed >= 0) {
      return parsed;
    }
  }

  return null;
}

export function parsePickupSlotsPayload(
  value: unknown,
): { slots: string[] } | { error: string } {
  if (Array.isArray(value)) {
    const normalizedSlots = value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter((item) => item.length > 0);
    if (normalizedSlots.some((item) => !PICKUP_SLOT_PATTERN.test(item))) {
      return { error: 'pickup_slots must use valid 24h HH:mm format' };
    }
    return { slots: Array.from(new Set(normalizedSlots)) };
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return { slots: [] };

    let normalizedSlots: string[];
    try {
      const parsed = JSON.parse(trimmed);
      if (!Array.isArray(parsed)) {
        return { error: 'pickup_slots must be an array of HH:mm values' };
      }
      normalizedSlots = parsed
        .map((item) => (typeof item === 'string' ? item.trim() : ''))
        .filter((item) => item.length > 0);
    } catch {
      normalizedSlots = trimmed
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }

    if (normalizedSlots.some((item) => !PICKUP_SLOT_PATTERN.test(item))) {
      return { error: 'pickup_slots must use valid 24h HH:mm format' };
    }
    return { slots: Array.from(new Set(normalizedSlots)) };
  }

  return { error: 'pickup_slots must be an array of HH:mm values' };
}

export function normalizeSettingsValueMap(rows: SettingsRow[]) {
  const map: Record<string, string> = { ...SETTINGS_DEFAULTS };

  // Legacy aliases are applied first, then canonical keys overwrite deterministically.
  for (const row of rows) {
    if (!Object.prototype.hasOwnProperty.call(LEGACY_SETTINGS_KEY_MAP, row.key)) {
      continue;
    }

    const canonicalKey =
      LEGACY_SETTINGS_KEY_MAP[row.key as keyof typeof LEGACY_SETTINGS_KEY_MAP] ?? row.key;

    if (!CANONICAL_SETTING_KEYS.includes(canonicalKey)) {
      continue;
    }

    map[canonicalKey] = row.value;
  }

  for (const row of rows) {
    if (Object.prototype.hasOwnProperty.call(LEGACY_SETTINGS_KEY_MAP, row.key)) {
      continue;
    }

    if (!CANONICAL_SETTING_KEYS.includes(row.key)) {
      continue;
    }

    map[row.key] = row.value;
  }

  return map;
}

export function toStoreSettingsData(rows: SettingsRow[]): NormalizedStoreSettings {
  const valueMap = normalizeSettingsValueMap(rows);

  return {
    store_name: valueMap[SETTINGS_KEYS.STORE_NAME] ?? SETTINGS_DEFAULTS.store_name,
    store_email: valueMap[SETTINGS_KEYS.STORE_EMAIL] ?? SETTINGS_DEFAULTS.store_email,
    store_phone: valueMap[SETTINGS_KEYS.STORE_PHONE] ?? SETTINGS_DEFAULTS.store_phone,
    store_address: valueMap[SETTINGS_KEYS.STORE_ADDRESS] ?? SETTINGS_DEFAULTS.store_address,
    opening_hours:
      valueMap[SETTINGS_KEYS.OPENING_HOURS] ?? SETTINGS_DEFAULTS.opening_hours,
    pickup_slots: parsePickupSlots(
      valueMap[SETTINGS_KEYS.PICKUP_SLOTS] ?? SETTINGS_DEFAULTS.pickup_slots,
    ),
    allow_delivery:
      (valueMap[SETTINGS_KEYS.ALLOW_DELIVERY] ?? SETTINGS_DEFAULTS.allow_delivery) ===
      'true',
    min_order_amount: normalizeInt(
      valueMap[SETTINGS_KEYS.MIN_ORDER_AMOUNT] ?? SETTINGS_DEFAULTS.min_order_amount,
      normalizeInt(SETTINGS_DEFAULTS.min_order_amount, 0),
      0,
    ),
    delivery_fee: normalizeInt(
      valueMap[SETTINGS_KEYS.DELIVERY_FEE] ?? SETTINGS_DEFAULTS.delivery_fee,
      normalizeInt(SETTINGS_DEFAULTS.delivery_fee, 30000),
      0,
    ),
    free_delivery_threshold: normalizeInt(
      valueMap[SETTINGS_KEYS.FREE_DELIVERY_THRESHOLD] ??
        SETTINGS_DEFAULTS.free_delivery_threshold,
      normalizeInt(SETTINGS_DEFAULTS.free_delivery_threshold, 500000),
      0,
    ),
  };
}

export function stringifySettingValue(
  key: keyof NormalizedStoreSettings,
  value: NormalizedStoreSettings[keyof NormalizedStoreSettings],
) {
  if (key === 'pickup_slots') {
    return JSON.stringify(value);
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  return String(value);
}

export function parseStoreSettingsUpdatePayload(raw: unknown) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { error: 'Dữ liệu không hợp lệ' } as const;
  }

  const body = raw as Record<string, unknown>;
  const allowedKeys = new Set([
    ...Object.keys(SETTINGS_DEFAULTS),
    ...Object.keys(LEGACY_SETTINGS_KEY_MAP),
  ]);

  const hasUnknownKey = Object.keys(body).some((key) => !allowedKeys.has(key));
  if (hasUnknownKey) {
    return { error: 'Trường dữ liệu không hợp lệ' } as const;
  }

  const parsed: StoreSettingsUpdatePayload = {};

  for (const [rawKey, value] of Object.entries(body)) {
    const key = Object.prototype.hasOwnProperty.call(LEGACY_SETTINGS_KEY_MAP, rawKey)
      ? LEGACY_SETTINGS_KEY_MAP[rawKey as keyof typeof LEGACY_SETTINGS_KEY_MAP]
      : rawKey;

    switch (key) {
      case SETTINGS_KEYS.STORE_NAME:
        if (typeof value !== 'string') {
          return { error: `${key} must be a string` } as const;
        }
        parsed.store_name = value.trim();
        break;
      case SETTINGS_KEYS.STORE_EMAIL:
        if (typeof value !== 'string') {
          return { error: `${key} must be a string` } as const;
        }
        parsed.store_email = value.trim();
        break;
      case SETTINGS_KEYS.STORE_PHONE:
        if (typeof value !== 'string') {
          return { error: `${key} must be a string` } as const;
        }
        parsed.store_phone = value.trim();
        break;
      case SETTINGS_KEYS.STORE_ADDRESS:
        if (typeof value !== 'string') {
          return { error: `${key} must be a string` } as const;
        }
        parsed.store_address = value.trim();
        break;
      case SETTINGS_KEYS.OPENING_HOURS:
        if (typeof value !== 'string') {
          return { error: `${key} must be a string` } as const;
        }
        parsed.opening_hours = value.trim();
        break;
      case SETTINGS_KEYS.ALLOW_DELIVERY:
        {
          const parsedBool = parseBooleanLike(value);
          if (parsedBool === null) {
            return { error: 'allow_delivery must be a boolean' } as const;
          }
          parsed.allow_delivery = parsedBool;
          break;
        }
      case SETTINGS_KEYS.PICKUP_SLOTS: {
        const parsedSlots = parsePickupSlotsPayload(value);
        if ('error' in parsedSlots) {
          return { error: parsedSlots.error } as const;
        }
        parsed.pickup_slots = parsedSlots.slots;
        break;
      }
      case SETTINGS_KEYS.MIN_ORDER_AMOUNT: {
        const parsedInt = parseNonNegativeIntegerLike(value);
        if (parsedInt === null) {
          return { error: `${key} must be a non-negative integer` } as const;
        }
        parsed.min_order_amount = parsedInt;
        break;
      }
      case SETTINGS_KEYS.DELIVERY_FEE: {
        const parsedInt = parseNonNegativeIntegerLike(value);
        if (parsedInt === null) {
          return { error: `${key} must be a non-negative integer` } as const;
        }
        parsed.delivery_fee = parsedInt;
        break;
      }
      case SETTINGS_KEYS.FREE_DELIVERY_THRESHOLD: {
        const parsedInt = parseNonNegativeIntegerLike(value);
        if (parsedInt === null) {
          return { error: `${key} must be a non-negative integer` } as const;
        }
        parsed.free_delivery_threshold = parsedInt;
        break;
      }
      default:
        break;
    }
  }

  if (Object.keys(parsed).length === 0) {
    return { error: 'Payload cần ít nhất một trường cài đặt để cập nhật' } as const;
  }

  return { payload: parsed } as const;
}

export function toSettingsUpdates(payload: StoreSettingsUpdatePayload) {
  const updates: Array<{ key: string; value: string }> = [];

  for (const [key, value] of Object.entries(payload)) {
    const typedKey = key as keyof NormalizedStoreSettings;
    updates.push({
      key: typedKey,
      value: stringifySettingValue(typedKey, value),
    });
  }

  return updates;
}

