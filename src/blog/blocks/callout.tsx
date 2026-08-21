import { TextField, TextAreaField, SelectField } from '../../components/admin/Field';
import { resolveIcon } from '../../data/iconRegistry';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import type { BlockEditorProps, BlockViewProps } from '../types';

/**
 * One callout component, nine variants.
 *
 * The spec lists idea, tip, note, warning, success, example, takeaway, error
 * and solution as separate features. They differ only in icon, default label
 * and colour, so they are one block with a variant setting rather than nine
 * near-identical components — adding a tenth is a row in this table.
 */
export const CALLOUT_VARIANTS = {
  idea: { label: 'Idea', icon: 'HiOutlineLightBulb', hue: '#a78bfa' },
  tip: { label: 'Tip', icon: 'HiOutlineSparkles', hue: '#1ef801' },
  note: { label: 'Note', icon: 'HiOutlineInformationCircle', hue: '#60a5fa' },
  warning: { label: 'Warning', icon: 'HiOutlineExclamationTriangle', hue: '#fbbf24' },
  success: { label: 'Success', icon: 'HiOutlineCheckCircle', hue: '#34d399' },
  example: { label: 'Example', icon: 'HiOutlineBeaker', hue: '#22d3ee' },
  takeaway: { label: 'Key takeaway', icon: 'HiOutlineKey', hue: '#f472b6' },
  error: { label: 'Error', icon: 'HiOutlineXCircle', hue: '#f87171' },
  solution: { label: 'Solution', icon: 'HiOutlineWrenchScrewdriver', hue: '#4ade80' },
} as const;

export type CalloutVariant = keyof typeof CALLOUT_VARIANTS;

const VARIANT_KEYS = Object.keys(CALLOUT_VARIANTS) as CalloutVariant[];

interface CalloutData {
  /** Blank falls back to the variant's own label, so a callout is useful
   *  immediately without the author naming it. */
  title: string;
  text: string;
}
interface CalloutSettings {
  variant: CalloutVariant;
}

function CalloutView({ data, settings }: BlockViewProps<CalloutData, CalloutSettings>) {
  const v = CALLOUT_VARIANTS[settings.variant] ?? CALLOUT_VARIANTS.note;
  const Icon = resolveIcon(v.icon);
  return (
    <aside
      className="blog-callout"
      /* The hue drives border, icon and a tinted ground from one value, so a
         new variant needs one colour rather than three rules. */
      style={{ '--callout-hue': v.hue } as React.CSSProperties}
    >
      <p className="blog-callout-head">
        <Icon aria-hidden="true" />
        {data.title || v.label}
      </p>
      <div className="blog-callout-body">{renderRich(data.text)}</div>
    </aside>
  );
}

function CalloutEditor({
  data,
  settings,
  onChange,
}: BlockEditorProps<CalloutData, CalloutSettings>) {
  return (
    <div className="admin-form">
      <SelectField
        label="Variant"
        value={settings.variant}
        onChange={(v) => onChange({ data, settings: { variant: v as CalloutVariant } })}
        options={VARIANT_KEYS}
      />
      <TextField
        label="Title (blank uses the variant name)"
        placeholder={CALLOUT_VARIANTS[settings.variant]?.label}
        value={data.title}
        onChange={(title) => onChange({ data: { ...data, title }, settings })}
      />
      <TextAreaField
        label="Text"
        value={data.text}
        onChange={(text) => onChange({ data: { ...data, text }, settings })}
      />
    </div>
  );
}

/* Each variant is registered as its own picker entry so "/warning" inserts a
   warning directly, rather than inserting a generic callout the author then has
   to configure. They all share one component and one settings shape. */
VARIANT_KEYS.forEach((variant) => {
  const v = CALLOUT_VARIANTS[variant];
  registerBlock<CalloutData, CalloutSettings>({
    meta: {
      type: `callout:${variant}`,
      label: v.label,
      // "an idea" / "an error" — the article has to follow the word, not be
      // hardcoded, since variants are added by editing the table above.
      description: `${/^[aeiou]/i.test(v.label) ? 'An' : 'A'} ${v.label.toLowerCase()} callout.`,
      category: 'Callouts',
      icon: v.icon,
      keywords: ['callout', 'admonition', 'aside', variant],
    },
    create: () => ({ data: { title: '', text: '' }, settings: { variant } }),
    View: CalloutView,
    Editor: CalloutEditor,
  });
});
