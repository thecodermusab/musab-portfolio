import type { ReactNode } from 'react';
import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import type { BlockProps } from '../types';

interface ListItem {
  text: string;
  done: boolean;
  /** Nesting level. Absent on items saved before nesting existed, so every
   *  read of it falls back to 0 rather than producing NaN indentation. */
  depth?: number;
}
interface ListData {
  items: ListItem[];
}

type Kind = 'bullet' | 'number' | 'check';

/** Bullet glyph by level, the way a nested list is conventionally drawn. */
const MARKERS = ['•', '◦', '▪'];

const depthOf = (it: ListItem) => Math.max(0, Math.min(5, it.depth ?? 0));

/**
 * Builds a real nested list from the flat, depth-tagged array.
 *
 * The editor keeps items flat because that is what Tab and Enter operate on,
 * but a published list has to be genuinely nested markup — a screen reader
 * announces the level from the structure, and no amount of indentation
 * padding tells it anything.
 */
function nest(items: ListItem[], kind: Kind, from = 0, level = 0): [ReactNode, number] {
  const Tag = kind === 'number' ? 'ol' : 'ul';
  const children: ReactNode[] = [];
  let i = from;

  while (i < items.length) {
    const d = depthOf(items[i]);
    if (d < level) break;

    if (d > level) {
      // A deeper run belongs inside the item just emitted, not beside it.
      const [sub, next] = nest(items, kind, i, d);
      children.push(
        <li key={`s${i}`} className="blog-list-nested">
          {sub}
        </li>,
      );
      i = next;
      continue;
    }

    const it = items[i];
    children.push(
      <li key={i} className={kind === 'check' && it.done ? 'is-done' : undefined}>
        {kind === 'check' && (
          // Presentational: a reader ticking a box in a published article
          // would change nothing, so it is not a real control.
          <span className="blog-check" aria-hidden="true">
            {it.done ? '✓' : ''}
          </span>
        )}
        <span>{renderRich(it.text)}</span>
      </li>,
    );
    i++;
  }

  return [
    <Tag className={`blog-list blog-list-${kind}`} key={`l${from}`}>
      {children}
    </Tag>,
    i,
  ];
}

/**
 * Bullet, numbered and check lists.
 *
 * Each item is its own row with its own marker and its own editable field, not
 * one textarea holding every line. A single field meant Enter added an
 * invisible newline: the author saw no new bullet and no moved caret, so it
 * read as nothing happening at all.
 *
 * Enter adds an item after the current one. Tab indents it under the one
 * above, Shift+Tab outdents. Backspace in an empty item removes it, and
 * removing the last one leaves the block via onRemove — the same gesture that
 * gets you out of any other empty block.
 */
function List({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
  kind,
}: BlockProps<ListData, object> & { kind: Kind }) {
  const items = data.items.length > 0 ? data.items : [{ text: '', done: false, depth: 0 }];
  const set = (next: ListItem[]) => onChange?.({ data: { items: next }, settings });

  if (!editing) return nest(items, kind)[0];

  return (
    <div className={`blog-list-editing blog-list-${kind}`}>
      {items.map((it, i) => {
        const d = depthOf(it);
        // An item can only be one level deeper than the one above it —
        // otherwise the nesting has a gap the read view cannot represent.
        const maxDepth = i === 0 ? 0 : depthOf(items[i - 1]) + 1;

        return (
          <div className="blog-list-row" key={i} style={{ paddingLeft: d * 22 }}>
            {kind === 'check' ? (
              <button
                type="button"
                className={`blog-check blog-check-button${it.done ? ' is-done' : ''}`}
                aria-pressed={it.done}
                aria-label={`Mark item ${i + 1} ${it.done ? 'not done' : 'done'}`}
                onClick={() => set(items.map((x, n) => (n === i ? { ...x, done: !x.done } : x)))}
              >
                {it.done ? '✓' : ''}
              </button>
            ) : (
              <span className="blog-list-marker" aria-hidden="true">
                {kind === 'number' ? `${i + 1}.` : MARKERS[d % MARKERS.length]}
              </span>
            )}

            <InlineText
              className={kind === 'check' && it.done ? 'is-done' : ''}
              ariaLabel={`List item ${i + 1}${d ? `, level ${d + 1}` : ''}`}
              placeholder={i === 0 ? 'List item…' : ''}
              value={it.text}
              autoFocus={autoFocus && i === items.length - 1}
              onChange={(text) => set(items.map((x, n) => (n === i ? { ...x, text } : x)))}
              onEnter={() => {
                const next = [...items];
                // A new item starts at the same level as the one it follows.
                next.splice(i + 1, 0, { text: '', done: false, depth: d });
                set(next);
              }}
              onTab={(shift) => {
                const target = shift ? Math.max(0, d - 1) : Math.min(maxDepth, d + 1);
                if (target === d) return;
                set(items.map((x, n) => (n === i ? { ...x, depth: target } : x)));
              }}
              onBackspaceEmpty={() => {
                // The last empty item leaves the block entirely, rather than
                // trapping the caret in a list that cannot be escaped.
                if (items.length === 1) {
                  onRemove?.();
                  return;
                }
                set(items.filter((_, n) => n !== i));
              }}
            />
          </div>
        );
      })}

      <button
        type="button"
        className="blog-list-exit"
        onClick={() => onEnter?.()}
        aria-label="Finish the list and continue writing"
      >
        Continue writing ↵
      </button>
    </div>
  );
}

const LISTS = [
  {
    kind: 'bullet' as const,
    type: 'bulletList',
    label: 'Bullet list',
    description: 'An unordered list. Tab indents an item under the one above.',
    icon: 'HiOutlineListBullet',
    keywords: ['ul', 'unordered', 'points', 'list', 'bullet', 'nested', 'indent'],
  },
  {
    kind: 'number' as const,
    type: 'numberedList',
    label: 'Numbered list',
    description: 'An ordered list. Tab indents an item under the one above.',
    icon: 'HiOutlineNumberedList',
    keywords: ['ol', 'ordered', 'steps', 'list', 'numbered', 'nested', 'indent'],
  },
  {
    kind: 'check' as const,
    type: 'checklist',
    label: 'Checklist',
    description: 'A to-do list you can tick while writing.',
    icon: 'HiOutlineCheckCircle',
    keywords: ['todo', 'task', 'tick', 'checkbox', 'list', 'nested'],
  },
];

LISTS.forEach((l) => {
  registerBlock<ListData, object>({
    meta: {
      type: l.type,
      label: l.label,
      description: l.description,
      category: 'Basic',
      icon: l.icon,
      keywords: l.keywords,
    },
    create: () => ({ data: { items: [{ text: '', done: false, depth: 0 }] }, settings: {} }),
    Block: (p: BlockProps<ListData, object>) => <List {...p} kind={l.kind} />,
  });
});
