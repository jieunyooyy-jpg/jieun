/** 카테고리를 가리키는 값 (기본 카테고리는 'work' | 'me' | 'study', 새로 만든 것은 uuid) */
export type CategoryId = string;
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

export type ColorKey = 'blue' | 'orange' | 'teal' | 'purple' | 'pink' | 'green' | 'red' | 'gray';

export const PALETTE: Record<ColorKey, { name: string; bg: string; fg: string; dot: string }> = {
  blue: { name: '파랑', bg: '#E6EEFD', fg: '#1F56C7', dot: '#1F56C7' },
  orange: { name: '주황', bg: '#FDF1E7', fg: '#A34A08', dot: '#C2590A' },
  teal: { name: '청록', bg: '#E3F4F4', fg: '#0B6E70', dot: '#0F8B8D' },
  purple: { name: '보라', bg: '#F0EBFC', fg: '#5A35B0', dot: '#6D45C9' },
  pink: { name: '분홍', bg: '#FCEAF2', fg: '#A52C64', dot: '#C23B7A' },
  green: { name: '초록', bg: '#E7F4EA', fg: '#22692F', dot: '#2E8540' },
  red: { name: '빨강', bg: '#FCEBEA', fg: '#A92F2F', dot: '#C43D3D' },
  gray: { name: '회색', bg: '#EEF0F3', fg: '#4A4F5A', dot: '#6B7180' },
};
export const COLOR_KEYS = Object.keys(PALETTE) as ColorKey[];

/** 사용자가 만든(또는 고친) 카테고리. 일정·할 일과 같은 표에 저장된다 */
export interface CategoryItem {
  id: string;
  kind: 'category';
  /** 일정·할 일의 category 값과 연결되는 값 */
  slug: CategoryId;
  label: string;
  color: ColorKey;
  order: number;
}

/** 저장되는 모든 것 */
export type Stored = Item | CategoryItem;

export const DEFAULT_CATEGORIES: Omit<CategoryItem, 'id'>[] = [
  { kind: 'category', slug: 'work', label: '일', color: 'blue', order: 0 },
  { kind: 'category', slug: 'me', label: '개인', color: 'orange', order: 1 },
  { kind: 'category', slug: 'study', label: '공부', color: 'teal', order: 2 },
];

export interface CategoryView { slug: CategoryId; label: string; bg: string; fg: string; dot: string }

export const UNKNOWN_CATEGORY: CategoryView = { slug: '', label: '기타', ...PALETTE.gray };

export const REPEAT_LABELS: Record<Repeat, string> = {
  none: '반복 안 함',
  daily: '매일',
  weekly: '매주',
  monthly: '매달',
  yearly: '매년',
};
