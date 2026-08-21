import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import type { BlockProps } from '../types';

/**
 * Two columns set against each other.
 *
 * A pros-and-cons list, a do-and-don't panel and a plain two-way comparison
 * are the same shape: two headed columns of short lines, one of them positive.
 * They differ in the headings, the glyph on each line and the colours.
 */
interface CompareData {
  leftTitle: string;
  rightTitle: string;
  left: string[];
  right: string[];
}
interface CompareSettings {
  kind: 'prosCons' | 'doDont' | 'comparison';
}

const KINDS = {
  prosCons: {
    label: 'Pros and cons',
    description: 'What is good about it, and what is not.',
    icon: 'HiOutlineHandThumbUp',
    left: 'Pros',
    right: 'Cons',
    leftMark: '+',
    rightMark: '−',
    leftHue: '#1ef801',
    rightHue: '#f87171',
    keywords: ['pros', 'cons', 'advantages', 'drawbacks', 'tradeoffs', 'good', 'bad'],
    leftPh: 'Fast to set up',
    rightPh: 'Costs more at scale',
  },
  doDont: {
    label: "Do and don't",
    description: 'The right way beside the wrong way.',
    icon: 'HiOutlineCheckCircle',
    left: 'Do',
    right: "Don't",
    leftMark: '✓',
    rightMark: '✕',
    leftHue: '#1ef801',
    rightHue: '#f87171',
    keywords: ['do', "don't", 'dont', 'good practice', 'avoid', 'right', 'wrong'],
    leftPh: 'Use environment variables',
    rightPh: 'Hardcode secrets',
  },
  comparison: {
    label: 'Comparison',
    description: 'Two options side by side.',
    icon: 'HiOutlineArrowsRightLeft',
    left: 'Option A',
    right: 'Option B',
    leftMark: '•',
    rightMark: '•',
    leftHue: '#60a5fa',
    rightHue: '#a78bfa',
    keywords: ['comparison', 'versus', 'vs', 'compare', 'side by side', 'options', 'two column'],
    leftPh: 'What this one does',
    rightPh: 'What that one does',
  },
} as const;

function Compare({ data, settings, editing, onChange }: BlockProps<CompareData, CompareSettings>) {
  const v = KINDS[settings.kind] ?? KINDS.comparison;
  const set = (next: Partial<CompareData>) => onChange?.({ data: { ...data, ...next }, settings });

  const side = (which: 'left' | 'right') => {
    const items = data[which];
    const title = which === 'left' ? data.leftTitle : data.rightTitle;
    const defaultTitle = which === 'left' ? v.left : v.right;
    const mark = which === 'left' ? v.leftMark : v.rightMark;
    const hue = which === 'left' ? v.leftHue : v.rightHue;

    return (
      <div
        className={`blog-compare-col is-${which}`}
        style={{ '--compare-hue': hue } as React.CSSProperties}
      >
        <p className="blog-compare-head">
          <span className="blog-compare-mark" aria-hidden="true">
            {mark}
          </span>
          {editing ? (
            <input
              value={title}
              placeholder={defaultTitle}
              aria-label={`${defaultTitle} heading`}
              onChange={(e) =>
                set(
                  which === 'left' ? { leftTitle: e.target.value } : { rightTitle: e.target.value },
                )
              }
            />
          ) : (
            title || defaultTitle
          )}
        </p>

        {editing ? (
          <RowList<string>
            items={items}
            onChange={(next) => set({ [which]: next } as Partial<CompareData>)}
            create={() => ''}
            addLabel="Add line"
            rowClassName="blog-chart-row"
            renderRow={(text, i, setRow) => (
              <input
                value={text}
                placeholder={which === 'left' ? v.leftPh : v.rightPh}
                aria-label={`${defaultTitle} item ${i + 1}`}
                onChange={(e) => setRow(e.target.value)}
              />
            )}
          />
        ) : (
          <ul className="blog-compare-list">
            {items.map((text, i) => (
              <li key={i}>
                <span className="blog-compare-mark" aria-hidden="true">
                  {mark}
                </span>
                <span>{renderRich(text)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <div className={`blog-compare is-${settings.kind}`}>
      {side('left')}
      {side('right')}
    </div>
  );
}

(Object.keys(KINDS) as (keyof typeof KINDS)[]).forEach((kind) => {
  const v = KINDS[kind];
  registerBlock<CompareData, CompareSettings>({
    meta: {
      type: kind,
      label: v.label,
      description: v.description,
      category: 'Data',
      icon: v.icon,
      keywords: [...v.keywords],
    },
    create: () => ({
      data: { leftTitle: '', rightTitle: '', left: [''], right: [''] },
      settings: { kind },
    }),
    Block: Compare,
  });
});
