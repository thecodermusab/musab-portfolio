import { useCallback, useEffect, useRef, useState } from 'react';
import { HiOutlineEllipsisHorizontal, HiOutlineBars2, HiOutlinePlus } from 'react-icons/hi2';
import { BlockPicker } from './BlockPicker';
import { getBlock, createBlock, newId } from './registry';
import type { AnyBlock } from './types';
import './blog-blocks.css';
import './ArticleEditor.css';

/**
 * The article, written as one continuous document.
 *
 * Every block renders as itself and is typed into directly — there is no form
 * beside a preview, because the block and the preview are the same component.
 *
 * Flow: type, Enter for a new paragraph, "/" to swap the current empty block
 * for something else, Backspace on an empty block to remove it.
 */
export function ArticleEditor({
  blocks,
  onChange,
}: {
  blocks: AnyBlock[];
  onChange: (next: AnyBlock[]) => void;
}) {
  /** Which block holds the caret, so only that one shows its controls. */
  const [activeId, setActiveId] = useState<string | null>(null);
  /** Block to focus after the next render — set when one is created or removed. */
  const [focusId, setFocusId] = useState<string | null>(null);
  /** The block whose "/" opened the picker; choosing replaces that block. */
  const [slashFor, setSlashFor] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // An empty article still needs somewhere to type, so it starts with one
  // paragraph rather than a blank page with no caret.
  useEffect(() => {
    if (blocks.length === 0) onChange([createBlock('paragraph')]);
  }, [blocks.length, onChange]);

  useEffect(() => {
    if (!menuFor && !slashFor) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setMenuFor(null);
        setSlashFor(null);
      }
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [menuFor, slashFor]);

  const indexOf = (id: string) => blocks.findIndex((b) => b.id === id);

  const replaceBlock = useCallback(
    (id: string, next: AnyBlock) => onChange(blocks.map((b) => (b.id === id ? next : b))),
    [blocks, onChange],
  );

  /** Enter: a paragraph below, caret in it. */
  const insertAfter = (id: string) => {
    const i = indexOf(id);
    const block = createBlock('paragraph');
    const next = [...blocks];
    next.splice(i + 1, 0, block);
    onChange(next);
    setFocusId(block.id);
  };

  /** Backspace in an empty block: remove it, caret to the end of the one above. */
  const removeBlock = (id: string) => {
    const i = indexOf(id);
    // Never leave the document with nothing to type into.
    if (blocks.length === 1) return;
    const next = blocks.filter((b) => b.id !== id);
    onChange(next);
    setFocusId(next[Math.max(0, i - 1)]?.id ?? null);
  };

  /** "/" replaces the block in place rather than appending, so the empty
   *  paragraph the author typed into becomes the block they chose. */
  const convert = (id: string, type: string) => {
    const i = indexOf(id);
    const block = createBlock(type);
    const next = [...blocks];
    next[i] = block;
    onChange(next);
    setSlashFor(null);
    setQuery('');
    setFocusId(block.id);
  };

  const move = (id: string, delta: number) => {
    const i = indexOf(id);
    const j = i + delta;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setMenuFor(null);
  };

  const duplicate = (id: string) => {
    const i = indexOf(id);
    const next = [...blocks];
    // A fresh id: two blocks sharing one breaks React's keys and every lookup
    // in this component, all of which are by id.
    next.splice(i + 1, 0, { ...blocks[i], id: newId() });
    onChange(next);
    setMenuFor(null);
  };

  return (
    <div className="article-editor blog-body" ref={rootRef}>
      {blocks.map((block, i) => {
        const def = getBlock(block.type);
        const isActive = activeId === block.id;

        return (
          <div
            key={block.id}
            className={`article-block${isActive ? ' is-active' : ''}`}
            onFocusCapture={() => setActiveId(block.id)}
          >
            <div className="article-block-handles" aria-hidden={!isActive}>
              <button
                type="button"
                className="article-handle"
                aria-label={`Block ${i + 1} options`}
                onClick={() => setMenuFor(menuFor === block.id ? null : block.id)}
              >
                <HiOutlineBars2 />
              </button>
              <button
                type="button"
                className="article-handle"
                aria-label={`More actions for block ${i + 1}`}
                onClick={() => setMenuFor(menuFor === block.id ? null : block.id)}
              >
                <HiOutlineEllipsisHorizontal />
              </button>
              {/* Many blocks — Stats, a chart, a card — are made of plain
                  fields with no Enter to press, so there was no way to get a
                  paragraph after one except deleting it. */}
              <button
                type="button"
                className="article-handle"
                aria-label={`Add a block after block ${i + 1}`}
                onClick={() => insertAfter(block.id)}
              >
                <HiOutlinePlus />
              </button>
            </div>

            <div className="article-block-body">
              {def ? (
                <def.Block
                  data={block.data as never}
                  settings={block.settings as never}
                  editing
                  autoFocus={focusId === block.id}
                  onChange={({ data, settings }) =>
                    replaceBlock(block.id, {
                      ...block,
                      data: data as Record<string, unknown>,
                      settings: settings as Record<string, unknown>,
                    })
                  }
                  onEnter={() => insertAfter(block.id)}
                  onRemove={() => removeBlock(block.id)}
                  onSlash={() => {
                    setSlashFor(block.id);
                    setQuery('');
                  }}
                />
              ) : (
                <p className="article-unknown">
                  Unknown block “{block.type}”.{' '}
                  <button type="button" onClick={() => removeBlock(block.id)}>
                    Remove
                  </button>
                </p>
              )}
            </div>

            {menuFor === block.id && (
              <div className="article-block-menu" role="menu">
                <button type="button" role="menuitem" onClick={() => duplicate(block.id)}>
                  Duplicate
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => move(block.id, -1)}
                  disabled={i === 0}
                >
                  Move up
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => move(block.id, 1)}
                  disabled={i === blocks.length - 1}
                >
                  Move down
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setSlashFor(block.id);
                    setQuery('');
                    setMenuFor(null);
                  }}
                >
                  Convert to…
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="is-danger"
                  onClick={() => {
                    removeBlock(block.id);
                    setMenuFor(null);
                  }}
                >
                  Delete
                </button>
              </div>
            )}

            {slashFor === block.id && (
              <div className="article-slash-menu">
                <BlockPicker
                  onPick={(type) => convert(block.id, type)}
                  onClose={() => setSlashFor(null)}
                  query={query}
                  onQueryChange={setQuery}
                />
              </div>
            )}
          </div>
        );
      })}

      {/* The end of the document is clickable. Without it, an article whose
          last block has no text field — a chart, a card, a set of stats —
          cannot be continued at all. */}
      <button
        type="button"
        className="article-append"
        onClick={() => {
          const block = createBlock('paragraph');
          onChange([...blocks, block]);
          setFocusId(block.id);
        }}
      >
        Click here to keep writing, or press / for a block
      </button>
    </div>
  );
}
