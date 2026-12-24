import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// public/.well-known/assetlinks.json lets Android verify bakery-mobile's App
// Links: shop pages (products, orders, blog…) open in the app. Android
// re-checks it on install; a broken file silently sends every link back to
// the browser, so catch a bad edit here.

const PACKAGE = 'vn.phuongloan.bakery';
const FINGERPRINT = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;

type Statement = {
  relation: string[];
  target: {
    namespace: string;
    package_name: string;
    sha256_cert_fingerprints: string[];
  };
};

const statements = JSON.parse(
  readFileSync(
    path.join(process.cwd(), 'public', '.well-known', 'assetlinks.json'),
    'utf8',
  ),
) as Statement[];

test('assetlinks.json lets the app handle the shop links', () => {
  const app = statements.find((s) => s.target?.package_name === PACKAGE);
  assert.ok(app, `no statement for ${PACKAGE}`);
  assert.deepEqual(app.relation, [
    'delegate_permission/common.handle_all_urls',
  ]);
  assert.equal(app.target.namespace, 'android_app');
  assert.ok(app.target.sha256_cert_fingerprints.length > 0);
});

test('every certificate fingerprint is a SHA-256 in AA:BB:… form', () => {
  for (const statement of statements) {
    for (const fingerprint of statement.target.sha256_cert_fingerprints) {
      assert.match(fingerprint, FINGERPRINT);
    }
  }
});
