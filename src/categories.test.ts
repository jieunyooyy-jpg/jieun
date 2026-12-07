import { describe, expect, it } from 'vitest';
import { makeCats, resolveCategories } from './categories';
import type { CategoryItem, TodoItem } from './types';

const cat = (id: string, slug: string, order: number, label = slug): CategoryItem => ({ id, kind: 'category', slug, label, color: 'blue', order });
const todo: TodoItem = { id: 't', kind: 'todo', title: 'x', note: '', category: 'work', due: null, done: false };

describe('resolveCategories', () => {
  it('저장된 게 없으면 기본 3개', () => {
    const r = resolveCategories([todo], ['1', '2', '3']);
    expect(r.map((c) => [c.id, c.slug, c.label])).toEqual([['1', 'work', '일'], ['2', 'me', '개인'], ['3', 'study', '공부']]);
  });
  it('저장된 것을 순서대로, 같은 slug는 하나만', () => {
    const r = resolveCategories([cat('b', 'x', 1), cat('a', 'work', 0), cat('c', 'work', 0, '중복')], []);
    expect(r.map((c) => c.id)).toEqual(['a', 'b']);
  });
});

describe('makeCats', () => {
  it('모르는 카테고리는 회색 기타', () => {
    const cats = makeCats([cat('a', 'work', 0, '일')]);
    expect(cats.get('work').label).toBe('일');
    expect(cats.get('gone').label).toBe('기타');
  });
});
