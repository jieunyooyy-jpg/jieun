import { differenceInCalendarDays, getDate, getDay, getMonth, parseISO } from 'date-fns';
import type { EventItem } from './types';

/** 일정이 해당 날짜(yyyy-MM-dd)에 있는지 */
export function occursOn(ev: EventItem, day: string): boolean {
  if (day < ev.date) return false;
  if (ev.exceptions.includes(day)) return false;
  if (day === ev.date) return true;
  const a = parseISO(ev.date);
  const b = parseISO(day);
  switch (ev.repeat) {
    case 'none':
      return false;
    case 'daily':
      return true;
    case 'weekly':
      return getDay(a) === getDay(b);
    case 'monthly':
      return getDate(a) === getDate(b);
    case 'yearly':
      return getDate(a) === getDate(b) && getMonth(a) === getMonth(b);
  }
}

/** 드래그로 옮길 때: 반복 일정은 그 날짜 하나만 빼서 새 일정으로 만든다 */
export function moveEvent(
  ev: EventItem,
  fromDay: string,
  toDay: string,
  newId: string,
): { updated: EventItem; created?: EventItem } {
  if (fromDay === toDay) return { updated: ev };
  if (ev.repeat === 'none') return { updated: { ...ev, date: toDay } };
  return {
    updated: { ...ev, exceptions: [...ev.exceptions, fromDay] },
    created: { ...ev, id: newId, date: toDay, repeat: 'none', exceptions: [] },
  };
}

export function daysBetween(a: string, b: string): number {
  return differenceInCalendarDays(parseISO(b), parseISO(a));
}
