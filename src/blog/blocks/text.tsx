import { useEffect, useRef } from 'react';
import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import type { BlockProps } from '../types';

/** Heading ids double as the table of contents' scroll targets. */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/* ---------- Paragraph ---------- */

interface TextData {
  text: string;
}

function Paragraph({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  onSlash,
  autoFocus,
}: BlockProps<TextData, object>) {
  if (!editing) return <p className="blog-paragraph">{renderRich(data.text)}</p>;
  return (
    <InlineText
      className="blog-paragraph"
      ariaLabel="Paragraph"
      placeholder="Write, or press / for blocks…"
      value={data.text}
      autoFocus={autoFocus}
      onChange={(text) => onChange?.({ data: { text }, settings })}
      onEnter={onEnter}
      onBackspaceEmpty={onRemove}
      onSlash={onSlash}
    />
  );
}

registerBlock<TextData, object>({
  meta: {
    type: 'paragraph',
    label: 'Paragraph',
    description: 'Plain body text.',
    category: 'Basic',
    icon: 'HiOutlineBars3BottomLeft',
    keywords: ['text', 'body', 'p'],
  },
  create: () => ({ data: { text: '' }, settings: {} }),
  Block: Paragraph,
});

/* ---------- Heading ---------- */

interface HeadingSettings {
  level: '2' | '3' | '4';
}

function Heading({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<TextData, HeadingSettings>) {
  // Clamped to h2–h4: the page's h1 is the article title, and allowing h1 here
  // would give a post two.
  const Tag = `h${settings.level}` as 'h2' | 'h3' | 'h4';

  if (!editing) {
    return (
      <Tag className="blog-heading" id={slugifyHeading(data.text)}>
        {renderRich(data.text)}
      </Tag>
    );
  }

  return (
    <div className="blog-heading-edit">
      {/* Level lives in a small control on the block, not a form field in a
          separate card. */}
      <select
        className="blog-level-select"
        value={settings.level}
        aria-label="Heading level"
        onChange={(e) =>
          onChange?.({ data, settings: { level: e.target.value as HeadingSettings['level'] } })
        }
      >
        <option value="2">H2</option>
        <option value="3">H3</option>
        <option value="4">H4</option>
      </select>
      <InlineText
        className={`blog-heading blog-heading-h${settings.level}`}
        ariaLabel="Heading text"
        placeholder="Heading…"
        value={data.text}
        autoFocus={autoFocus}
        onChange={(text) => onChange?.({ data: { text }, settings })}
        onEnter={onEnter}
        onBackspaceEmpty={onRemove}
      />
    </div>
  );
}

registerBlock<TextData, HeadingSettings>({
  meta: {
    type: 'heading',
    label: 'Heading',
    description: 'Section title. Appears in the table of contents.',
    category: 'Basic',
    icon: 'HiOutlineHashtag',
    keywords: ['title', 'h2', 'h3', 'section'],
  },
  create: () => ({ data: { text: '' }, settings: { level: '2' } }),
  Block: Heading,
});

/* ---------- Quote ---------- */

function Quote({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<TextData, object>) {
  if (!editing) {
    return (
      <blockquote className="blog-quote">
        <p>{renderRich(data.text)}</p>
      </blockquote>
    );
  }
  return (
    <blockquote className="blog-quote">
      <InlineText
        ariaLabel="Quote"
        placeholder="Quote…"
        value={data.text}
        autoFocus={autoFocus}
        onChange={(text) => onChange?.({ data: { text }, settings })}
        onEnter={onEnter}
        onBackspaceEmpty={onRemove}
      />
    </blockquote>
  );
}

registerBlock<TextData, object>({
  meta: {
    type: 'quote',
    label: 'Quote',
    description: 'A pulled quote.',
    category: 'Basic',
    icon: 'HiOutlineChatBubbleLeftRight',
    keywords: ['blockquote', 'citation'],
  },
  create: () => ({ data: { text: '' }, settings: {} }),
  Block: Quote,
});

/* ---------- Divider ---------- */

function Divider({ editing, onEnter, onRemove, autoFocus }: BlockProps<object, object>) {
  const ref = useRef<HTMLDivElement>(null);

  // `autoFocus` is a form-element attribute, so the browser ignores it on a
  // div. Insert a divider and focus went nowhere: the block was keyboard-ready
  // but nothing was listening, which read as Enter doing nothing at all.
  useEffect(() => {
    if (editing && autoFocus) ref.current?.focus();
  }, [editing, autoFocus]);

  if (!editing) return <hr className="blog-divider" />;
  return (
    <div
      className="blog-divider-edit"
      ref={ref}
      // Focusable so the caret has somewhere to land after insertion.
      tabIndex={0}
      role="separator"
      aria-label="Divider. Press enter to continue writing, backspace to remove."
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
      <hr className="blog-divider" />
      <span className="blog-divider-hint">Press enter to continue writing</span>
    </div>
  );
}

registerBlock<object, object>({
  meta: {
    type: 'divider',
    label: 'Divider',
    description: 'A horizontal rule between sections.',
    category: 'Basic',
    icon: 'HiOutlineMinus',
    keywords: ['hr', 'rule', 'separator', 'line'],
  },
  create: () => ({ data: {}, settings: {} }),
  Block: Divider,
});
