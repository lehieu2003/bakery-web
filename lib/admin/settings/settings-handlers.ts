import { NextRequest } from 'next/server';
import { type SettingsHandlerResult, type SettingsDeps, defaultDeps } from '@/lib/admin/settings/settings-config';
import { toStoreSettingsData, parseStoreSettingsUpdatePayload, toSettingsUpdates } from '@/lib/admin/settings/settings-parse';

export async function handleAdminSettingsGetRequest(
  deps: SettingsDeps = defaultDeps,
): Promise<SettingsHandlerResult> {
  await deps.requireAdmin();
  const settings = await deps.findSettings();

  return {
    status: 200,
    body: {
      success: true,
      data: toStoreSettingsData(settings),
    },
  };
}

export async function handleAdminSettingsPutRequest(
  request: Pick<NextRequest, 'json'>,
  deps: SettingsDeps = defaultDeps,
): Promise<SettingsHandlerResult> {
  const admin = await deps.requireAdmin();

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return {
      status: 400,
      body: { success: false, error: 'Dữ liệu JSON không hợp lệ' },
    };
  }

  const parsed = parseStoreSettingsUpdatePayload(rawBody);
  if ('error' in parsed) {
    return {
      status: 400,
      body: { success: false, error: parsed.error },
    };
  }

  const updates = toSettingsUpdates(parsed.payload);
  const keys = updates.map((update) => update.key);
  const beforeRows = await deps.findSettings(keys);
  const beforeValuesByKey = Object.fromEntries(beforeRows.map((row) => [row.key, row.value]));

  const changedUpdates = updates.filter(
    (update) => beforeValuesByKey[update.key] !== update.value,
  );
  if (changedUpdates.length > 0) {
    await deps.updateSettingsAndWriteAudit({
      actor: admin,
      updates: changedUpdates,
      beforeValuesByKey,
    });
  }

  const latestSettings = await deps.findSettings();
  return {
    status: 200,
    body: {
      success: true,
      data: toStoreSettingsData(latestSettings),
      message:
        changedUpdates.length > 0
          ? 'Settings updated'
          : 'No settings changes detected',
    },
  };
}

