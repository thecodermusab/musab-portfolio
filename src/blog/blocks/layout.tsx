import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { Popover, PopField } from '../primitives/Popover';
import type { BlockProps } from '../types';

/* ---------- Columns ---------- */

interface ColumnsData {
  columns: string[];
}
interface ColumnsSettings {
  count: number;
}

function Columns({ data, settings, editing, onChange }: BlockProps<ColumnsData, ColumnsSettings>) {
  const count = Math.max(2, Math.min(4, settings.count || 2));
  // Always render `count` columns even if the saved data has fewer, so
  // changing the count never drops text the author already wrote.
  const columns = Array.from({ length: count }, (_, i) => data.columns[i] ?? '');
  const set = (next: string[]) => onChange?.({ data: { columns: next }, settings });

  return (
    <div className="blog-columns" style={{ '--columns': count } as React.CSSProperties}>
      {columns.map((c, i) => (
        <div className="blog-column" key={i}>
          {editing ? (
            <InlineText
              ariaLabel={`Column ${i + 1}`}
              placeholder={`Column ${i + 1}`}
              value={c}
              enterMakesNewBlock={false}
              onChange={(v) => set(columns.map((x, n) => (n === i ? v : x)))}
            />
          ) : (
            c.split('\n').map((line, n) => <p key={n}>{renderRich(line)}</p>)
          )}
        </div>
      ))}

      {editing && (
        <Popover label="Column settings">
          <PopField label="Columns">
            <input
              type="number"
              min={2}
              max={4}
              value={count}
              onChange={(e) =>
                onChange?.({ data, settings: { count: Number(e.target.value) || 2 } })
              }
            />
          </PopField>
        </Popover>
      )}
    </div>
  );
}

registerBlock<ColumnsData, ColumnsSettings>({
  meta: {
    type: 'columns',
    label: 'Columns',
    description: 'Two to four columns that stack on a narrow screen.',
    category: 'Layout',
    icon: 'HiOutlineViewColumns',
    keywords: ['columns', 'side by side', 'grid', 'split', 'layout', 'two column'],
  },
  create: () => ({ data: { columns: ['', ''] }, settings: { count: 2 } }),
  Block: Columns,
});

/* ---------- Spacer ---------- */

interface SpacerSettings {
  height: number;
}

function Spacer({
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<object, SpacerSettings>) {
  const height = settings.height || 48;

  if (!editing) return <div className="blog-spacer" style={{ height }} aria-hidden="true" />;

  return (
    <div
      className="blog-spacer is-editing"
      style={{ height }}
      // Focusable for the same reason the divider is: an unfocusable block
      // swallows the caret and Enter stops working past it.
      tabIndex={0}
      ref={(el) => {
        if (autoFocus) el?.focus();
      }}
      role="separator"
      aria-label={`Spacer, ${height} pixels. Press enter to continue writing.`}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onEnter?.();
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          onRemove?.();
        }
      }}
    >
      <span className="blog-spacer-label">{height}px space</span>
      <input
        type="range"
        min={8}
        max={200}
        step={8}
        value={height}
        aria-label="Spacer height"
        onChange={(e) => onChange?.({ data: {}, settings: { height: Number(e.target.value) } })}
      />
    </div>
  );
}

registerBlock<object, SpacerSettings>({
  meta: {
    type: 'spacer',
    label: 'Spacer',
    description: 'Blank vertical space.',
    category: 'Layout',
    icon: 'HiOutlineArrowsUpDown',
    keywords: ['spacer', 'space', 'gap', 'padding', 'breathing room', 'blank'],
  },
  create: () => ({ data: {}, settings: { height: 48 } }),
  Block: Spacer,
});

/* ---------- Buttons ---------- */

interface ButtonItem {
  label: string;
  url: string;
  style: 'solid' | 'outline';
}
interface ButtonsData {
  heading: string;
  text: string;
  buttons: ButtonItem[];
}
interface ButtonsSettings {
  /** 'button' and 'group' are bare buttons; 'cta' wraps them in a panel with
   *  a heading, and 'newsletter' is a CTA pointed at a sign-up. */
  kind: 'button' | 'group' | 'cta' | 'newsletter';
}

function Buttons({ data, settings, editing, onChange }: BlockProps<ButtonsData, ButtonsSettings>) {
  const kind = settings.kind ?? 'button';
  const panel = kind === 'cta' || kind === 'newsletter';
  const set = (next: Partial<ButtonsData>) => onChange?.({ data: { ...data, ...next }, settings });

  const row = (
    <div className={`blog-buttons is-${kind}`}>
      {data.buttons.map((b, i) =>
        editing ? (
          <span key={i} className={`blog-button is-${b.style} is-editing`}>
            <input
              value={b.label}
              placeholder="Button text"
              aria-label={`Button ${i + 1} label`}
              onChange={(e) =>
                set({
                  buttons: data.buttons.map((x, n) =>
                    n === i ? { ...x, label: e.target.value } : x,
                  ),
                })
              }
            />
          </span>
        ) : (
          b.url && (
            <a
              key={i}
              className={`blog-button is-${b.style}`}
              href={b.url}
              target="_blank"
              rel="noreferrer"
            >
              {b.label || 'Button'}
            </a>
          )
        ),
      )}
    </div>
  );

  const editor = editing && (
    <RowList<ButtonItem>
      items={data.buttons}
      onChange={(buttons) => set({ buttons })}
      create={() => ({ label: '', url: '', style: 'outline' })}
      addLabel="Add button"
      rowClassName="blog-chart-row"
      renderRow={(b, i, setRow) => (
        <>
          <input
            value={b.label}
            placeholder="Read the docs"
            aria-label={`Button ${i + 1} text`}
            onChange={(e) => setRow({ ...b, label: e.target.value })}
          />
          <input
            value={b.url}
            placeholder="https://…"
            aria-label={`Button ${i + 1} link`}
            onChange={(e) => setRow({ ...b, url: e.target.value })}
          />
          <select
            value={b.style}
            aria-label={`Button ${i + 1} style`}
            onChange={(e) => setRow({ ...b, style: e.target.value as ButtonItem['style'] })}
          >
            <option value="solid">Solid</option>
            <option value="outline">Outline</option>
          </select>
        </>
      )}
    />
  );

  if (!panel) {
    return (
      <div className="blog-buttons-block">
        {row}
        {editor}
      </div>
    );
  }

  return (
    <aside className={`blog-cta is-${kind}`}>
      <div className="blog-cta-text">
        {editing ? (
          <input
            className="blog-cta-heading"
            value={data.heading}
            placeholder={kind === 'newsletter' ? 'Get the next post by email' : 'Ready to try it?'}
            aria-label="Heading"
            onChange={(e) => set({ heading: e.target.value })}
          />
        ) : (
          data.heading && <p className="blog-cta-heading">{data.heading}</p>
        )}
        {editing ? (
          <InlineText
            ariaLabel="Supporting text"
            placeholder="One line about why."
            value={data.text}
            onChange={(text) => set({ text })}
          />
        ) : (
          data.text && <p className="blog-cta-body">{renderRich(data.text)}</p>
        )}
      </div>
      {row}
      {editor}
    </aside>
  );
}

const BUTTON_KINDS = [
  {
    kind: 'button' as const,
    label: 'Button',
    description: 'A single link, styled as a button.',
    icon: 'HiOutlineCursorArrowRays',
    keywords: ['button', 'link', 'action', 'click'],
    seed: 1,
  },
  {
    kind: 'group' as const,
    label: 'Button group',
    description: 'Several buttons side by side.',
    icon: 'HiOutlineCursorArrowRays',
    keywords: ['buttons', 'group', 'actions', 'links', 'row'],
    seed: 2,
  },
  {
    kind: 'cta' as const,
    label: 'Call to action',
    description: 'A panel with a heading and a button.',
    icon: 'HiOutlineMegaphone',
    keywords: ['cta', 'call to action', 'panel', 'convert', 'signup', 'banner'],
    seed: 1,
  },
  {
    kind: 'newsletter' as const,
    label: 'Newsletter box',
    description: 'A sign-up prompt pointing at your list.',
    icon: 'HiOutlineEnvelopeOpen',
    keywords: ['newsletter', 'subscribe', 'email', 'signup', 'mailing list'],
    seed: 1,
  },
];

BUTTON_KINDS.forEach((b) => {
  registerBlock<ButtonsData, ButtonsSettings>({
    meta: {
      type: `buttons:${b.kind}`,
      label: b.label,
      description: b.description,
      category: b.kind === 'newsletter' ? 'Engagement' : 'Layout',
      icon: b.icon,
      keywords: b.keywords,
    },
    create: () => ({
      data: {
        heading: '',
        text: '',
        buttons: Array.from({ length: b.seed }, () => ({
          label: '',
          url: '',
          style: 'outline' as const,
        })),
      },
      settings: { kind: b.kind },
    }),
    Block: Buttons,
  });
});

/* ---------- Sections: full width, coloured, background, hero ---------- */

interface SectionData {
  heading: string;
  text: string;
  image: string;
}
interface SectionSettings {
  kind: 'full' | 'colored' | 'background' | 'hero' | 'cover';
  hue: string;
}

/**
 * The four full-bleed layouts are one block.
 *
 * Full width, coloured, background image, hero and cover differ in what sits
 * behind the text and how large the text is — not in structure. Keeping them
 * together is what stops the escape from the article column being implemented
 * five slightly different ways.
 */
function SectionBlock({
  data,
  settings,
  editing,
  onChange,
}: BlockProps<SectionData, SectionSettings>) {
  const kind = settings.kind ?? 'full';
  const set = (next: Partial<SectionData>) => onChange?.({ data: { ...data, ...next }, settings });
  const usesImage = kind === 'background' || kind === 'cover';

  const style: React.CSSProperties = {};
  if (kind === 'colored') style.background = settings.hue || '#161616';
  if (usesImage && data.image) style.backgroundImage = `url(${data.image})`;

  return (
    <section className={`blog-section is-${kind}`} style={style}>
      <div className="blog-section-inner">
        {editing ? (
          <input
            className="blog-section-heading"
            value={data.heading}
            placeholder={kind === 'hero' ? 'A big heading' : 'Heading (optional)'}
            aria-label="Section heading"
            onChange={(e) => set({ heading: e.target.value })}
          />
        ) : (
          data.heading && <p className="blog-section-heading">{data.heading}</p>
        )}

        {kind !== 'cover' &&
          (editing ? (
            <InlineText
              className="blog-section-text"
              ariaLabel="Section text"
              placeholder="What this section says."
              value={data.text}
              enterMakesNewBlock={false}
              onChange={(text) => set({ text })}
            />
          ) : (
            data.text && (
              <div className="blog-section-text">
                {data.text.split('\n').map((line, i) => (
                  <p key={i}>{renderRich(line)}</p>
                ))}
              </div>
            )
          ))}

        {editing && (
          <div className="blog-media-fields">
            {usesImage && (
              <input
                value={data.image}
                placeholder="https://… background image URL"
                aria-label="Background image URL"
                onChange={(e) => set({ image: e.target.value })}
              />
            )}
            {kind === 'colored' && (
              <Popover label="Section colour">
                <PopField label="Background">
                  <input
                    type="color"
                    value={settings.hue || '#161616'}
                    onChange={(e) =>
                      onChange?.({ data, settings: { ...settings, hue: e.target.value } })
                    }
                  />
                </PopField>
              </Popover>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

const SECTION_KINDS = [
  {
    kind: 'full' as const,
    label: 'Full-width section',
    description: 'A band that breaks out of the article column.',
    icon: 'HiOutlineRectangleGroup',
    keywords: ['full width', 'section', 'band', 'break out', 'wide'],
  },
  {
    kind: 'colored' as const,
    label: 'Coloured section',
    description: 'A full-width band in a colour you pick.',
    icon: 'HiOutlineSwatch',
    keywords: ['colour', 'color', 'section', 'background', 'band', 'highlight'],
  },
  {
    kind: 'background' as const,
    label: 'Background image section',
    description: 'Text over a photograph.',
    icon: 'HiOutlinePhoto',
    keywords: ['background', 'image', 'section', 'photo', 'overlay', 'banner'],
  },
  {
    kind: 'hero' as const,
    label: 'Hero',
    description: 'A large opening statement.',
    icon: 'HiOutlineRectangleGroup',
    keywords: ['hero', 'banner', 'intro', 'opening', 'headline', 'title'],
  },
  {
    kind: 'cover' as const,
    label: 'Cover image',
    description: 'A wide image across the top of the article.',
    icon: 'HiOutlinePhoto',
    keywords: ['cover', 'header image', 'banner', 'hero image', 'featured'],
  },
];

SECTION_KINDS.forEach((s) => {
  registerBlock<SectionData, SectionSettings>({
    meta: {
      type: `section:${s.kind}`,
      label: s.label,
      description: s.description,
      category: 'Layout',
      icon: s.icon,
      keywords: s.keywords,
    },
    create: () => ({
      data: { heading: '', text: '', image: '' },
      settings: { kind: s.kind, hue: '#161616' },
    }),
    Block: SectionBlock,
  });
});
