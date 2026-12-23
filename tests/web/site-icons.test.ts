import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import manifest from '@/app/manifest';

const publicFile = (url: string) => path.join(process.cwd(), 'public', url.replace(/^\//, ''));

test('every manifest icon is a file the site serves', () => {
  for (const icon of manifest().icons ?? []) {
    assert.ok(existsSync(publicFile(icon.src)), `${icon.src} is missing from public/`);
  }
});

test('the manifest offers the 192 and 512 icons an installed app needs', () => {
  const sizes = (manifest().icons ?? []).map((icon) => icon.sizes);
  assert.ok(sizes.includes('192x192'));
  assert.ok(sizes.includes('512x512'));
});

test('the template light and dark icons are gone', () => {
  assert.equal(existsSync(publicFile('/icon-light-32x32.png')), false);
  assert.equal(existsSync(publicFile('/icon-dark-32x32.png')), false);
});

test('the install prompt describes the shop in Vietnamese', () => {
  assert.match(manifest().description ?? '', /^Tiệm bánh/);
});
