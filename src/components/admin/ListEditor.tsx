import type { ReactNode } from 'react';
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineArrowUp,
  HiOutlineArrowDown,
} from 'react-icons/hi2';

interface ListEditorProps<T> {
  items: T[];
  onChange: (next: T[]) => void;
  renderItem: (item: T, update: (next: T) => void, index: number) => ReactNode;
  newItem: () => T;
  addLabel: string;
  itemLabel?: (item: T, index: number) => string;
}

export function ListEditor<T>({
  items,
  onChange,
  renderItem,
  newItem,
  addLabel,
  itemLabel,
}: ListEditorProps<T>) {
  const replace = (index: number, next: T) => {
    const copy = [...items];
    copy[index] = next;
    onChange(copy);
  };

  const remove = (index: number) => onChange(items.filter((_, i) => i !== index));

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
  };

  return (
    <div className="admin-list">
      {items.map((item, i) => (
        <div className="admin-list-item" key={i}>
          <div className="admin-list-item-header">
            <span className="admin-list-item-label">{itemLabel?.(item, i) ?? `Item ${i + 1}`}</span>
            <div className="admin-list-item-actions">
              <button
                type="button"
                className="admin-icon-button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                aria-label={`Move ${itemLabel?.(item, i) ?? `item ${i + 1}`} up`}
              >
                <HiOutlineArrowUp aria-hidden="true" />
              </button>
              <button
                type="button"
                className="admin-icon-button"
                onClick={() => move(i, 1)}
                disabled={i === items.length - 1}
                aria-label={`Move ${itemLabel?.(item, i) ?? `item ${i + 1}`} down`}
              >
                <HiOutlineArrowDown aria-hidden="true" />
              </button>
              <button
                type="button"
                className="admin-icon-button admin-icon-button-danger"
                onClick={() => remove(i)}
                aria-label={`Remove ${itemLabel?.(item, i) ?? `item ${i + 1}`}`}
              >
                <HiOutlineTrash aria-hidden="true" />
              </button>
            </div>
          </div>
          {renderItem(item, (next) => replace(i, next), i)}
        </div>
      ))}

      <button
        type="button"
        className="admin-button"
        onClick={() => onChange([...items, newItem()])}
      >
        <HiOutlinePlus aria-hidden="true" /> {addLabel}
      </button>
    </div>
  );
}
