import { prisma } from '@/lib/prisma';

/**
 * Lowercase ASCII form of Vietnamese text: accents and tone marks dropped,
 * đ → d, runs of whitespace collapsed. "Bánh Mì Đậu" → "banh mi dau".
 */
export function foldVietnamese(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Character tables for Postgres `translate()`, so the database folds names
 * the same way as foldVietnamese without the `unaccent` extension: each
 * accented Latin letter maps to its plain letter, and the combining marks
 * at the end of FROM (no counterpart in TO) are deleted, which covers text
 * stored decomposed.
 */
function buildTranslateTables() {
  let from = '';
  let to = '';
  const ranges: Array<[number, number]> = [
    [0x00c0, 0x024f], // Latin-1 Supplement letters, Latin Extended-A/B
    [0x1ea0, 0x1ef9], // Latin Extended Additional: ạ ả ấ … ỹ
  ];
  for (const [start, end] of ranges) {
    for (let code = start; code <= end; code += 1) {
      const char = String.fromCharCode(code);
      const plain = char
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D');
      if (plain !== char && /^[A-Za-z]$/.test(plain)) {
        from += char;
        to += plain;
      }
    }
  }
  const combiningMarks = '\u0300\u0301\u0302\u0303\u0306\u0309\u031b\u0323';
  return { from: from + combiningMarks, to };
}

export const ACCENT_FOLD_TABLES = buildTranslateTables();
const { from: TRANSLATE_FROM, to: TRANSLATE_TO } = ACCENT_FOLD_TABLES;

function escapeLike(term: string): string {
  return term.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/**
 * Ids of active products whose name or description contains [foldedTerm]
 * (already passed through foldVietnamese), ignoring case and accents.
 */
export async function findActiveProductIdsMatching(
  foldedTerm: string,
): Promise<string[]> {
  const pattern = `%${escapeLike(foldedTerm)}%`;
  const rows = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "Product"
    WHERE "isActive" = true
      AND (
        lower(translate("name", ${TRANSLATE_FROM}, ${TRANSLATE_TO})) LIKE ${pattern}
        OR lower(translate(coalesce("description", ''), ${TRANSLATE_FROM}, ${TRANSLATE_TO})) LIKE ${pattern}
      )
  `;
  return rows.map((row) => row.id);
}
