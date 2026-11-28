export type CategoryId = 'work' | 'me' | 'study';
export type Repeat = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface EventItem {
  id: string;
  kind: 'event';
  title: string;
  note: string;
  category: CategoryId;
  /** 시작 날짜 (반복 일정이면 첫 날짜), yyyy-MM-dd */
  date: string;
  allDay: boolean;
  start: string; // HH:mm
  end: string; // HH:mm
  repeat: Repeat;
  /** 반복 일정에서 빠진 날짜들 (yyyy-MM-dd) */
  exceptions: string[];
}

export interface TodoItem {
  id: string;
  kind: 'todo';
  title: string;
  note: string;
  category: CategoryId;
  /** 마감일, 없으면 null */
  due: string | null;
  done: boolean;
}

export type Item = EventItem | TodoItem;

export const CATEGORIES: Record<CategoryId, { label: string; bg: string; fg: string; dot: string }> = {
  work: { label: '일', bg: '#E6EEFD', fg: '#1F56C7', dot: '#1F56C7' },
  me: { label: '개인', bg: '#FDF1E7', fg: '#A34A08', dot: '#C2590A' },
  study: { label: '공부', bg: '#E3F4F4', fg: '#0B6E70', dot: '#0F8B8D' },
};

export const REPEAT_LABELS: Record<Repeat, string> = {
  none: '반복 안 함',
  daily: '매일',
  weekly: '매주',
  monthly: '매달',
  yearly: '매년',
};
