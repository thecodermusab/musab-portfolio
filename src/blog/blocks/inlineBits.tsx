import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { BlockShell } from '../primitives/BlockShell';
import type { BlockProps } from '../types';

/* ---------- Keyboard shortcut ---------- */

interface Shortcut {
  keys: string;
  action: string;
}
interface KbdData {
  title: string;
  shortcuts: Shortcut[];
}

/** "Cmd + Shift + P" → ["Cmd", "Shift", "P"], so each key gets its own cap.
 *  Split on "+" and whitespace runs, dropping the empties a trailing "+"
 *  leaves behind while the author is still typing. */
function splitKeys(keys: string): string[] {
  return keys
    .split('+')
    .map((k) => k.trim())
    .filter(Boolean);
}

function KeyboardShortcut({ data, settings, editing, onChange }: BlockProps<KbdData, object>) {
  const set = (next: Partial<KbdData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineCommandLine"
      title={data.title}
      defaultTitle="Shortcuts"
      className="blog-kbd-block"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      <dl className="blog-kbd-list">
        {data.shortcuts.map((s, i) => (
          <div key={i} className="blog-kbd-row">
            <dt>
              {splitKeys(s.keys).map((k, n) => (
                <span key={n}>
                  {n > 0 && <span className="blog-kbd-plus">+</span>}
                  <kbd>{k}</kbd>
                </span>
              ))}
            </dt>
            <dd>{s.action}</dd>
          </div>
        ))}
      </dl>

      {editing && (
        <RowList<Shortcut>
          items={data.shortcuts}
          onChange={(shortcuts) => set({ shortcuts })}
          create={() => ({ keys: '', action: '' })}
          addLabel="Add shortcut"
          rowClassName="blog-chart-row"
          renderRow={(s, i, setRow) => (
            <>
              <input
                value={s.keys}
                placeholder="Cmd + Shift + P"
                aria-label={`Shortcut ${i + 1} keys`}
                onChange={(e) => setRow({ ...s, keys: e.target.value })}
              />
              <input
                value={s.action}
                placeholder="Open the command palette"
                aria-label={`Shortcut ${i + 1} action`}
                onChange={(e) => setRow({ ...s, action: e.target.value })}
              />
            </>
          )}
        />
      )}
    </BlockShell>
  );
}

registerBlock<KbdData, object>({
  meta: {
    type: 'keyboardShortcut',
    label: 'Keyboard shortcut',
    description: 'Key combinations and what they do.',
    category: 'Developer',
    icon: 'HiOutlineCommandLine',
    keywords: ['keyboard', 'shortcut', 'keys', 'kbd', 'hotkey', 'binding', 'combo'],
  },
  // Seeded like the other fact-table blocks, so a fresh one shows its shape
  // instead of an empty box the author has to guess the format of.
  create: () => ({
    data: {
      title: '',
      shortcuts: [{ keys: 'Cmd + K', action: '' }],
    },
    settings: {},
  }),
  Block: KeyboardShortcut,
});

/* ---------- Badges / tags ---------- */

interface Badge {
  text: string;
  hue: string;
}
interface BadgeData {
  items: Badge[];
}
interface BadgeSettings {
  style: 'solid' | 'outline';
}

function Badges({ data, settings, editing, onChange }: BlockProps<BadgeData, BadgeSettings>) {
  const set = (items: Badge[]) => onChange?.({ data: { items }, settings });

  return (
    <div className={`blog-badges is-${settings.style ?? 'outline'}`}>
      <div className="blog-badges-row">
        {data.items
          .filter((b) => b.text || editing)
          .map((b, i) => (
            <span
              key={i}
              className="blog-badge"
              style={{ '--badge-hue': b.hue || '#1ef801' } as React.CSSProperties}
            >
              {editing ? (
                <>
                  <input
                    value={b.text}
                    placeholder="tag"
                    aria-label={`Tag ${i + 1}`}
                    onChange={(e) =>
                      set(data.items.map((x, n) => (n === i ? { ...x, text: e.target.value } : x)))
                    }
                  />
                  <input
                    type="color"
                    className="blog-badge-colour"
                    value={b.hue || '#1ef801'}
                    aria-label={`Tag ${i + 1} colour`}
                    onChange={(e) =>
                      set(data.items.map((x, n) => (n === i ? { ...x, hue: e.target.value } : x)))
                    }
                  />
                  <button
                    type="button"
                    className="blog-badge-remove"
                    aria-label={`Remove tag ${i + 1}`}
                    onClick={() => set(data.items.filter((_, n) => n !== i))}
                  >
                    ×
                  </button>
                </>
              ) : (
                b.text
              )}
            </span>
          ))}
      </div>

      {editing && (
        <button
          type="button"
          className="blog-rowlist-add"
          onClick={() => set([...data.items, { text: '', hue: '#1ef801' }])}
        >
          + Add tag
        </button>
      )}
    </div>
  );
}

registerBlock<BadgeData, BadgeSettings>({
  meta: {
    type: 'badges',
    label: 'Badges / tags',
    description: 'A row of small labels.',
    category: 'Text',
    icon: 'HiOutlineTag',
    keywords: ['badge', 'tag', 'label', 'chip', 'pill', 'topics', 'categories'],
  },
  create: () => ({
    data: { items: [{ text: '', hue: '#1ef801' }] },
    settings: { style: 'outline' as const },
  }),
  Block: Badges,
});
