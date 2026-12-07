import { parseISO } from 'date-fns';
import { fmt, timeLabel } from '../dates';
import { entriesForDay } from '../selectors';
import { useCats } from '../categories';
import { REPEAT_LABELS, type CategoryId, type Item } from '../types';

interface Props {
  items: Item[];
  visible: Set<CategoryId>;
  day: string;
  onOpen: (item: Item, day: string) => void;
  onToggleTodo: (id: string) => void;
}

/** 폰에서 월간 캘린더 아래: 선택한 날의 일정과 할 일 */
export function DayAgenda({ items, visible, day, onOpen, onToggleTodo }: Props) {
  const cats = useCats();
  const entries = entriesForDay(items, day, visible);
  return (
    <section className="agenda" aria-label="선택한 날">
      <h2>{fmt(parseISO(day), 'M월 d일 EEEE')}</h2>
      {entries.length === 0 && <p className="empty">일정이 없어요. + 버튼으로 추가해 보세요.</p>}
      {entries.map(({ item }) => {
        const cat = cats.get(item.category);
        if (item.kind === 'event') {
          return (
            <button key={item.id} className="agenda-event" style={{ background: cat.bg }} onClick={() => onOpen(item, day)}>
              <span className="bar" style={{ background: cat.dot }} />
              <span className="agenda-text">
                <span className="agenda-title">{item.title}</span>
                <span className="agenda-sub">
                  {item.allDay ? '하루 종일' : `${timeLabel(item.start)} – ${timeLabel(item.end)}`} · {cat.label}
                  {item.repeat !== 'none' && ` · ${REPEAT_LABELS[item.repeat]}`}
                </span>
              </span>
            </button>
          );
        }
        return (
          <div key={item.id} className="todo-row">
            <input type="checkbox" checked={item.done} aria-label={`${item.title} 완료`} onChange={() => onToggleTodo(item.id)} />
            <button className={`todo-title${item.done ? ' done' : ''}`} onClick={() => onOpen(item, day)}>{item.title}</button>
            <span className="tag" style={{ background: cat.bg, color: cat.fg }}>{cat.label}</span>
          </div>
        );
      })}
    </section>
  );
}
