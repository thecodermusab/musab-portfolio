import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineChevronUp,
  HiOutlineChevronDown,
} from 'react-icons/hi2';
import type { ReactNode } from 'react';

/**
 * Repeatable rows, edited in place.
 *
 * Timelines, roadmaps, stats, glossaries, changelogs, quiz options, review
 * scores, dependencies and a dozen others are all "a list of small records the
 * author adds to". Written once each, that is a dozen near-identical add /
 * remove / reorder implementations and a dozen chances to get keyboard
 * behaviour subtly different.
 *
 * The row's own fields stay with the block — this owns only the structure, so
 * a row still renders as the finished thing rather than as a form.
 */
export function RowList<T>({
  items,
  onChange,
  create,
  renderRow,
  addLabel = 'Add row',
  className = '',
  rowClassName = '',
}: {
  items: T[];
  onChange: (next: T[]) => void;
  /** A blank record, so the Add button never needs the caller's help. */
  create: () => T;
  renderRow: (item: T, index: number, set: (next: T) => void) => ReactNode;
  addLabel?: string;
  className?: string;
  rowClassName?: string;
}) {
  const replace = (i: number, next: T) => onChange(items.map((x, n) => (n === i ? next : x)));
  const remove = (i: number) => onChange(items.filter((_, n) => n !== i));

  const move = (i: number, delta: number) => {
    const j = i + delta;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className={`blog-rowlist ${className}`}>
      {items.map((item, i) => (
        <div className={`blog-rowlist-row ${rowClassName}`} key={i}>
          <div className="blog-rowlist-content">
            {renderRow(item, i, (next) => replace(i, next))}
          </div>

          {/* Hidden until the row is hovered or something inside it has focus,
              so the article reads as an article while it is being written. */}
          <div className="blog-rowlist-controls">
            <button
              type="button"
              onClick={() => move(i, -1)}
              disabled={i === 0}
              aria-label={`Move item ${i + 1} up`}
            >
              <HiOutlineChevronUp aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => move(i, 1)}
              disabled={i === items.length - 1}
              aria-label={`Move item ${i + 1} down`}
            >
              <HiOutlineChevronDown aria-hidden="true" />
            </button>
            <button
              type="button"
              className="is-danger"
              onClick={() => remove(i)}
              aria-label={`Remove item ${i + 1}`}
            >
              <HiOutlineTrash aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        className="blog-rowlist-add"
        onClick={() => onChange([...items, create()])}
      >
        <HiOutlinePlus aria-hidden="true" /> {addLabel}
      </button>
    </div>
  );
}
