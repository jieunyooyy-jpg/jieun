import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors,
  type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core';
import { addMonths, addWeeks, parseISO } from 'date-fns';
import { useCallback, useState } from 'react';
import { Calendar, ChipPreview, type CalMode } from './components/Calendar';
import { DayAgenda } from './components/DayAgenda';
import { Editor } from './components/Editor';
import { CalendarIcon, ListIcon, Plus } from './components/Icons';
import { TodoList } from './components/TodoList';
import { todayIso } from './dates';
import { moveEvent } from './recurrence';
import type { DayEntry } from './selectors';
import { newId, useItems } from './store';
import { CATEGORIES, type CategoryId, type Item } from './types';

type Tab = 'calendar' | 'todo';
interface EditState { item: Item; isNew: boolean; occurrence: string | null }

interface Props { userId: string | null; email?: string; onSignOut?: () => void }

export default function App({ userId, email, onSignOut }: Props) {
  const { items, upsert, remove, status } = useItems(userId);
  const [tab, setTab] = useState<Tab>('calendar');
  const [mode, setMode] = useState<CalMode>('month');
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState(todayIso);
  const [visible, setVisible] = useState<Set<CategoryId>>(() => new Set(Object.keys(CATEGORIES) as CategoryId[]));
  const [edit, setEdit] = useState<EditState | null>(null);
  const [dragging, setDragging] = useState<DayEntry | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const toggleTodo = useCallback((id: string) => {
    const t = items.find((i) => i.id === id);
    if (t && t.kind === 'todo') upsert({ ...t, done: !t.done });
  }, [items, upsert]);

  const create = (kind: 'event' | 'todo', day: string | null, title = '') => {
    const base = { id: newId(), title, note: '', category: 'work' as CategoryId };
    const item: Item = kind === 'event'
      ? { ...base, kind: 'event', date: day ?? todayIso(), allDay: false, start: '09:00', end: '10:00', repeat: 'none', exceptions: [] }
      : { ...base, kind: 'todo', due: day, done: false };
    return item;
  };

  const openNew = () => setEdit({ item: create(tab === 'todo' ? 'todo' : 'event', tab === 'todo' ? null : selected), isNew: true, occurrence: null });
  const openItem = (item: Item, day?: string) => setEdit({ item, isNew: false, occurrence: day ?? null });

  const onDragStart = (e: DragStartEvent) => setDragging((e.active.data.current as DayEntry) ?? null);
  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null);
    const entry = e.active.data.current as DayEntry | undefined;
    const to = e.over?.id as string | undefined;
    if (!entry || !to || to === entry.day) return;
    const { item } = entry;
    if (item.kind === 'todo') { upsert({ ...item, due: to }); return; }
    const r = moveEvent(item, entry.day, to, newId());
    upsert(r.updated, ...(r.created ? [r.created] : []));
  };

  const shift = (dir: 1 | -1) => setCursor((c) => (mode === 'month' ? addMonths(c, dir) : addWeeks(c, dir)));
  const goToday = () => { setCursor(new Date()); setSelected(todayIso()); };
  const selectDay = (day: string) => { setSelected(day); if (mode === 'week') setCursor(parseISO(day)); };

  const toggleCat = (c: CategoryId) => setVisible((v) => {
    const n = new Set(v);
    if (n.has(c)) n.delete(c); else n.add(c);
    return n;
  });

  const filters = (
    <div className="filters" role="group" aria-label="카테고리 보기">
      {(Object.keys(CATEGORIES) as CategoryId[]).map((c) => (
        <label key={c} className="filter">
          <input type="checkbox" checked={visible.has(c)} onChange={() => toggleCat(c)} style={{ accentColor: CATEGORIES[c].dot }} />
          <span>{CATEGORIES[c].label}</span>
        </label>
      ))}
    </div>
  );

  const account = (
    <div className="account">
      {email ? (
        <>
          <span className="account-email" title={email}>{email}</span>
          <span className="sync-state">{status === 'loading' ? '불러오는 중…' : status === 'error' ? '저장 안 됨' : '저장됨'}</span>
          {onSignOut && <button className="ghost-btn" onClick={onSignOut}>로그아웃</button>}
        </>
      ) : (
        <span className="sync-state">이 기기에만 저장 중</span>
      )}
    </div>
  );

  return (
    <div className={`app tab-${tab}`}>
      <aside className="sidebar">
        <div className="brand">하루판</div>
        <button className="primary-btn wide" onClick={openNew}><Plus size={18} /> 새로 만들기</button>
        <h2 className="side-label">카테고리</h2>
        {filters}
        {account}
      </aside>

      <div className="mobile-filters">{filters}{onSignOut && <button className="ghost-btn" onClick={onSignOut}>로그아웃</button>}</div>
      {status === 'error' && (
        <p className="sync-error" role="alert">저장하지 못했어요. 인터넷 연결을 확인한 뒤 새로고침해 주세요.</p>
      )}

      <main className="main">
        <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setDragging(null)}>
          <Calendar
            items={items} visible={visible} cursor={cursor} mode={mode} selected={selected}
            onMode={setMode} onPrev={() => shift(-1)} onNext={() => shift(1)} onToday={goToday}
            onSelectDay={selectDay} onOpen={openItem} onToggleTodo={toggleTodo}
          />
          <DragOverlay dropAnimation={null}>{dragging && <ChipPreview entry={dragging} />}</DragOverlay>
        </DndContext>
        <DayAgenda items={items} visible={visible} day={selected} onOpen={openItem} onToggleTodo={toggleTodo} />
      </main>

      <aside className="todo-panel">
        <TodoList
          items={items} visible={visible}
          onQuickAdd={(title) => upsert(create('todo', null, title))}
          onOpen={(i) => openItem(i)} onToggle={toggleTodo}
        />
      </aside>

      <button className="fab" aria-label={tab === 'todo' ? '할 일 추가' : '일정 추가'} onClick={openNew}><Plus size={24} /></button>

      <nav className="tabbar" aria-label="화면">
        <button aria-current={tab === 'calendar' ? 'page' : undefined} onClick={() => setTab('calendar')}><CalendarIcon />캘린더</button>
        <button aria-current={tab === 'todo' ? 'page' : undefined} onClick={() => setTab('todo')}><ListIcon />할 일</button>
      </nav>

      {edit && (
        <Editor
          key={edit.item.id}
          initial={edit.item}
          isNew={edit.isNew}
          occurrence={edit.occurrence}
          onClose={() => setEdit(null)}
          onSave={(i) => { upsert(i); setEdit(null); }}
          onDelete={(i, scope) => {
            if (scope === 'one' && i.kind === 'event' && edit.occurrence) upsert({ ...i, exceptions: [...i.exceptions, edit.occurrence] });
            else remove(i.id);
            setEdit(null);
          }}
        />
      )}
    </div>
  );
}
