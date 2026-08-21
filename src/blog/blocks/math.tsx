import { Suspense, lazy } from 'react';
import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import type { BlockProps } from '../types';

const Katex = lazy(() => import('../lazy/Katex'));

interface FormulaData {
  tex: string;
  caption: string;
}
interface FormulaSettings {
  display: boolean;
}

/**
 * One block for both Formula and LaTeX.
 *
 * They are the same feature under two names an author might reach for — a
 * rendered equation written in TeX. Registering both as entries into this one
 * component means "/formula" and "/latex" each land somewhere sensible without
 * two implementations drifting apart.
 */
function Formula({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<FormulaData, FormulaSettings>) {
  const set = (next: Partial<FormulaData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <figure className={`blog-formula${settings.display === false ? ' is-inline' : ''}`}>
      <Suspense fallback={<span className="blog-chart-empty">Loading maths…</span>}>
        <Katex tex={data.tex} display={settings.display !== false} />
      </Suspense>

      {editing && (
        <InlineText
          className="blog-code-pre blog-formula-source"
          ariaLabel="TeX source"
          placeholder={String.raw`\frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`}
          value={data.tex}
          autoFocus={autoFocus}
          enterMakesNewBlock={false}
          formatting={false}
          onChange={(tex) => set({ tex })}
          onEnter={onEnter}
          onBackspaceEmpty={onRemove}
        />
      )}

      {(editing || data.caption) && (
        <figcaption>
          {editing ? (
            <InlineText
              ariaLabel="Formula caption"
              placeholder="Caption (optional)"
              value={data.caption}
              onChange={(caption) => set({ caption })}
            />
          ) : (
            renderRich(data.caption)
          )}
        </figcaption>
      )}
    </figure>
  );
}

registerBlock<FormulaData, FormulaSettings>({
  meta: {
    type: 'formula',
    label: 'Formula',
    description: 'A rendered equation, written in TeX.',
    category: 'Text',
    icon: 'HiOutlineVariable',
    keywords: ['formula', 'equation', 'math', 'maths', 'latex', 'tex', 'katex', 'expression'],
  },
  create: () => ({ data: { tex: 'E = mc^2', caption: '' }, settings: { display: true } }),
  Block: Formula,
});

registerBlock<FormulaData, FormulaSettings>({
  meta: {
    type: 'latex',
    label: 'LaTeX',
    description: 'The same as Formula — TeX, rendered.',
    category: 'Text',
    icon: 'HiOutlineVariable',
    keywords: ['latex', 'tex', 'math', 'maths', 'formula', 'equation', 'katex'],
  },
  create: () => ({
    data: { tex: String.raw`\frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`, caption: '' },
    settings: { display: true },
  }),
  Block: Formula,
});
