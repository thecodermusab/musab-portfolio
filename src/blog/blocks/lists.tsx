import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import type { BlockProps } from '../types';

interface ListData {
  items: string[];
}

/**
 * Bullet and numbered lists.
 *
 * Edited as one field, one item per line, inside the rendered list's own
 * typography. Splitting on newline without filtering: dropping empty entries
 * destroys the newline as it is typed, which makes a second item impossible to
 * add — a bug that shipped three times in this project before.
 */
function List({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
  ordered,
}: BlockProps<ListData, object> & { ordered: boolean }) {
  const Tag = ordered ? 'ol' : 'ul';
  const cls = `blog-list ${ordered ? 'blog-list-numbered' : 'blog-list-bullet'}`;

  if (!editing) {
    return (
      <Tag className={cls}>
        {data.items.map((it, i) => (
          <li key={i}>{renderRich(it)}</li>
        ))}
      </Tag>
    );
  }

  return (
    <div className="blog-list-edit">
      <span className="blog-list-marker" aria-hidden="true">
        {ordered ? '1.' : '•'}
      </span>
      <InlineText
        ariaLabel={ordered ? 'Numbered list items' : 'Bullet list items'}
        placeholder="List item… (one per line)"
        value={data.items.join('\n')}
        autoFocus={autoFocus}
        /* Enter adds an item rather than leaving the block — that is what Enter
           means inside a list. */
        enterMakesNewBlock={false}
        onChange={(v) => onChange?.({ data: { items: v.split('\n') }, settings })}
        onEnter={onEnter}
        onBackspaceEmpty={onRemove}
      />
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
  create: () => ({ data: { items: [''] }, settings: {} }),
  Block: (p: BlockProps<ListData, object>) => <List {...p} ordered={false} />,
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
  create: () => ({ data: { items: [''] }, settings: {} }),
  Block: (p: BlockProps<ListData, object>) => <List {...p} ordered={true} />,
});

/* ---------- Checklist ---------- */

interface ChecklistData {
  items: { text: string; done: boolean }[];
}

function Checklist({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<ChecklistData, object>) {
  if (!editing) {
    return (
      <ul className="blog-list blog-checklist">
        {data.items.map((it, i) => (
          <li key={i} className={it.done ? 'is-done' : undefined}>
            {/* Presentational, not interactive: a reader ticking a box in an
                article would change nothing. */}
            <span className="blog-check" aria-hidden="true">
              {it.done ? '✓' : ''}
            </span>
            <span>{renderRich(it.text)}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="blog-list-edit">
      <span className="blog-list-marker" aria-hidden="true">
        ☐
      </span>
      <InlineText
        ariaLabel="Checklist items"
        placeholder="Task… (prefix a line with x for ticked)"
        value={data.items.map((i) => (i.done ? `x ${i.text}` : i.text)).join('\n')}
        autoFocus={autoFocus}
        enterMakesNewBlock={false}
        onChange={(v) =>
          onChange?.({
            data: {
              items: v.split('\n').map((line) => {
                const done = /^x\s/i.test(line);
                return { text: done ? line.slice(2) : line, done };
              }),
            },
            settings,
          })
        }
        onEnter={onEnter}
        onBackspaceEmpty={onRemove}
      />
    </div>
  );
}

registerBlock<ChecklistData, object>({
  meta: {
    type: 'checklist',
    label: 'Checklist',
    description: 'A to-do list with ticked and unticked items.',
    category: 'Basic',
    icon: 'HiOutlineCheckCircle',
    keywords: ['todo', 'task', 'tick', 'checkbox', 'list'],
  },
  create: () => ({ data: { items: [{ text: '', done: false }] }, settings: {} }),
  Block: Checklist,
});
