import { useDraggable, useDroppable } from '@dnd-kit/core';
import { isSameMonth } from 'date-fns';
import { fmt, iso, monthGrid, timeLabel, todayIso, weekGrid, WEEKDAYS } from '../dates';
import { entriesForDay, type DayEntry } from '../selectors';
import { useCats } from '../categories';
import type { CategoryId, Item } from '../types';
import { ChevronLeft, ChevronRight, RepeatIcon } from './Icons';

export type CalMode = 'month' | 'week';

interface Props {
  items: Item[];
  visible: Set<CategoryId>;
  cursor: Date;
  mode: CalMode;
  selected: string;
  onMode: (m: CalMode) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onSelectDay: (day: string) => void;
  onOpen: (item: Item, day: string) => void;
  onToggleTodo: (id: string) => void;
}

export function Calendar(p: Props) {
  const days = p.mode === 'month' ? monthGrid(p.cursor) : weekGrid(p.cursor);
  const today = todayIso();
  const title =
    p.mode === 'month'
      ? fmt(p.cursor, 'yyyy년 M월')
      : `${fmt(days[0], 'M월 d일')} – ${fmt(days[6], isSameMonth(days[0], days[6]) ? 'd일' : 'M월 d일')}`;

  return (
    <section className="calendar" aria-label="캘린더">
      <div className="cal-head">
        <div className="cal-nav">
          <h1>{title}</h1>
          <button className="icon-btn" aria-label={p.mode === 'month' ? '이전 달' : '이전 주'} onClick={p.onPrev}><ChevronLeft /></button>
          <button className="icon-btn" aria-label={p.mode === 'month' ? '다음 달' : '다음 주'} onClick={p.onNext}><ChevronRight /></button>
          <button className="ghost-btn" onClick={p.onToday}>오늘</button>
        </div>
        <div className="segmented" role="group" aria-label="보기 방식">
          <button aria-pressed={p.mode === 'month'} onClick={() => p.onMode('month')}>월</button>
          <button aria-pressed={p.mode === 'week'} onClick={() => p.onMode('week')}>주</button>
        </div>
      </div>

      <div className="weekdays">
        {WEEKDAYS.map((w, i) => (
          <div key={w} className={i === 0 ? 'sun' : i === 6 ? 'sat' : ''}>{w}</div>
        ))}
      </div>

      <div className={`grid ${p.mode}`}>
        {days.map((d) => {
          const day = iso(d);
          return (
            <DayCell
              key={day}
              day={day}
              label={d.getDate() === 1 && p.mode === 'month' && !isSameMonth(d, p.cursor) ? fmt(d, 'M/d') : String(d.getDate())}
              dow={d.getDay()}
              outside={p.mode === 'month' && !isSameMonth(d, p.cursor)}
              isToday={day === today}
              isSelected={day === p.selected}
              entries={entriesForDay(p.items, day, p.visible)}
              mode={p.mode}
              onSelect={() => p.onSelectDay(day)}
              onOpen={p.onOpen}
              onToggleTodo={p.onToggleTodo}
            />
          );
        })}
      </div>
    </section>
  );
}

interface CellProps {
  day: string;
  label: string;
  dow: number;
  outside: boolean;
  isToday: boolean;
  isSelected: boolean;
  entries: DayEntry[];
  mode: CalMode;
  onSelect: () => void;
  onOpen: (item: Item, day: string) => void;
  onToggleTodo: (id: string) => void;
}

function DayCell(c: CellProps) {
  const { setNodeRef, isOver } = useDroppable({ id: c.day });
  const max = c.mode === 'month' ? 3 : 99;
  const shown = c.entries.slice(0, max);
  const more = c.entries.length - shown.length;
  const cls = ['cell', c.outside && 'outside', c.isSelected && 'selected', isOver && 'over', c.dow === 0 && 'sun', c.dow === 6 && 'sat']
    .filter(Boolean).join(' ');
  return (
    <div ref={setNodeRef} className={cls} onClick={c.onSelect}>
      <button
        className={`daynum${c.isToday ? ' today' : ''}`}
        aria-label={`${c.day} 선택`}
        aria-current={c.isToday ? 'date' : undefined}
        onClick={(e) => { e.stopPropagation(); c.onSelect(); }}
      >
        {c.label}
      </button>
      {shown.map((e) => (
        <Chip key={`${e.item.id}|${e.day}`} entry={e} wide={c.mode === 'week'} onOpen={c.onOpen} onToggleTodo={c.onToggleTodo} />
      ))}
      {more > 0 && <span className="more">+{more}</span>}
    </div>
  );
}

function Chip({ entry, wide, onOpen, onToggleTodo }: { entry: DayEntry; wide: boolean; onOpen: (i: Item, d: string) => void; onToggleTodo: (id: string) => void }) {
  const { item, day } = entry;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `${item.id}|${day}`, data: entry });
  const cat = useCats().get(item.category);
  const done = item.kind === 'todo' && item.done;
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      role="button"
      aria-label={`${item.title} 열기, 끌어서 날짜 옮기기`}
      className={`chip${done ? ' done' : ''}${isDragging ? ' dragging' : ''}${wide ? ' wide' : ''}`}
      style={{ background: cat.bg, color: cat.fg }}
      onClick={(e) => { e.stopPropagation(); onOpen(item, day); }}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onOpen(item, day); } }}
    >
      {item.kind === 'todo' ? (
        <input
          type="checkbox"
          checked={item.done}
          aria-label={`${item.title} 완료`}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onChange={() => onToggleTodo(item.id)}
        />
      ) : (
        !item.allDay && <span className="chip-time">{wide ? timeLabel(item.start) : item.start}</span>
      )}
      <span className="chip-title">{item.title}</span>
      {item.kind === 'event' && item.repeat !== 'none' && <RepeatIcon />}
    </div>
  );
}

export function ChipPreview({ entry }: { entry: DayEntry }) {
  const cat = useCats().get(entry.item.category);
  return <div className="chip overlay" style={{ background: cat.bg, color: cat.fg }}><span className="chip-title">{entry.item.title}</span></div>;
}
