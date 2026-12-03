import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, REPEAT_LABELS, type CategoryId, type EventItem, type Item, type Repeat, type TodoItem } from '../types';
import { Close } from './Icons';

interface Props {
  initial: Item;
  isNew: boolean;
  /** 반복 일정을 특정 날짜에서 열었을 때 그 날짜 */
  occurrence: string | null;
  onSave: (item: Item) => void;
  onDelete: (item: Item, scope: 'all' | 'one') => void;
  onClose: () => void;
}

export function Editor({ initial, isNew, occurrence, onSave, onDelete, onClose }: Props) {
  const [item, setItem] = useState<Item>(initial);
  const titleRef = useRef<HTMLInputElement>(null);
  useEffect(() => { titleRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (patch: Partial<EventItem> | Partial<TodoItem>) => setItem((i) => ({ ...i, ...patch }) as Item);

  const switchKind = (kind: 'event' | 'todo') => {
    if (kind === item.kind) return;
    const common = { id: item.id, title: item.title, note: item.note, category: item.category };
    if (kind === 'todo') {
      setItem({ ...common, kind: 'todo', due: item.kind === 'event' ? item.date : null, done: false });
    } else {
      const date = item.kind === 'todo' && item.due ? item.due : new Date().toISOString().slice(0, 10);
      setItem({ ...common, kind: 'event', date, allDay: false, start: '09:00', end: '10:00', repeat: 'none', exceptions: [] });
    }
  };

  const save = () => {
    if (!item.title.trim()) { titleRef.current?.focus(); return; }
    if (item.kind === 'event' && !item.allDay && item.end < item.start) { onSave({ ...item, end: item.start }); return; }
    onSave({ ...item, title: item.title.trim() });
  };

  const repeating = item.kind === 'event' && initial.kind === 'event' && initial.repeat !== 'none';

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={isNew ? '새로 만들기' : '수정하기'} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <div className="segmented" role="group" aria-label="종류">
            <button aria-pressed={item.kind === 'event'} onClick={() => switchKind('event')}>일정</button>
            <button aria-pressed={item.kind === 'todo'} onClick={() => switchKind('todo')}>할 일</button>
          </div>
          <button className="icon-btn" aria-label="닫기" onClick={onClose}><Close /></button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); save(); }} className="fields">
          <input ref={titleRef} className="title-input" value={item.title} onChange={(e) => set({ title: e.target.value })} placeholder="제목" aria-label="제목" />

          {item.kind === 'event' ? (
            <>
              <label className="field"><span>날짜</span>
                <input type="date" value={item.date} required onChange={(e) => e.target.value && set({ date: e.target.value })} />
              </label>
              <label className="field check"><input type="checkbox" checked={item.allDay} onChange={(e) => set({ allDay: e.target.checked })} /><span>하루 종일</span></label>
              {!item.allDay && (
                <div className="row">
                  <label className="field"><span>시작</span><input type="time" value={item.start} onChange={(e) => set({ start: e.target.value })} /></label>
                  <label className="field"><span>종료</span><input type="time" value={item.end} onChange={(e) => set({ end: e.target.value })} /></label>
                </div>
              )}
              <label className="field"><span>반복</span>
                <select value={item.repeat} onChange={(e) => set({ repeat: e.target.value as Repeat })}>
                  {(Object.keys(REPEAT_LABELS) as Repeat[]).map((r) => <option key={r} value={r}>{REPEAT_LABELS[r]}</option>)}
                </select>
              </label>
            </>
          ) : (
            <label className="field"><span>마감일</span>
              <span className="row">
                <input type="date" value={item.due ?? ''} onChange={(e) => set({ due: e.target.value || null })} />
                {item.due && <button type="button" className="ghost-btn" onClick={() => set({ due: null })}>날짜 없음</button>}
              </span>
            </label>
          )}

          <fieldset className="field cats">
            <legend>카테고리</legend>
            {(Object.keys(CATEGORIES) as CategoryId[]).map((c) => (
              <button type="button" key={c} aria-pressed={item.category === c} className="cat-pill"
                style={item.category === c ? { background: CATEGORIES[c].fg, color: '#fff', borderColor: CATEGORIES[c].fg } : { color: CATEGORIES[c].fg }}
                onClick={() => set({ category: c })}>{CATEGORIES[c].label}</button>
            ))}
          </fieldset>

          <label className="field"><span>메모</span>
            <textarea rows={3} value={item.note} onChange={(e) => set({ note: e.target.value })} />
          </label>

          <div className="sheet-actions">
            {!isNew && (repeating && occurrence ? (
              <>
                <button type="button" className="danger-btn" onClick={() => onDelete(initial, 'one')}>이 날만 삭제</button>
                <button type="button" className="danger-btn" onClick={() => onDelete(initial, 'all')}>반복 전체 삭제</button>
              </>
            ) : (
              <button type="button" className="danger-btn" onClick={() => onDelete(initial, 'all')}>삭제</button>
            ))}
            <span className="spacer" />
            <button type="submit" className="primary-btn">저장</button>
          </div>
        </form>
      </div>
    </div>
  );
}
