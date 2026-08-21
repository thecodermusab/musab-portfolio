import { useEffect, useRef, useState } from 'react';
import { HiOutlinePlus } from 'react-icons/hi2';
import { BlockPicker } from './BlockPicker';

/**
 * The insertion point between blocks.
 *
 * Two ways in, both landing on the same picker: the "+ Add block" button, and
 * typing "/" in the field beside it.
 *
 * Typing "/" hands focus to the picker's own search rather than keeping it in
 * this field. Keeping it here would mean forwarding arrow and Enter keys into
 * the picker and mirroring its selection back out — two sources of truth for
 * one highlight. Moving focus keeps all of it in one component.
 */
export function AddBlockBar({ onInsert }: { onInsert: (type: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [text, setText] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);

  // Registered only while open, so the document is not carrying a listener for
  // every add-bar on the page the rest of the time.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const insert = (type: string) => {
    onInsert(type);
    setOpen(false);
    setQuery('');
    setText('');
  };

  return (
    <div className="add-block-bar" ref={wrapRef}>
      <button
        type="button"
        className="admin-button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <HiOutlinePlus aria-hidden="true" /> Add block
      </button>

      <input
        className="add-block-input"
        value={text}
        placeholder="Type / to insert a block…"
        aria-label="Type slash to insert a block"
        onChange={(e) => {
          const v = e.target.value;
          if (v.startsWith('/')) {
            // The slash and anything after it is menu input, not content: it
            // seeds the picker's search and never lands in the field, so
            // "/code" is not left behind once a block is inserted.
            setQuery(v.slice(1));
            setOpen(true);
            setText('');
            return;
          }
          setText(v);
        }}
      />

      {open && (
        <div className="block-picker-popover">
          <BlockPicker
            onPick={insert}
            onClose={() => setOpen(false)}
            query={query}
            onQueryChange={setQuery}
          />
        </div>
      )}
    </div>
  );
}
