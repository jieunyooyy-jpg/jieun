import { createContext, useContext } from 'react';
import { DEFAULT_CATEGORIES, PALETTE, UNKNOWN_CATEGORY, type CategoryItem, type CategoryView, type Stored } from './types';

/** 저장된 카테고리 목록. 아직 하나도 없으면 기본 3개를 쓴다 (id는 처음 저장할 때 쓸 값) */
export function resolveCategories(stored: Stored[], fallbackIds: string[]): CategoryItem[] {
  const recs = stored.filter((s): s is CategoryItem => s.kind === 'category');
  if (recs.length === 0) return DEFAULT_CATEGORIES.map((d, i) => ({ ...d, id: fallbackIds[i] }));
  // 두 기기에서 동시에 기본값을 저장하면 같은 slug가 둘 생길 수 있어 하나만 남긴다
  const bySlug = new Map<string, CategoryItem>();
  [...recs].sort((a, b) => a.id.localeCompare(b.id)).forEach((c) => { if (!bySlug.has(c.slug)) bySlug.set(c.slug, c); });
  return [...bySlug.values()].sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
}

export const toView = (c: CategoryItem): CategoryView => ({ slug: c.slug, label: c.label, ...pick(c) });
const pick = (c: CategoryItem) => { const p = PALETTE[c.color] ?? PALETTE.gray; return { bg: p.bg, fg: p.fg, dot: p.dot }; };

export interface Cats {
  list: CategoryView[];
  get: (slug: string) => CategoryView;
}

export function makeCats(cats: CategoryItem[]): Cats {
  const list = cats.map(toView);
  const map = new Map(list.map((c) => [c.slug, c]));
  return { list, get: (slug) => map.get(slug) ?? { ...UNKNOWN_CATEGORY, slug } };
}

export const CatsContext = createContext<Cats>(makeCats(resolveCategories([], ['a', 'b', 'c'])));
export const useCats = () => useContext(CatsContext);
