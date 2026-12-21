import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// public/app-config.json is read by bakery-mobile at startup (lehieu_app_guard).
// A document the app cannot parse is ignored there (it keeps its last good
// copy), so a broken edit would silently stop maintenance/update rules: catch
// it here instead.

const VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

type Rules = Record<string, unknown>;

const config = JSON.parse(
  readFileSync(path.join(process.cwd(), 'public', 'app-config.json'), 'utf8'),
) as Record<string, unknown>;

function optionalString(value: unknown, where: string) {
  assert.ok(
    value === null || value === undefined || typeof value === 'string',
    `${where} must be a string or null`,
  );
}

function compare(a: string, b: string) {
  const [x, y] = [a, b].map((v) => v.split('-')[0].split('.').map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

test('app-config.json has only the keys the app reads', () => {
  assert.deepEqual(
    Object.keys(config).filter((k) => !['maintenance', 'platforms'].includes(k)),
    [],
  );
});

test('maintenance is {enabled: boolean, message?: string}', () => {
  const maintenance = config.maintenance as Rules;
  assert.equal(typeof maintenance.enabled, 'boolean');
  optionalString(maintenance.message, 'maintenance.message');
});

test('platform rules use semver versions and an https store url', () => {
  const platforms = config.platforms as Record<string, Rules>;
  for (const [name, rules] of Object.entries(platforms)) {
    assert.ok(['android', 'ios'].includes(name), `unknown platform ${name}`);
    for (const key of ['minimum_version', 'latest_version']) {
      const value = rules[key];
      if (value === null || value === undefined) continue;
      assert.match(String(value), VERSION, `${name}.${key}`);
    }
    const { minimum_version: min, latest_version: latest, store_url: url } =
      rules;
    if (typeof min === 'string' && typeof latest === 'string') {
      assert.ok(compare(min, latest) <= 0, `${name}: minimum above latest`);
    }
    if (url !== null && url !== undefined) {
      assert.equal(new URL(String(url)).protocol, 'https:', `${name}.store_url`);
    }
    optionalString(rules.update_message, `${name}.update_message`);
  }
});
