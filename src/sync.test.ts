import { describe, expect, it } from 'vitest';
import { applyRemote, guestItemsToUpload, uuid } from './sync';
import type { Stored, TodoItem } from './types';

const t = (id: string, title = id): TodoItem => ({ id, kind: 'todo', title, note: '', category: 'work', due: null, done: false });

describe('guestItemsToUpload', () => {
  it('클라우드에 없는 것만 올린다', () => {
    expect(guestItemsToUpload([t('a'), t('b')], [t('b')]).map((i) => i.id)).toEqual(['a']);
  });
});

describe('applyRemote', () => {
  it('추가, 수정, 삭제', () => {
    let items: Stored[] = [t('a')];
    items = applyRemote(items, { eventType: 'INSERT', newRow: { id: 'b', data: t('b') } });
    expect(items.map((i) => i.id)).toEqual(['a', 'b']);
    items = applyRemote(items, { eventType: 'UPDATE', newRow: { id: 'a', data: t('a', '바뀜') } });
    expect((items[0] as TodoItem).title).toBe('바뀜');
    items = applyRemote(items, { eventType: 'DELETE', oldRow: { id: 'a' } });
    expect(items.map((i) => i.id)).toEqual(['b']);
  });
});

describe('uuid', () => {
  it('uuid 형식', () => {
    expect(uuid()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});
