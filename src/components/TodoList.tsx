import { parseISO } from 'date-fns';
import { useState } from 'react';
import { fmt, todayIso } from '../dates';
import { useCats } from '../categories';
import type { CategoryId, Item, TodoItem } from '../types';
import { Plus } from './Icons';

interface Props {
  items: Item[];
  visible: Set<CategoryId>;
  onQuickAdd: (title: string) => void;
  onOpen: (item: Item) => void;
  onToggle: (id: string) => void;
}

export function TodoList({ items, visible, onQuickAdd, onOpen, onToggle }: Props) {
  const [text, setText] = useState('');
  const cats = useCats();
  const today = todayIso();
  const todos = items.filter((i): i is TodoItem => i.kind === 'todo' && visible.has(i.category));
  const byDue = (a: TodoItem, b: TodoItem) => (a.due ?? '').localeCompare(b.due ?? '') || a.title.localeCompare(b.title);
  const groups: { title: string; items: TodoItem[] }[] = [
    { title: '오늘', items: todos.filter((t) => !t.done && t.due !== null && t.due <= today).sort(byDue) },
    { title: '예정', items: todos.filter((t) => !t.done && t.due !== null && t.due > today).sort(byDue) },
    { title: '날짜 없음', items: todos.filter((t) => !t.done && t.due === null).sort(byDue) },
    { title: '완료', items: todos.filter((t) => t.done).sort(byDue) },
  ];

  return (
    <section className="todos" aria-label="할 일">
      <h1>할 일</h1>
      <form
        className="quick-add"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) { onQuickAdd(text.trim()); setText(''); }
        }}
      >
        <Plus size={16} />
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="할 일 추가하고 Enter" aria-label="새 할 일" />
      </form>
      {todos.length === 0 && <p className="empty">아직 할 일이 없어요.</p>}
      {groups.filter((g) => g.items.length > 0).map((g) => (
        <div key={g.title} className="todo-group">
          <h2>{g.title} <span className="count">{g.items.length}</span></h2>
          {g.items.map((t) => {
            const cat = cats.get(t.category);
            const late = !t.done && t.due !== null && t.due < today;
            return (
              <div key={t.id} className="todo-row">
                <input type="checkbox" checked={t.done} aria-label={`${t.title} 완료`} onChange={() => onToggle(t.id)} />
                <button className="todo-main" onClick={() => onOpen(t)}>
                  <span className={`todo-title${t.done ? ' done' : ''}`}>{t.title}</span>
                  {t.due && (
                    <span className={`todo-due${late ? ' late' : ''}`}>
                      {t.due === today ? '오늘' : fmt(parseISO(t.due), 'M월 d일 (E)')}{late && ' · 지남'}
                    </span>
                  )}
                </button>
                <span className="tag" style={{ background: cat.bg, color: cat.fg }}>{cat.label}</span>
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}
