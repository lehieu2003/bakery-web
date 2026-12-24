import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

// The shop is written in Vietnamese. A font without Vietnamese glyphs (ạ, ế,
// ơ, ữ…) makes the browser draw those letters from another font, so one word
// mixes two typefaces. Every Google font the layout loads must cover
// Vietnamese, and preload that subset so the first paint is already right.

const require = createRequire(import.meta.url);
const layout = readFileSync(
  path.join(process.cwd(), 'app/layout.tsx'),
  'utf8',
);
const fontData: Record<string, { subsets: string[] }> = require(
  'next/dist/compiled/@next/font/dist/google/font-data.json',
);

function loadedFonts() {
  const imported = layout.match(
    /import\s*\{([^}]*)\}\s*from\s*'next\/font\/google'/,
  );
  assert.ok(imported, 'layout.tsx imports fonts from next/font/google');
  return imported[1]
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
}

test('layout loads at least one Google font', () => {
  assert.ok(loadedFonts().length > 0);
});

for (const loader of loadedFonts()) {
  const family = loader.replace(/_/g, ' ');

  test(`${family} has Vietnamese glyphs`, () => {
    assert.ok(fontData[family], `${family} is a Google font`);
    assert.ok(
      fontData[family].subsets.includes('vietnamese'),
      `${family} has no vietnamese subset`,
    );
  });

  test(`${family} preloads the Vietnamese subset`, () => {
    const call = layout.match(
      new RegExp(`${loader}\\(\\{[\\s\\S]*?subsets:\\s*\\[([^\\]]*)\\]`),
    );
    assert.ok(call, `${loader}(...) sets subsets`);
    assert.match(call[1], /'vietnamese'/);
  });
}
