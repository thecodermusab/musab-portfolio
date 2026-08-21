import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { BlockShell } from '../primitives/BlockShell';
import type { BlockProps } from '../types';

/* ---------- Citation ---------- */

interface CitationData {
  quote: string;
  author: string;
  work: string;
  year: string;
  url: string;
}

function Citation({ data, settings, editing, onChange }: BlockProps<CitationData, object>) {
  const set = (next: Partial<CitationData>) => onChange?.({ data: { ...data, ...next }, settings });
  const credit = [data.author, data.work, data.year].filter(Boolean).join(', ');

  return (
    <figure className="blog-citation">
      <blockquote cite={data.url || undefined}>
        {editing ? (
          <InlineText
            ariaLabel="Quoted passage"
            placeholder="The passage being cited."
            value={data.quote}
            onChange={(quote) => set({ quote })}
          />
        ) : (
          <p>{renderRich(data.quote)}</p>
        )}
      </blockquote>

      <figcaption>
        {editing ? (
          <div className="blog-media-fields">
            <input
              value={data.author}
              placeholder="Author"
              aria-label="Author"
              onChange={(e) => set({ author: e.target.value })}
            />
            <input
              value={data.work}
              placeholder="Title of the work"
              aria-label="Work"
              onChange={(e) => set({ work: e.target.value })}
            />
            <input
              value={data.year}
              placeholder="2026"
              aria-label="Year"
              onChange={(e) => set({ year: e.target.value })}
            />
            <input
              value={data.url}
              placeholder="https://… (optional)"
              aria-label="Source URL"
              onChange={(e) => set({ url: e.target.value })}
            />
          </div>
        ) : (
          <>
            —{' '}
            {data.url ? (
              <a href={data.url} target="_blank" rel="noreferrer">
                {credit}
              </a>
            ) : (
              credit
            )}
          </>
        )}
      </figcaption>
    </figure>
  );
}

registerBlock<CitationData, object>({
  meta: {
    type: 'citation',
    label: 'Citation',
    description: 'A quoted passage with its source.',
    category: 'Research',
    icon: 'HiOutlineChatBubbleLeftRight',
    keywords: ['citation', 'cite', 'quote', 'source', 'reference', 'attribution'],
  },
  create: () => ({ data: { quote: '', author: '', work: '', year: '', url: '' }, settings: {} }),
  Block: Citation,
});

/* ---------- Bibliography and sources ---------- */

interface Reference {
  author: string;
  title: string;
  year: string;
  url: string;
}
interface BibData {
  title: string;
  refs: Reference[];
}
interface BibSettings {
  kind: 'bibliography' | 'sources';
}

function Bibliography({ data, settings, editing, onChange }: BlockProps<BibData, BibSettings>) {
  const set = (next: Partial<BibData>) => onChange?.({ data: { ...data, ...next }, settings });
  const isSources = settings.kind === 'sources';

  return (
    <BlockShell
      icon="HiOutlineBookOpen"
      title={data.title}
      defaultTitle={isSources ? 'Sources' : 'Bibliography'}
      className="blog-bib"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <RowList<Reference>
          items={data.refs}
          onChange={(refs) => set({ refs })}
          create={() => ({ author: '', title: '', year: '', url: '' })}
          addLabel="Add reference"
          rowClassName="blog-chart-row"
          renderRow={(r, i, setRow) => (
            <>
              <input
                value={r.author}
                placeholder="Author"
                aria-label={`Reference ${i + 1} author`}
                onChange={(e) => setRow({ ...r, author: e.target.value })}
              />
              <input
                value={r.title}
                placeholder="Title"
                aria-label={`Reference ${i + 1} title`}
                onChange={(e) => setRow({ ...r, title: e.target.value })}
              />
              <input
                value={r.year}
                placeholder="2026"
                aria-label={`Reference ${i + 1} year`}
                onChange={(e) => setRow({ ...r, year: e.target.value })}
              />
              <input
                value={r.url}
                placeholder="https://…"
                aria-label={`Reference ${i + 1} URL`}
                onChange={(e) => setRow({ ...r, url: e.target.value })}
              />
            </>
          )}
        />
      ) : (
        <ol className="blog-bib-list">
          {data.refs.map((r, i) => (
            <li key={i}>
              {r.author && <span className="blog-bib-author">{r.author}</span>}
              {r.title &&
                (r.url ? (
                  <a href={r.url} target="_blank" rel="noreferrer" className="blog-bib-title">
                    {r.title}
                  </a>
                ) : (
                  <span className="blog-bib-title">{r.title}</span>
                ))}
              {r.year && <span className="blog-bib-year">{r.year}</span>}
            </li>
          ))}
        </ol>
      )}
    </BlockShell>
  );
}

(['bibliography', 'sources'] as const).forEach((kind) => {
  registerBlock<BibData, BibSettings>({
    meta: {
      type: kind,
      label: kind === 'sources' ? 'Sources' : 'Bibliography',
      description:
        kind === 'sources'
          ? 'Where the facts in this article came from.'
          : 'Everything referenced.',
      category: 'Research',
      icon: 'HiOutlineBookOpen',
      keywords:
        kind === 'sources'
          ? ['sources', 'source', 'references', 'credits', 'further reading']
          : ['bibliography', 'references', 'works cited', 'reading list'],
    },
    create: () => ({
      data: { title: '', refs: [{ author: '', title: '', year: '', url: '' }] },
      settings: { kind },
    }),
    Block: Bibliography,
  });
});

/* ---------- Glossary ---------- */

interface Term {
  term: string;
  definition: string;
}
interface GlossaryData {
  title: string;
  terms: Term[];
}

function Glossary({ data, settings, editing, onChange }: BlockProps<GlossaryData, object>) {
  const set = (next: Partial<GlossaryData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineBookOpen"
      title={data.title}
      defaultTitle="Glossary"
      className="blog-glossary"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <RowList<Term>
          items={data.terms}
          onChange={(terms) => set({ terms })}
          create={() => ({ term: '', definition: '' })}
          addLabel="Add term"
          rowClassName="blog-chart-row"
          renderRow={(t, i, setRow) => (
            <>
              <input
                className="blog-glossary-term-input"
                value={t.term}
                placeholder="API"
                aria-label={`Term ${i + 1}`}
                onChange={(e) => setRow({ ...t, term: e.target.value })}
              />
              <InlineText
                ariaLabel={`Definition ${i + 1}`}
                placeholder="Application Programming Interface"
                value={t.definition}
                onChange={(definition) => setRow({ ...t, definition })}
              />
            </>
          )}
        />
      ) : (
        <dl className="blog-glossary-list">
          {data.terms.map((t, i) => (
            <div key={i}>
              {/* An id per term, so a tooltip or a link elsewhere in the
                  article can point straight at its definition. */}
              <dt id={`glossary-${t.term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>{t.term}</dt>
              <dd>{renderRich(t.definition)}</dd>
            </div>
          ))}
        </dl>
      )}
    </BlockShell>
  );
}

registerBlock<GlossaryData, object>({
  meta: {
    type: 'glossary',
    label: 'Glossary',
    description: 'Terms used in the article, and what they mean.',
    category: 'Research',
    icon: 'HiOutlineBookOpen',
    keywords: ['glossary', 'terms', 'definitions', 'vocabulary', 'jargon', 'dictionary'],
  },
  create: () => ({ data: { title: '', terms: [{ term: '', definition: '' }] }, settings: {} }),
  Block: Glossary,
});
