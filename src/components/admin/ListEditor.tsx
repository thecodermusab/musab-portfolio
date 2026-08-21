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
  /** Lay each item out as a single row instead of a stacked card. Suited to
   *  lists whose items hold two or three short fields: as cards, seventeen
   *  skills ran to roughly 7,600px of scrolling to edit two fields apiece.
   *  Lists with many fields per item (projects, experience) stay as cards. */
  compact?: boolean;
  /** Hard cap on list length. The add button disables at the limit rather than
   *  disappearing, so the control does not silently vanish from the layout. */
  maxItems?: number;
  /** Column headings for `compact`, shown once above the rows. Each row's own
   *  field labels are then kept for screen readers but hidden visually, so the
   *  heading is not repeated on every line. Must match the field order in
   *  `renderItem`. */
  columns?: string[];
}

export function ListEditor<T>({
  items,
  onChange,
  renderItem,
  newItem,
  addLabel,
  itemLabel,
  compact = false,
  columns,
  maxItems,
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

  const atCap = maxItems !== undefined && items.length >= maxItems;

  const actions = (item: T, i: number) => {
    const name = itemLabel?.(item, i) ?? `item ${i + 1}`;
    return (
      <div className="admin-list-item-actions">
        <button
          type="button"
          className="admin-icon-button"
          onClick={() => move(i, -1)}
          disabled={i === 0}
          aria-label={`Move ${name} up`}
        >
          <HiOutlineArrowUp aria-hidden="true" />
        </button>
        <button
          type="button"
          className="admin-icon-button"
          onClick={() => move(i, 1)}
          disabled={i === items.length - 1}
          aria-label={`Move ${name} down`}
        >
          <HiOutlineArrowDown aria-hidden="true" />
        </button>
        <button
          type="button"
          className="admin-icon-button admin-icon-button-danger"
          onClick={() => remove(i)}
          aria-label={`Remove ${name}`}
        >
          <HiOutlineTrash aria-hidden="true" />
        </button>
      </div>
    );
  };

  if (compact) {
    return (
      <div className="admin-list admin-list-compact">
        {columns && (
          /* aria-hidden: each row still carries its own real <label> text for
             assistive tech, so announcing these headings too would double up. */
          <div className="admin-row admin-row-head" aria-hidden="true">
            <div className="admin-form">
              {columns.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
            <div className="admin-row-actions-spacer" />
          </div>
        )}

        {items.map((item, i) => (
          <div className="admin-row" key={i}>
            {renderItem(item, (next) => replace(i, next), i)}
            {actions(item, i)}
          </div>
        ))}

        <button
          type="button"
          className="admin-button"
          onClick={() => onChange([...items, newItem()])}
          disabled={atCap}
        >
          <HiOutlinePlus aria-hidden="true" /> {addLabel}
        </button>
      </div>
    );
  }

  return (
    <div className="admin-list">
      {items.map((item, i) => (
        <div className="admin-list-item" key={i}>
          <div className="admin-list-item-header">
            <span className="admin-list-item-label">{itemLabel?.(item, i) ?? `Item ${i + 1}`}</span>
            {actions(item, i)}
          </div>
          {renderItem(item, (next) => replace(i, next), i)}
        </div>
      ))}

      <button
        type="button"
        className="admin-button"
        onClick={() => onChange([...items, newItem()])}
        disabled={atCap}
      >
        <HiOutlinePlus aria-hidden="true" /> {addLabel}
      </button>
    </div>
  );
}
