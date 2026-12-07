import type { Stored } from './types';

export interface ItemRow {
  id: string;
  data: Stored;
  updated_at?: string;
}

export const toRow = (item: Stored): ItemRow => ({ id: item.id, data: item, updated_at: new Date().toISOString() });

/** 로그인 전에 이 기기에 만든 것 중 클라우드에 아직 없는 것 */
export function guestItemsToUpload(guest: Stored[], cloud: Stored[]): Stored[] {
  const have = new Set(cloud.map((i) => i.id));
  return guest.filter((i) => !have.has(i.id));
}

/** 다른 기기에서 바뀐 내용을 반영 */
export function applyRemote(
  items: Stored[],
  change: { eventType: 'INSERT' | 'UPDATE' | 'DELETE'; newRow?: Partial<ItemRow>; oldRow?: Partial<ItemRow> },
): Stored[] {
  if (change.eventType === 'DELETE') {
    const id = change.oldRow?.id;
    return id ? items.filter((i) => i.id !== id) : items;
  }
  const next = change.newRow?.data;
  if (!next) return items;
  const idx = items.findIndex((i) => i.id === next.id);
  if (idx === -1) return [...items, next];
  const copy = items.slice();
  copy[idx] = next;
  return copy;
}

/** uuid v4 (클라우드 테이블의 id 형식) */
export function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  const b = new Uint8Array(16);
  for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
