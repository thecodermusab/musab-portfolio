import { TextField, TextAreaField, SelectField } from '../../components/admin/Field';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import type { BlockEditorProps, BlockViewProps } from '../types';

const INLINE_HINT = '**bold** · ~~mark~~ · {{#f00:colour}} · [text](url) · `code`';

/* ---------- Paragraph ---------- */

interface ParagraphData {
  text: string;
}

function ParagraphView({ data }: BlockViewProps<ParagraphData>) {
  return <p className="blog-paragraph">{renderRich(data.text)}</p>;
}

function ParagraphEditor({ data, settings, onChange }: BlockEditorProps<ParagraphData, object>) {
  return (
    <TextAreaField
      label="Text"
      hint={INLINE_HINT}
      value={data.text}
      onChange={(text) => onChange({ data: { text }, settings })}
    />
  );
}

registerBlock<ParagraphData, object>({
  meta: {
    type: 'paragraph',
    label: 'Paragraph',
    description: 'Plain body text.',
    category: 'Basic',
    icon: 'HiOutlineBars3BottomLeft',
    keywords: ['text', 'body', 'p'],
  },
  create: () => ({ data: { text: '' }, settings: {} }),
  View: ParagraphView,
  Editor: ParagraphEditor,
});

/* ---------- Heading ---------- */

interface HeadingData {
  text: string;
}
interface HeadingSettings {
  level: '2' | '3' | '4';
}

function HeadingView({ data, settings }: BlockViewProps<HeadingData, HeadingSettings>) {
  // A heading's level is chosen by the author, so it is clamped to h2–h4: the
  // page's h1 is the article title, and allowing h1 here would give a post two.
  const Tag = `h${settings.level}` as 'h2' | 'h3' | 'h4';
  return (
    <Tag className="blog-heading" id={slugifyHeading(data.text)}>
      {renderRich(data.text)}
    </Tag>
  );
}

/** Heading ids double as the table of contents' scroll targets. */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function HeadingEditor({
  data,
  settings,
  onChange,
}: BlockEditorProps<HeadingData, HeadingSettings>) {
  return (
    <div className="admin-form">
      <TextField
        label="Heading"
        value={data.text}
        onChange={(text) => onChange({ data: { text }, settings })}
      />
      <SelectField
        label="Level"
        value={settings.level}
        onChange={(v) => onChange({ data, settings: { level: v as HeadingSettings['level'] } })}
        options={['2', '3', '4']}
      />
    </div>
  );
}

registerBlock<HeadingData, HeadingSettings>({
  meta: {
    type: 'heading',
    label: 'Heading',
    description: 'Section title. Appears in the table of contents.',
    category: 'Basic',
    icon: 'HiOutlineHashtag',
    keywords: ['title', 'h2', 'h3', 'section'],
  },
  create: () => ({ data: { text: '' }, settings: { level: '2' } }),
  View: HeadingView,
  Editor: HeadingEditor,
});

/* ---------- Quote ---------- */

interface QuoteData {
  text: string;
  attribution: string;
}

function QuoteView({ data }: BlockViewProps<QuoteData>) {
  return (
    <blockquote className="blog-quote">
      <p>{renderRich(data.text)}</p>
      {data.attribution && <cite className="blog-quote-cite">{data.attribution}</cite>}
    </blockquote>
  );
}

function QuoteEditor({ data, settings, onChange }: BlockEditorProps<QuoteData, object>) {
  return (
    <div className="admin-form">
      <TextAreaField
        label="Quote"
        hint={INLINE_HINT}
        value={data.text}
        onChange={(text) => onChange({ data: { ...data, text }, settings })}
      />
      <TextField
        label="Attribution (optional)"
        value={data.attribution}
        onChange={(attribution) => onChange({ data: { ...data, attribution }, settings })}
      />
    </div>
  );
}

registerBlock<QuoteData, object>({
  meta: {
    type: 'quote',
    label: 'Quote',
    description: 'A pulled quote with optional attribution.',
    category: 'Text',
    icon: 'HiOutlineChatBubbleLeftRight',
    keywords: ['blockquote', 'citation'],
  },
  create: () => ({ data: { text: '', attribution: '' }, settings: {} }),
  View: QuoteView,
  Editor: QuoteEditor,
});

/* ---------- Divider ---------- */

function DividerView() {
  return <hr className="blog-divider" />;
}

function DividerEditor() {
  return <p className="admin-field-hint">No settings — a divider is just a rule.</p>;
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
  View: DividerView,
  Editor: DividerEditor,
});
