import { useEffect, useMemo, useRef, useState } from 'react';
import { resolveIcon } from '../data/iconRegistry';
import { blocksByCategory, searchBlocks } from './registry';
import type { BlockMeta } from './types';
import './BlockPicker.css';

/**
 * The block menu, opened by "+ Add block" or by typing "/".
 *
 * Reads entirely from the registry, so a newly registered block appears here
 * with no change to this file.
 */
export function BlockPicker({
  onPick,
  onClose,
  query,
  onQueryChange,
}: {
  onPick: (type: string) => void;
  onClose: () => void;
  query: string;
  onQueryChange: (q: string) => void;
}) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const groups = useMemo(
    () =>
      query.trim()
        ? [{ category: 'Results' as const, blocks: searchBlocks(query) }]
        : blocksByCategory(),
    [query],
  );

  // One flat list behind the grouped display, so arrow keys move through
  // results in the order they are read rather than jumping between groups.
  const flat: BlockMeta[] = useMemo(() => groups.flatMap((g) => g.blocks), [groups]);

  // A changed query renders a different list; keeping the old index would leave
  // the highlight on whatever happens to sit there now.
  useEffect(() => setActive(0), [query]);

  // Focus lands here whether the picker was opened by the button or by "/",
  // so typing continues into the search either way.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (flat.length ? (i + 1) % flat.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (flat.length ? (i - 1 + flat.length) % flat.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (flat[active]) onPick(flat[active].type);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div className="block-picker" onKeyDown={onKeyDown} role="dialog" aria-label="Add a block">
      <input
        ref={inputRef}
        className="block-picker-search"
        value={query}
        placeholder="Search blocks…"
        onChange={(e) => onQueryChange(e.target.value)}
        aria-label="Search blocks"
      />

      <div className="block-picker-list" ref={listRef}>
        {flat.length === 0 && <p className="block-picker-empty">No blocks match “{query}”.</p>}

        {groups.map((g) => (
          <div key={g.category} className="block-picker-group">
            <p className="block-picker-category">{g.category}</p>
            {g.blocks.map((b) => {
              const Icon = resolveIcon(b.icon);
              const index = flat.indexOf(b);
              return (
                <button
                  key={b.type}
                  type="button"
                  className="block-picker-item"
                  data-active={index === active}
                  /* Pointer down rather than click: a click fires after blur,
                     which would already have closed the picker when it is
                     opened from a text field. */
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onPick(b.type);
                  }}
                  onMouseEnter={() => setActive(index)}
                >
                  <span className="block-picker-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="block-picker-text">
                    <span className="block-picker-label">{b.label}</span>
                    <span className="block-picker-desc">{b.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
