import type { Category } from '@/types/api.types';

/** Flatten tree into a list with depth info */
export function flattenTree(
  categories: Category[],
  depth = 0,
  collapsedIds?: Set<string>,
): (Category & { depth: number })[] {
  const result: (Category & { depth: number })[] = [];
  for (const cat of categories) {
    result.push({ ...cat, depth });
    if (cat.children && cat.children.length > 0 && !collapsedIds?.has(cat.id)) {
      result.push(...flattenTree(cat.children, depth + 1, collapsedIds));
    }
  }
  return result;
}

/** Ids of every category that has children (the only ones that can collapse). */
export function collectParentIds(categories: Category[]): string[] {
  const ids: string[] = [];
  for (const cat of categories) {
    if (cat.children && cat.children.length > 0) {
      ids.push(cat.id, ...collectParentIds(cat.children));
    }
  }
  return ids;
}
