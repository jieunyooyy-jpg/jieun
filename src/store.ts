import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';
import { applyRemote, guestItemsToUpload, toRow, uuid, type ItemRow } from './sync';
import type { Stored } from './types';

const GUEST_KEY = 'harupan.items.v1';
const cacheKey = (userId: string | null) => (userId ? `harupan.cache.${userId}` : GUEST_KEY);

function read(key: string): Stored[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Stored[]) : [];
  } catch {
    return [];
  }
}
function write(key: string, items: Stored[]) {
  try { localStorage.setItem(key, JSON.stringify(items)); } catch { /* 저장 공간 없음 */ }
}

export const newId = uuid;

export type SyncStatus = 'local' | 'loading' | 'synced' | 'error';

/**
 * 로그인하면 클라우드(Supabase)에 저장하고 다른 기기의 변경을 실시간으로 받는다.
 * 로그인 안 한 상태(또는 Supabase 설정 없음)면 이 기기에만 저장한다.
 * 어느 쪽이든 이 기기에 사본을 두어 바로 열리게 한다.
 */
export function useItems(userId: string | null) {
  const key = cacheKey(userId);
  const [items, setItems] = useState<Stored[]>(() => read(key));
  const [status, setStatus] = useState<SyncStatus>(userId && supabase ? 'loading' : 'local');
  const cloud = !!(userId && supabase);
  const keyRef = useRef(key);

  // 사용자가 바뀌면 그 사용자의 사본으로 바꾼다
  useEffect(() => {
    if (keyRef.current !== key) { keyRef.current = key; setItems(read(key)); }
  }, [key]);

  useEffect(() => { write(key, items); }, [key, items]);

  // 클라우드에서 불러오기 + 로그인 전 데이터 옮기기 + 실시간 구독
  useEffect(() => {
    if (!userId || !supabase) { setStatus('local'); return; }
    const sb = supabase;
    let cancelled = false;
    setStatus('loading');

    (async () => {
      const { data, error } = await sb.from('items').select('id, data');
      if (cancelled) return;
      if (error) { setStatus('error'); return; }
      let cloudItems = (data as ItemRow[]).map((r) => r.data);

      const guest = read(GUEST_KEY);
      const upload = guestItemsToUpload(guest, cloudItems);
      if (upload.length > 0) {
        const res = await sb.from('items').upsert(upload.map(toRow));
        if (cancelled) return;
        if (!res.error) {
          cloudItems = [...cloudItems, ...upload];
          try { localStorage.removeItem(GUEST_KEY); } catch { /* 무시 */ }
        }
      } else if (guest.length > 0) {
        try { localStorage.removeItem(GUEST_KEY); } catch { /* 무시 */ }
      }
      setItems(cloudItems);
      setStatus('synced');
    })();

    const channel = sb
      .channel(`items-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, (payload) => {
        setItems((prev) => applyRemote(prev, {
          eventType: payload.eventType,
          newRow: payload.new as Partial<ItemRow>,
          oldRow: payload.old as Partial<ItemRow>,
        }));
      })
      .subscribe();

    return () => { cancelled = true; sb.removeChannel(channel); };
  }, [userId]);

  const upsert = useCallback((...next: Stored[]) => {
    setItems((prev) => {
      const map = new Map(prev.map((i) => [i.id, i]));
      next.forEach((i) => map.set(i.id, i));
      return [...map.values()];
    });
    if (cloud && supabase) {
      supabase.from('items').upsert(next.map(toRow)).then(({ error }) => setStatus(error ? 'error' : 'synced'));
    }
  }, [cloud]);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (cloud && supabase) {
      supabase.from('items').delete().eq('id', id).then(({ error }) => setStatus(error ? 'error' : 'synced'));
    }
  }, [cloud]);

  return { items, upsert, remove, status };
}
