import { useCallback, useEffect, useState } from 'react';
import type { Item } from './types';

const KEY = 'harupan.items.v1';

function load(): Item[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Item[]) : [];
  } catch {
    return [];
  }
}

export const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

/** 지금은 기기 안(localStorage)에 저장. 3단계에서 클라우드 저장으로 바꾼다. */
export function useItems() {
  const [items, setItems] = useState<Item[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* 저장 공간이 없으면 무시 */
    }
  }, [items]);

  const upsert = useCallback((...next: Item[]) => {
    setItems((prev) => {
      const map = new Map(prev.map((i) => [i.id, i]));
      next.forEach((i) => map.set(i.id, i));
      return [...map.values()];
    });
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  return { items, upsert, remove };
}
