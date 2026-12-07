import { useEffect, useState } from 'react';
import { COLOR_KEYS, PALETTE, type CategoryItem, type ColorKey, type Item } from '../types';
import { Close, Plus } from './Icons';

interface Props {
  categories: CategoryItem[];
  items: Item[];
  onSave: (cats: CategoryItem[]) => void;
  onAdd: () => void;
  onDelete: (cat: CategoryItem, moveTo: string) => void;
  onClose: () => void;
}

export function CategoryManager({ categories, items, onSave, onAdd, onDelete, onClose }: Props) {
  const [deleting, setDeleting] = useState<CategoryItem | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const update = (id: string, patch: Partial<CategoryItem>) =>
    onSave(categories.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const countFor = (slug: string) => items.filter((i) => i.category === slug).length;

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="카테고리 관리" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2 className="sheet-title">카테고리 관리</h2>
          <button className="icon-btn" aria-label="닫기" onClick={onClose}><Close /></button>
        </div>

        <ul className="cat-list">
          {categories.map((c) => (
            <CategoryRow
              key={c.id}
              cat={c}
              count={countFor(c.slug)}
              canDelete={categories.length > 1}
              onRename={(label) => update(c.id, { label })}
              onColor={(color) => update(c.id, { color })}
              onDelete={() => setDeleting(c)}
            />
          ))}
        </ul>

        <button className="ghost-btn add-cat" onClick={onAdd}><Plus size={16} /> 카테고리 추가</button>

        {deleting && (
          <DeleteConfirm
            cat={deleting}
            count={countFor(deleting.slug)}
            others={categories.filter((c) => c.id !== deleting.id)}
            onCancel={() => setDeleting(null)}
            onConfirm={(moveTo) => { onDelete(deleting, moveTo); setDeleting(null); }}
          />
        )}
      </div>
    </div>
  );
}

function CategoryRow({ cat, count, canDelete, onRename, onColor, onDelete }: {
  cat: CategoryItem; count: number; canDelete: boolean;
  onRename: (label: string) => void; onColor: (c: ColorKey) => void; onDelete: () => void;
}) {
  const [label, setLabel] = useState(cat.label);
  useEffect(() => setLabel(cat.label), [cat.label]);
  const commit = () => {
    const v = label.trim();
    if (!v) setLabel(cat.label);
    else if (v !== cat.label) onRename(v);
  };
  const p = PALETTE[cat.color] ?? PALETTE.gray;
  return (
    <li className="cat-row">
      <div className="cat-row-top">
        <span className="cat-dot" style={{ background: p.dot }} aria-hidden="true" />
        <input
          className="cat-name"
          value={label}
          aria-label="카테고리 이름"
          maxLength={20}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
        />
        <span className="cat-count">{count}개</span>
        {canDelete && <button className="danger-btn small" onClick={onDelete}>삭제</button>}
      </div>
      <div className="swatches" role="radiogroup" aria-label={`${cat.label} 색`}>
        {COLOR_KEYS.map((k) => (
          <button
            key={k}
            role="radio"
            aria-checked={cat.color === k}
            aria-label={PALETTE[k].name}
            className="swatch"
            style={{ background: PALETTE[k].dot }}
            onClick={() => onColor(k)}
          />
        ))}
      </div>
    </li>
  );
}

function DeleteConfirm({ cat, count, others, onCancel, onConfirm }: {
  cat: CategoryItem; count: number; others: CategoryItem[];
  onCancel: () => void; onConfirm: (moveTo: string) => void;
}) {
  const [moveTo, setMoveTo] = useState(others[0]?.slug ?? '');
  return (
    <div className="delete-confirm" role="alertdialog" aria-label={`${cat.label} 삭제`}>
      <p><strong>{cat.label}</strong> 카테고리를 삭제할까요?</p>
      {count > 0 && (
        <label className="field">
          <span>여기 있던 {count}개 항목을 옮길 곳</span>
          <select value={moveTo} onChange={(e) => setMoveTo(e.target.value)}>
            {others.map((o) => <option key={o.id} value={o.slug}>{o.label}</option>)}
          </select>
        </label>
      )}
      <div className="sheet-actions">
        <span className="spacer" />
        <button className="ghost-btn" onClick={onCancel}>취소</button>
        <button className="danger-btn solid" onClick={() => onConfirm(moveTo)}>삭제</button>
      </div>
    </div>
  );
}
