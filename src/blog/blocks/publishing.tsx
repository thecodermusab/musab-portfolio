import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { BlockShell } from '../primitives/BlockShell';
import type { BlockProps } from '../types';

/* ---------- Published / updated dates ---------- */

interface DatesData {
  published: string;
  updated: string;
  readingTime: string;
}

function Dates({ data, settings, editing, onChange }: BlockProps<DatesData, object>) {
  const set = (next: Partial<DatesData>) => onChange?.({ data: { ...data, ...next }, settings });

  if (editing) {
    return (
      <div className="blog-dates is-editing">
        <label>
          Published
          <input
            type="date"
            value={data.published}
            aria-label="Published date"
            onChange={(e) => set({ published: e.target.value })}
          />
        </label>
        <label>
          Updated
          <input
            type="date"
            value={data.updated}
            aria-label="Updated date"
            onChange={(e) => set({ updated: e.target.value })}
          />
        </label>
        <label>
          Reading time
          <input
            value={data.readingTime}
            placeholder="6 min"
            aria-label="Reading time"
            onChange={(e) => set({ readingTime: e.target.value })}
          />
        </label>
      </div>
    );
  }

  /** A yyyy-mm-dd string formatted for reading. Built from the parts rather
   *  than `new Date(s)`, which reads a bare date as UTC and can show the day
   *  before for anyone west of Greenwich. */
  const human = (iso: string) => {
    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return iso;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const parts = [
    data.published && `Published ${human(data.published)}`,
    data.updated && `updated ${human(data.updated)}`,
    data.readingTime && `${data.readingTime} read`,
  ].filter(Boolean);

  if (parts.length === 0) return null;
  return <p className="blog-dates">{parts.join(' · ')}</p>;
}

registerBlock<DatesData, object>({
  meta: {
    type: 'dates',
    label: 'Published date',
    description: 'When this went up, when it last changed, how long it takes to read.',
    category: 'Publishing',
    icon: 'HiOutlineCalendarDays',
    keywords: ['date', 'published', 'updated', 'reading time', 'byline', 'meta'],
  },
  create: () => ({ data: { published: '', updated: '', readingTime: '' }, settings: {} }),
  Block: Dates,
});

/* ---------- Series navigation ---------- */

interface Part {
  title: string;
  url: string;
  current: boolean;
}
interface SeriesData {
  title: string;
  parts: Part[];
}

function Series({ data, settings, editing, onChange }: BlockProps<SeriesData, object>) {
  const set = (next: Partial<SeriesData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineRectangleStack"
      title={data.title}
      defaultTitle="Part of a series"
      className="blog-series"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <RowList<Part>
          items={data.parts}
          onChange={(parts) => set({ parts })}
          create={() => ({ title: '', url: '', current: false })}
          addLabel="Add part"
          rowClassName="blog-chart-row"
          renderRow={(p, i, setRow) => (
            <>
              <input
                type="radio"
                checked={p.current}
                aria-label={`Part ${i + 1} is this article`}
                onChange={() =>
                  set({ parts: data.parts.map((x, n) => ({ ...x, current: n === i })) })
                }
              />
              <input
                value={p.title}
                placeholder={`Part ${i + 1} title`}
                aria-label={`Part ${i + 1} title`}
                onChange={(e) => setRow({ ...p, title: e.target.value })}
              />
              <input
                value={p.url}
                placeholder="/blogs/slug"
                aria-label={`Part ${i + 1} link`}
                onChange={(e) => setRow({ ...p, url: e.target.value })}
              />
            </>
          )}
        />
      ) : (
        <ol className="blog-series-list">
          {data.parts.map((p, i) => (
            <li key={i} className={p.current ? 'is-current' : undefined}>
              <span className="blog-series-number">{i + 1}</span>
              {/* The current part is not a link to itself. */}
              {p.current || !p.url ? <span>{p.title}</span> : <a href={p.url}>{p.title}</a>}
            </li>
          ))}
        </ol>
      )}
    </BlockShell>
  );
}

registerBlock<SeriesData, object>({
  meta: {
    type: 'series',
    label: 'Series navigation',
    description: 'Every part of a series, with this one marked.',
    category: 'Publishing',
    icon: 'HiOutlineRectangleStack',
    keywords: ['series', 'parts', 'multi-part', 'navigation', 'chapters', 'course'],
  },
  create: () => ({
    data: { title: '', parts: [{ title: '', url: '', current: true }] },
    settings: {},
  }),
  Block: Series,
});

/* ---------- Previous / next ---------- */

interface PrevNextData {
  prevTitle: string;
  prevUrl: string;
  nextTitle: string;
  nextUrl: string;
}

function PrevNext({ data, settings, editing, onChange }: BlockProps<PrevNextData, object>) {
  const set = (next: Partial<PrevNextData>) => onChange?.({ data: { ...data, ...next }, settings });

  if (editing) {
    return (
      <div className="blog-prevnext is-editing">
        <div className="blog-media-fields">
          <input
            value={data.prevTitle}
            placeholder="Previous article title"
            aria-label="Previous title"
            onChange={(e) => set({ prevTitle: e.target.value })}
          />
          <input
            value={data.prevUrl}
            placeholder="/blogs/previous-slug"
            aria-label="Previous link"
            onChange={(e) => set({ prevUrl: e.target.value })}
          />
          <input
            value={data.nextTitle}
            placeholder="Next article title"
            aria-label="Next title"
            onChange={(e) => set({ nextTitle: e.target.value })}
          />
          <input
            value={data.nextUrl}
            placeholder="/blogs/next-slug"
            aria-label="Next link"
            onChange={(e) => set({ nextUrl: e.target.value })}
          />
        </div>
      </div>
    );
  }

  return (
    <nav className="blog-prevnext" aria-label="More articles">
      {data.prevUrl && (
        <a href={data.prevUrl} className="blog-prevnext-link is-prev">
          <span className="blog-prevnext-label">← Previous</span>
          <span className="blog-prevnext-title">{data.prevTitle}</span>
        </a>
      )}
      {data.nextUrl && (
        <a href={data.nextUrl} className="blog-prevnext-link is-next">
          <span className="blog-prevnext-label">Next →</span>
          <span className="blog-prevnext-title">{data.nextTitle}</span>
        </a>
      )}
    </nav>
  );
}

registerBlock<PrevNextData, object>({
  meta: {
    type: 'prevNext',
    label: 'Previous / next article',
    description: 'Links to the articles either side of this one.',
    category: 'Publishing',
    icon: 'HiOutlineArrowsRightLeft',
    keywords: ['previous', 'next', 'navigation', 'more', 'continue', 'pagination'],
  },
  create: () => ({
    data: { prevTitle: '', prevUrl: '', nextTitle: '', nextUrl: '' },
    settings: {},
  }),
  Block: PrevNext,
});

/* ---------- SEO preview ---------- */

interface SeoData {
  title: string;
  url: string;
  description: string;
}

/**
 * A rough preview of how the post looks in search results.
 *
 * An authoring tool, not article content — it renders nothing at all in the
 * published post. Keeping it as a block rather than a settings field means the
 * author sees it while writing the words it is previewing.
 */
function SeoPreview({ data, settings, editing, onChange }: BlockProps<SeoData, object>) {
  if (!editing) return null;
  const set = (next: Partial<SeoData>) => onChange?.({ data: { ...data, ...next }, settings });

  // Google truncates around these lengths. Approximate, but enough to warn.
  const titleLong = data.title.length > 60;
  const descLong = data.description.length > 160;

  return (
    <div className="blog-seo">
      <p className="blog-seo-tag">Search preview — not shown in the published article</p>

      <div className="blog-seo-card">
        <span className="blog-seo-url">{data.url || 'example.com › blogs › slug'}</span>
        <span className="blog-seo-title">{data.title || 'Your title here'}</span>
        <span className="blog-seo-desc">{data.description || 'Your description here.'}</span>
      </div>

      <div className="blog-media-fields">
        <input
          value={data.title}
          placeholder="Title as it appears in search"
          aria-label="SEO title"
          onChange={(e) => set({ title: e.target.value })}
        />
        <input
          value={data.url}
          placeholder="example.com › blogs › slug"
          aria-label="SEO URL"
          onChange={(e) => set({ url: e.target.value })}
        />
        <input
          value={data.description}
          placeholder="Description as it appears in search"
          aria-label="SEO description"
          onChange={(e) => set({ description: e.target.value })}
        />
      </div>

      <p className="blog-seo-counts">
        <span className={titleLong ? 'is-over' : undefined}>Title {data.title.length}/60</span>
        <span className={descLong ? 'is-over' : undefined}>
          Description {data.description.length}/160
        </span>
      </p>
    </div>
  );
}

registerBlock<SeoData, object>({
  meta: {
    type: 'seoPreview',
    label: 'SEO preview',
    description: 'How this looks in search results. Editor only.',
    category: 'Publishing',
    icon: 'HiOutlineMagnifyingGlass',
    keywords: ['seo', 'search', 'google', 'preview', 'meta description', 'title tag'],
  },
  create: () => ({ data: { title: '', url: '', description: '' }, settings: {} }),
  Block: SeoPreview,
});

/* ---------- AI summary ---------- */

interface SummaryData {
  title: string;
  text: string;
  points: string[];
}

/**
 * A summary at the top of the article.
 *
 * Deliberately just a block the author writes into. The spec asks for an
 * AI-generated summary "as an optional integration" with no provider baked in,
 * so the block stores text and key points and knows nothing about where they
 * came from — a generate button can be added later without changing the shape
 * of anything already saved.
 */
function AiSummary({ data, settings, editing, onChange }: BlockProps<SummaryData, object>) {
  const set = (next: Partial<SummaryData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineSparkles"
      title={data.title}
      defaultTitle="In short"
      hue="#a78bfa"
      className="blog-summary"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <InlineText
          ariaLabel="Summary"
          placeholder="A paragraph summing the article up."
          value={data.text}
          onChange={(text) => set({ text })}
        />
      ) : (
        data.text && <p>{renderRich(data.text)}</p>
      )}

      {editing ? (
        <RowList<string>
          items={data.points}
          onChange={(points) => set({ points })}
          create={() => ''}
          addLabel="Add key point"
          rowClassName="blog-chart-row"
          renderRow={(p, i, setRow) => (
            <input
              value={p}
              placeholder={`Key point ${i + 1}`}
              aria-label={`Key point ${i + 1}`}
              onChange={(e) => setRow(e.target.value)}
            />
          )}
        />
      ) : (
        data.points.length > 0 && (
          <ul className="blog-summary-points">
            {data.points.map((p, i) => (
              <li key={i}>{renderRich(p)}</li>
            ))}
          </ul>
        )
      )}
    </BlockShell>
  );
}

registerBlock<SummaryData, object>({
  meta: {
    type: 'summary',
    label: 'Summary',
    description: 'The article in short, with its key points.',
    category: 'Publishing',
    icon: 'HiOutlineSparkles',
    keywords: ['summary', 'tldr', 'tl;dr', 'in short', 'key points', 'abstract', 'ai'],
  },
  create: () => ({ data: { title: '', text: '', points: [''] }, settings: {} }),
  Block: AiSummary,
});
