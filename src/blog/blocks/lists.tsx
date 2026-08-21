import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import type { BlockProps } from '../types';

interface ListItem {
  text: string;
  done: boolean;
}
interface ListData {
  items: ListItem[];
}

/**
 * Bullet, numbered and check lists.
 *
 * Each item is its own row with its own marker and its own editable field, not
 * one textarea holding every line. A single field meant Enter added an
 * invisible newline: the author saw no new bullet and no moved caret, so it
 * read as nothing happening at all.
 *
 * Enter adds an item after the current one. Backspace in an empty item removes
 * it, and removing the last one leaves the block via onRemove — the same
 * gesture that gets you out of any other empty block.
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
}: BlockProps<ListData, object> & { kind: 'bullet' | 'number' | 'check' }) {
  const items = data.items.length > 0 ? data.items : [{ text: '', done: false }];
  const set = (next: ListItem[]) => onChange?.({ data: { items: next }, settings });

  if (!editing) {
    const Tag = kind === 'number' ? 'ol' : 'ul';
    return (
      <Tag className={`blog-list blog-list-${kind}`}>
        {items.map((it, i) => (
          <li key={i} className={kind === 'check' && it.done ? 'is-done' : undefined}>
            {kind === 'check' && (
              // Presentational: a reader ticking a box in a published article
              // would change nothing, so it is not a real control.
              <span className="blog-check" aria-hidden="true">
                {it.done ? '✓' : ''}
              </span>
            )}
            <span>{renderRich(it.text)}</span>
          </li>
        ))}
      </Tag>
    );
  }

  return (
    <div className={`blog-list-editing blog-list-${kind}`}>
      {items.map((it, i) => (
        <div className="blog-list-row" key={i}>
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
              {kind === 'number' ? `${i + 1}.` : '•'}
            </span>
          )}

          <InlineText
            className={kind === 'check' && it.done ? 'is-done' : ''}
            ariaLabel={`List item ${i + 1}`}
            placeholder={i === 0 ? 'List item…' : ''}
            value={it.text}
            autoFocus={autoFocus && i === items.length - 1}
            onChange={(text) => set(items.map((x, n) => (n === i ? { ...x, text } : x)))}
            onEnter={() => {
              const next = [...items];
              next.splice(i + 1, 0, { text: '', done: false });
              set(next);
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
      ))}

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

registerBlock<ListData, object>({
  meta: {
    type: 'bulletList',
    label: 'Bullet list',
    description: 'An unordered list.',
    category: 'Basic',
    icon: 'HiOutlineListBullet',
    keywords: ['ul', 'unordered', 'points', 'list'],
  },
  create: () => ({ data: { items: [{ text: '', done: false }] }, settings: {} }),
  Block: (p: BlockProps<ListData, object>) => <List {...p} kind="bullet" />,
});

registerBlock<ListData, object>({
  meta: {
    type: 'numberedList',
    label: 'Numbered list',
    description: 'An ordered list.',
    category: 'Basic',
    icon: 'HiOutlineNumberedList',
    keywords: ['ol', 'ordered', 'steps', 'list'],
  },
  create: () => ({ data: { items: [{ text: '', done: false }] }, settings: {} }),
  Block: (p: BlockProps<ListData, object>) => <List {...p} kind="number" />,
});

registerBlock<ListData, object>({
  meta: {
    type: 'checklist',
    label: 'Checklist',
    description: 'A to-do list you can tick while writing.',
    category: 'Basic',
    icon: 'HiOutlineCheckCircle',
    keywords: ['todo', 'task', 'tick', 'checkbox', 'list'],
  },
  create: () => ({ data: { items: [{ text: '', done: false }] }, settings: {} }),
  Block: (p: BlockProps<ListData, object>) => <List {...p} kind="check" />,
});
