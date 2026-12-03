import {
  addDays, eachDayOfInterval, endOfMonth, endOfWeek, format, startOfMonth, startOfWeek,
} from 'date-fns';
import { ko } from 'date-fns/locale';

export const iso = (d: Date) => format(d, 'yyyy-MM-dd');
export const todayIso = () => iso(new Date());
export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 월간 보기: 그 달을 덮는 주들의 날짜 (일요일 시작) */
export function monthGrid(cursor: Date): Date[] {
  return eachDayOfInterval({
    start: startOfWeek(startOfMonth(cursor), { weekStartsOn: 0 }),
    end: endOfWeek(endOfMonth(cursor), { weekStartsOn: 0 }),
  });
}

export function weekGrid(cursor: Date): Date[] {
  const s = startOfWeek(cursor, { weekStartsOn: 0 });
  return Array.from({ length: 7 }, (_, i) => addDays(s, i));
}

export const fmt = (d: Date, f: string) => format(d, f, { locale: ko });

export function timeLabel(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const ampm = h < 12 ? '오전' : '오후';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${ampm} ${h12}:${String(m).padStart(2, '0')}`;
}
