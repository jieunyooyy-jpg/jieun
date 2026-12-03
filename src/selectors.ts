import { occursOn } from './recurrence';
import type { CategoryId, EventItem, Item, TodoItem } from './types';

export interface DayEntry {
  item: Item;
  day: string;
}

/** 그 날 캘린더에 보일 것: 일정 + 마감일이 그날인 할 일. 시간순 */
export function entriesForDay(items: Item[], day: string, visible: Set<CategoryId>): DayEntry[] {
  const events = items.filter(
    (i): i is EventItem => i.kind === 'event' && visible.has(i.category) && occursOn(i, day),
  );
  events.sort((a, b) => (a.allDay === b.allDay ? a.start.localeCompare(b.start) : a.allDay ? -1 : 1));
  const todos = items.filter(
    (i): i is TodoItem => i.kind === 'todo' && visible.has(i.category) && i.due === day,
  );
  return [...events, ...todos].map((item) => ({ item, day }));
}
