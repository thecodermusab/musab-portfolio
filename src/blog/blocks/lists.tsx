import { TextAreaField } from '../../components/admin/Field';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import type { BlockEditorProps, BlockViewProps } from '../types';

interface ListData {
  items: string[];
}

/* Items split on newline with no filtering. Dropping empty entries destroys the
   newline as it is typed, which makes a second item impossible to add — a bug
   that shipped three times in this project before. */
function itemsField(
  data: ListData,
  settings: object,
  onChange: (n: { data: ListData; settings: object }) => void,
  label: string,
) {
  return (
    <TextAreaField
      label={label}
      hint="One per line. **bold** and [links](url) work."
      value={data.items.join('\n')}
      onChange={(v) => onChange({ data: { items: v.split('\n') }, settings })}
    />
  );
}

function BulletView({ data }: BlockViewProps<ListData>) {
  return (
    <ul className="blog-list blog-list-bullet">
      {data.items.map((it, i) => (
        <li key={i}>{renderRich(it)}</li>
      ))}
    </ul>
  );
}

function NumberedView({ data }: BlockViewProps<ListData>) {
  return (
    <ol className="blog-list blog-list-numbered">
      {data.items.map((it, i) => (
        <li key={i}>{renderRich(it)}</li>
      ))}
    </ol>
  );
}

registerBlock<ListData, object>({
  meta: {
    type: 'bulletList',
    label: 'Bullet list',
    description: 'An unordered list.',
    category: 'Basic',
    icon: 'HiOutlineListBullet',
    keywords: ['ul', 'unordered', 'points'],
  },
  create: () => ({ data: { items: [''] }, settings: {} }),
  View: BulletView,
  Editor: ({ data, settings, onChange }: BlockEditorProps<ListData, object>) =>
    itemsField(data, settings, onChange, 'Items'),
});

registerBlock<ListData, object>({
  meta: {
    type: 'numberedList',
    label: 'Numbered list',
    description: 'An ordered list.',
    category: 'Basic',
    icon: 'HiOutlineNumberedList',
    keywords: ['ol', 'ordered', 'steps'],
  },
  create: () => ({ data: { items: [''] }, settings: {} }),
  View: NumberedView,
  Editor: ({ data, settings, onChange }: BlockEditorProps<ListData, object>) =>
    itemsField(data, settings, onChange, 'Items'),
});

/* ---------- Checklist ---------- */

interface ChecklistData {
  items: { text: string; done: boolean }[];
}

function ChecklistView({ data }: BlockViewProps<ChecklistData>) {
  return (
    <ul className="blog-list blog-checklist">
      {data.items.map((it, i) => (
        <li key={i} className={it.done ? 'is-done' : undefined}>
          {/* Presentational, not interactive: a reader ticking a box in an
              article would change nothing, so it is not a real control. */}
          <span className="blog-check" aria-hidden="true">
            {it.done ? '✓' : ''}
          </span>
          <span>{renderRich(it.text)}</span>
        </li>
      ))}
    </ul>
  );
}

function ChecklistEditor({ data, settings, onChange }: BlockEditorProps<ChecklistData, object>) {
  return (
    <TextAreaField
      label="Items (one per line, prefix with x for ticked)"
      hint="x Shipped the thing"
      value={data.items.map((i) => (i.done ? `x ${i.text}` : i.text)).join('\n')}
      onChange={(v) =>
        onChange({
          data: {
            items: v.split('\n').map((line) => {
              const done = /^x\s/i.test(line);
              return { text: done ? line.slice(2) : line, done };
            }),
          },
          settings,
        })
      }
    />
  );
}

registerBlock<ChecklistData, object>({
  meta: {
    type: 'checklist',
    label: 'Checklist',
    description: 'A to-do list with ticked and unticked items.',
    category: 'Basic',
    icon: 'HiOutlineCheckCircle',
    keywords: ['todo', 'task', 'tick', 'checkbox'],
  },
  create: () => ({ data: { items: [{ text: '', done: false }] }, settings: {} }),
  View: ChecklistView,
  Editor: ChecklistEditor,
});
