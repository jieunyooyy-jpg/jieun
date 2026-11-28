import { describe, expect, it } from 'vitest';
import { moveEvent, occursOn } from './recurrence';
import type { EventItem } from './types';

const base: EventItem = {
  id: 'a', kind: 'event', title: '회의', note: '', category: 'work',
  date: '2026-11-03', allDay: false, start: '10:00', end: '11:00', repeat: 'none', exceptions: [],
};

describe('occursOn', () => {
  it('한 번만 있는 일정', () => {
    expect(occursOn(base, '2026-11-03')).toBe(true);
    expect(occursOn(base, '2026-11-10')).toBe(false);
  });
  it('매주 반복 (같은 요일)', () => {
    const ev = { ...base, repeat: 'weekly' as const };
    expect(occursOn(ev, '2026-11-10')).toBe(true);
    expect(occursOn(ev, '2026-11-11')).toBe(false);
    expect(occursOn(ev, '2026-10-27')).toBe(false);
  });
  it('매달 31일은 31일이 없는 달에는 없음', () => {
    const ev = { ...base, date: '2026-01-31', repeat: 'monthly' as const };
    expect(occursOn(ev, '2026-03-31')).toBe(true);
    expect(occursOn(ev, '2026-04-30')).toBe(false);
  });
  it('매년, 매일, 예외 날짜', () => {
    expect(occursOn({ ...base, repeat: 'yearly' }, '2027-11-03')).toBe(true);
    expect(occursOn({ ...base, repeat: 'daily' }, '2026-11-04')).toBe(true);
    expect(occursOn({ ...base, repeat: 'daily', exceptions: ['2026-11-04'] }, '2026-11-04')).toBe(false);
  });
});

describe('moveEvent', () => {
  it('일반 일정은 날짜만 바뀜', () => {
    expect(moveEvent(base, '2026-11-03', '2026-11-05', 'b').updated.date).toBe('2026-11-05');
  });
  it('반복 일정은 그 날만 빠지고 새 일정이 생김', () => {
    const ev = { ...base, repeat: 'weekly' as const };
    const r = moveEvent(ev, '2026-11-10', '2026-11-12', 'b');
    expect(occursOn(r.updated, '2026-11-10')).toBe(false);
    expect(occursOn(r.updated, '2026-11-17')).toBe(true);
    expect(r.created).toMatchObject({ id: 'b', date: '2026-11-12', repeat: 'none' });
  });
});
