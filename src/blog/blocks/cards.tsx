import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { resolveIcon } from '../../data/iconRegistry';
import type { BlockProps } from '../types';

/**
 * Every card in the article is this one component.
 *
 * A product, a person, a book, a film, a tool, a pricing plan and a bookmark
 * are the same object seen from different angles: a picture, a name, a line
 * under it, some prose, a few labelled facts, a price and a link. Nine
 * implementations would be nine sets of the same responsive layout bugs, so
 * the differences live in the table below — which fields to show, what shape
 * the image is, and what the button says.
 */
interface MetaRow {
  label: string;
  value: string;
}

interface CardData {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  url: string;
  price: string;
  badge: string;
  meta: MetaRow[];
}

interface CardSettings {
  variant: string;
}

interface Field {
  subtitle?: boolean;
  description?: boolean;
  image?: boolean;
  price?: boolean;
  badge?: boolean;
  meta?: boolean;
  url?: boolean;
}

interface Variant {
  id: string;
  label: string;
  description: string;
  icon: string;
  keywords: string[];
  /** How the image is cropped, or 'none' for a card with no picture. */
  shape: 'landscape' | 'portrait' | 'avatar' | 'square' | 'none';
  layout: 'row' | 'column';
  fields: Field;
  cta: string;
  ph: Partial<Record<keyof CardData, string>>;
  metaLabel?: string;
}

const V: Variant[] = [
  {
    id: 'product',
    label: 'Product card',
    description: 'A product with a picture, a price and a link.',
    icon: 'HiOutlineShoppingBag',
    keywords: ['product', 'item', 'shop', 'buy', 'price', 'card'],
    shape: 'landscape',
    layout: 'column',
    fields: { subtitle: true, description: true, image: true, price: true, badge: true, url: true },
    cta: 'View product',
    ph: { title: 'Product name', subtitle: 'One-line pitch', price: '$49' },
  },
  {
    id: 'person',
    label: 'Person card',
    description: 'Someone, with their role and a link.',
    icon: 'HiOutlineUser',
    keywords: ['person', 'profile', 'author', 'team', 'bio', 'avatar', 'card'],
    shape: 'avatar',
    layout: 'row',
    fields: { subtitle: true, description: true, image: true, url: true },
    cta: 'Profile',
    ph: { title: 'Their name', subtitle: 'What they do', description: 'A sentence about them.' },
  },
  {
    id: 'book',
    label: 'Book card',
    description: 'A book, its author and where to find it.',
    icon: 'HiOutlineBookOpen',
    keywords: ['book', 'reading', 'author', 'isbn', 'library', 'card'],
    shape: 'portrait',
    layout: 'row',
    fields: { subtitle: true, description: true, image: true, meta: true, url: true },
    cta: 'Find it',
    ph: { title: 'Book title', subtitle: 'Author' },
    metaLabel: 'Details',
  },
  {
    id: 'movie',
    label: 'Movie card',
    description: 'A film, with year and director.',
    icon: 'HiOutlineFilm',
    keywords: ['movie', 'film', 'cinema', 'watch', 'director', 'card'],
    shape: 'portrait',
    layout: 'row',
    fields: { subtitle: true, description: true, image: true, meta: true, badge: true, url: true },
    cta: 'Watch',
    ph: { title: 'Film title', subtitle: 'Director, year' },
    metaLabel: 'Details',
  },
  {
    id: 'tool',
    label: 'Tool card',
    description: 'An app or tool worth knowing about.',
    icon: 'HiOutlineWrenchScrewdriver',
    keywords: ['tool', 'app', 'software', 'utility', 'stack', 'uses', 'card'],
    shape: 'square',
    layout: 'row',
    fields: { subtitle: true, description: true, image: true, badge: true, url: true },
    cta: 'Visit',
    ph: { title: 'Tool name', subtitle: 'What it does', badge: 'Free' },
  },
  {
    id: 'resource',
    label: 'Resource card',
    description: 'Something worth reading or watching.',
    icon: 'HiOutlineLink',
    keywords: ['resource', 'link', 'reading', 'reference', 'further', 'card'],
    shape: 'none',
    layout: 'column',
    fields: { subtitle: true, description: true, url: true },
    cta: 'Open',
    ph: { title: 'Resource title', subtitle: 'Where it is from' },
  },
  {
    id: 'bookmark',
    label: 'Bookmark',
    description: 'A link, shown as a preview card.',
    icon: 'HiOutlineBookmark',
    keywords: ['bookmark', 'link preview', 'url', 'embed', 'website', 'card', 'preview'],
    shape: 'landscape',
    layout: 'row',
    fields: { description: true, image: true, url: true },
    cta: '',
    ph: { title: 'Page title', description: 'What the page says.' },
  },
  {
    id: 'github',
    label: 'GitHub repository',
    description: 'A repository, with its language and stars.',
    icon: 'FaGithub',
    keywords: ['github', 'repo', 'repository', 'open source', 'stars', 'card'],
    shape: 'none',
    layout: 'column',
    fields: { subtitle: true, description: true, meta: true, url: true },
    cta: 'View on GitHub',
    ph: { title: 'user/repo', subtitle: 'What it does' },
    metaLabel: 'Stats',
  },
  {
    id: 'pricing',
    label: 'Pricing card',
    description: 'A plan, its price and what it includes.',
    icon: 'HiOutlineTag',
    keywords: ['pricing', 'plan', 'tier', 'subscription', 'cost', 'card'],
    shape: 'none',
    layout: 'column',
    fields: { subtitle: true, price: true, badge: true, meta: true, url: true },
    cta: 'Choose plan',
    ph: { title: 'Pro', subtitle: 'For growing teams', price: '$19/mo', badge: 'Popular' },
    metaLabel: 'Included',
  },
  {
    id: 'file',
    label: 'File card',
    description: 'A file or folder, with what it contains.',
    icon: 'HiOutlineFolderOpen',
    keywords: ['file', 'folder', 'path', 'directory', 'source', 'card'],
    shape: 'none',
    layout: 'row',
    fields: { subtitle: true, description: true, url: true },
    cta: 'Open',
    ph: { title: 'src/App.tsx', subtitle: 'What lives here' },
  },
];

/** The domain, for cards whose call to action is just "where this goes".
 *  A half-typed URL must not throw mid-render, so a bad one shows as itself. */
function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function Card({ data, settings, editing, onChange }: BlockProps<CardData, CardSettings>) {
  const v = V.find((x) => x.id === settings.variant) ?? V[0];
  const f = v.fields;
  const set = (next: Partial<CardData>) => onChange?.({ data: { ...data, ...next }, settings });
  const Icon = resolveIcon(v.icon);

  const body = (
    <>
      {f.image && v.shape !== 'none' && (
        <div className={`blog-card-media is-${v.shape}`}>
          {data.image ? (
            <img src={data.image} alt="" loading="lazy" />
          ) : (
            <span className="blog-card-media-placeholder" aria-hidden="true">
              <Icon />
            </span>
          )}
        </div>
      )}

      <div className="blog-card-body">
        {f.badge && (editing || data.badge) && (
          <span className="blog-card-badge">
            {editing ? (
              <input
                value={data.badge}
                placeholder={v.ph.badge || 'Badge'}
                aria-label="Badge"
                onChange={(e) => set({ badge: e.target.value })}
              />
            ) : (
              data.badge
            )}
          </span>
        )}

        <p className="blog-card-title">
          {editing ? (
            <input
              value={data.title}
              placeholder={v.ph.title || 'Title'}
              aria-label="Card title"
              onChange={(e) => set({ title: e.target.value })}
            />
          ) : (
            data.title
          )}
        </p>

        {f.subtitle && (editing || data.subtitle) && (
          <p className="blog-card-subtitle">
            {editing ? (
              <input
                value={data.subtitle}
                placeholder={v.ph.subtitle || 'Subtitle'}
                aria-label="Card subtitle"
                onChange={(e) => set({ subtitle: e.target.value })}
              />
            ) : (
              data.subtitle
            )}
          </p>
        )}

        {f.price && (editing || data.price) && (
          <p className="blog-card-price">
            {editing ? (
              <input
                value={data.price}
                placeholder={v.ph.price || '$0'}
                aria-label="Price"
                onChange={(e) => set({ price: e.target.value })}
              />
            ) : (
              data.price
            )}
          </p>
        )}

        {f.description && (editing || data.description) && (
          <div className="blog-card-desc">
            {editing ? (
              <InlineText
                ariaLabel="Card description"
                placeholder={v.ph.description || 'Description'}
                value={data.description}
                onChange={(description) => set({ description })}
              />
            ) : (
              renderRich(data.description)
            )}
          </div>
        )}

        {f.meta && (editing || data.meta.length > 0) && (
          <>
            {editing ? (
              <RowList<MetaRow>
                items={data.meta}
                onChange={(meta) => set({ meta })}
                create={() => ({ label: '', value: '' })}
                addLabel={`Add ${v.metaLabel?.toLowerCase() ?? 'detail'}`}
                rowClassName="blog-chart-row"
                renderRow={(m, i, setRow) => (
                  <>
                    <input
                      value={m.label}
                      placeholder="Label"
                      aria-label={`Detail ${i + 1} label`}
                      onChange={(e) => setRow({ ...m, label: e.target.value })}
                    />
                    <input
                      value={m.value}
                      placeholder="Value"
                      aria-label={`Detail ${i + 1} value`}
                      onChange={(e) => setRow({ ...m, value: e.target.value })}
                    />
                  </>
                )}
              />
            ) : (
              <ul className="blog-card-meta">
                {data.meta.map((m, i) => (
                  <li key={i}>
                    <span className="blog-card-meta-label">{m.label}</span>
                    <span className="blog-card-meta-value">{m.value}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {editing && f.image && v.shape !== 'none' && (
          <input
            className="blog-card-url-input"
            value={data.image}
            placeholder="https://… image URL"
            aria-label="Card image URL"
            onChange={(e) => set({ image: e.target.value })}
          />
        )}

        {f.url && (
          <>
            {editing ? (
              <input
                className="blog-card-url-input"
                value={data.url}
                placeholder="https://…"
                aria-label="Card link"
                onChange={(e) => set({ url: e.target.value })}
              />
            ) : (
              data.url && <span className="blog-card-cta">{v.cta || hostOf(data.url)}</span>
            )}
          </>
        )}
      </div>
    </>
  );

  const className = `blog-card is-${v.id} is-${v.layout}`;

  // A card with a link is a link — the whole card, not a small target inside
  // it. While editing it must stay a div, or every click would navigate away.
  return !editing && data.url ? (
    <a className={className} href={data.url} target="_blank" rel="noreferrer">
      {body}
    </a>
  ) : (
    <div className={className}>{body}</div>
  );
}

V.forEach((variant) => {
  registerBlock<CardData, CardSettings>({
    meta: {
      type: `card:${variant.id}`,
      label: variant.label,
      description: variant.description,
      category: 'Cards',
      icon: variant.icon,
      keywords: variant.keywords,
    },
    create: () => ({
      data: {
        title: '',
        subtitle: '',
        description: '',
        image: '',
        url: '',
        price: '',
        badge: '',
        meta: variant.fields.meta ? [{ label: '', value: '' }] : [],
      },
      settings: { variant: variant.id },
    }),
    Block: Card,
  });
});
