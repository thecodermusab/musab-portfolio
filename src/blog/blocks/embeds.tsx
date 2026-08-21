import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { Popover, PopField } from '../primitives/Popover';
import type { BlockProps } from '../types';

/**
 * Every embed is the same block: take what the author pasted, work out the
 * provider's frame URL, show it in a sandboxed iframe with a caption.
 *
 * Written as a table rather than nine components because the differences are
 * one URL transform and one default height. Adding a provider is a row, and it
 * gets the sandboxing, the caption, the lazy loading and the "that link is not
 * right" state for free.
 */
/** Assembled so this file's source never contains a closing script tag —
 *  see the note on the same constant in code.tsx. */
const CLOSE_SCRIPT = `</${'script'}>`;

interface Provider {
  id: string;
  label: string;
  description: string;
  icon: string;
  keywords: string[];
  placeholder: string;
  height: number;
  /** Returns the frame URL, or null when the input is not this provider's. */
  toSrc?: (input: string) => string | null;
  /** For providers that only work through a script, not a URL. */
  toSrcDoc?: (input: string) => string | null;
}

const PROVIDERS: Provider[] = [
  {
    id: 'gist',
    label: 'GitHub Gist',
    description: 'A gist, rendered with its own highlighting.',
    icon: 'FaGithub',
    keywords: ['github', 'gist', 'snippet', 'code', 'embed'],
    placeholder: 'https://gist.github.com/user/abc123',
    height: 320,
    toSrcDoc: (url) => {
      const m = url.match(/gist\.github\.com\/([\w-]+)\/([0-9a-f]+)/i);
      if (!m) return null;
      // Gists only embed through a script. It runs in an opaque origin (see
      // the sandbox below), so it can write into its own frame and nothing else.
      return `<!doctype html><html><head><base target="_blank"></head><body style="margin:0">
<script src="https://gist.github.com/${m[1]}/${m[2]}.js">${CLOSE_SCRIPT}</body></html>`;
    },
  },
  {
    id: 'figma',
    label: 'Figma',
    description: 'A Figma file, frame or prototype.',
    icon: 'SiFigma',
    keywords: ['figma', 'design', 'prototype', 'mockup', 'embed'],
    placeholder: 'https://www.figma.com/file/…',
    height: 450,
    toSrc: (url) =>
      /figma\.com\/(file|design|proto|board)\//.test(url)
        ? `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}`
        : null,
  },
  {
    id: 'codepen',
    label: 'CodePen',
    description: 'A pen, running.',
    icon: 'HiOutlineCodeBracket',
    keywords: ['codepen', 'pen', 'demo', 'playground', 'embed'],
    placeholder: 'https://codepen.io/user/pen/abcdef',
    height: 400,
    toSrc: (url) => {
      const m = url.match(/codepen\.io\/([\w-]+)\/(?:pen|details|full)\/([\w-]+)/i);
      return m ? `https://codepen.io/${m[1]}/embed/${m[2]}?default-tab=result` : null;
    },
  },
  {
    id: 'stackblitz',
    label: 'StackBlitz',
    description: 'A StackBlitz project, running.',
    icon: 'HiOutlineBolt',
    keywords: ['stackblitz', 'sandbox', 'project', 'demo', 'embed', 'run'],
    placeholder: 'https://stackblitz.com/edit/my-project',
    height: 480,
    toSrc: (url) => {
      const m = url.match(/stackblitz\.com\/(?:edit|github)\/([\w./-]+)/i);
      return m ? `https://stackblitz.com/edit/${m[1].replace(/^github\//, '')}?embed=1` : null;
    },
  },
  {
    id: 'codesandbox',
    label: 'CodeSandbox',
    description: 'A CodeSandbox, running.',
    icon: 'HiOutlineCube',
    keywords: ['codesandbox', 'sandbox', 'demo', 'embed', 'run', 'playground'],
    placeholder: 'https://codesandbox.io/s/abc123',
    height: 480,
    toSrc: (url) => {
      const m = url.match(/codesandbox\.io\/(?:s|p\/sandbox|embed)\/([\w-]+)/i);
      return m ? `https://codesandbox.io/embed/${m[1]}` : null;
    },
  },
  {
    id: 'social',
    label: 'Social post',
    description: 'A post from X, embedded.',
    icon: 'FaXTwitter',
    keywords: ['tweet', 'twitter', 'x', 'social', 'post', 'embed'],
    placeholder: 'https://x.com/user/status/123456789',
    height: 420,
    toSrc: (url) => {
      const m = url.match(/(?:twitter|x)\.com\/[\w]+\/status\/(\d+)/i);
      return m ? `https://platform.twitter.com/embed/Tweet.html?id=${m[1]}&theme=dark` : null;
    },
  },
  {
    id: 'map',
    label: 'Map',
    description: 'A location on OpenStreetMap.',
    icon: 'HiOutlineMapPin',
    keywords: ['map', 'location', 'place', 'osm', 'openstreetmap', 'coordinates'],
    placeholder: '51.5074, -0.1278',
    height: 340,
    toSrc: (input) => {
      const m = input.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
      if (!m) return null;
      const [lat, lon] = [Number(m[1]), Number(m[2])];
      if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
      // A small box around the point. OpenStreetMap's embed takes a bounding
      // box rather than a zoom level, and needs no key or account.
      const d = 0.01;
      const bbox = [lon - d, lat - d, lon + d, lat + d].join(',');
      return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
    },
  },
  {
    id: 'interactiveDemo',
    label: 'Interactive demo',
    description: 'Any page you host, embedded and sandboxed.',
    icon: 'HiOutlinePlayCircle',
    keywords: ['demo', 'interactive', 'iframe', 'embed', 'app', 'sandbox', 'preview'],
    placeholder: 'https://…',
    height: 460,
    // Only https, and never a javascript: or data: URL dressed up as a link.
    toSrc: (url) => (/^https:\/\/[^\s"'<>]+$/i.test(url.trim()) ? url.trim() : null),
  },
];

interface EmbedData {
  url: string;
  caption: string;
}
interface EmbedSettings {
  provider: string;
  height: number;
}

function Embed({ data, settings, editing, onChange }: BlockProps<EmbedData, EmbedSettings>) {
  const p = PROVIDERS.find((x) => x.id === settings.provider) ?? PROVIDERS[0];
  const set = (next: Partial<EmbedData>) => onChange?.({ data: { ...data, ...next }, settings });

  const src = p.toSrc?.(data.url) ?? null;
  const srcDoc = p.toSrcDoc?.(data.url) ?? null;
  const height = settings.height || p.height;

  return (
    <figure className="blog-embed-figure">
      {src || srcDoc ? (
        <div className="blog-embed" style={{ height }}>
          <iframe
            title={data.caption || p.label}
            {...(srcDoc
              ? {
                  srcDoc,
                  /* Script-only for srcdoc. Adding allow-same-origin here
                     would put the frame on this site's origin and hand a
                     third-party script the reader's session. */
                  sandbox: 'allow-scripts allow-popups',
                }
              : {
                  src: src!,
                  /* A remote provider is already cross-origin, so
                     allow-same-origin grants it its own origin, not ours —
                     which is what these embeds need to function. */
                  sandbox: 'allow-scripts allow-same-origin allow-popups allow-forms',
                })}
            loading="lazy"
            referrerPolicy="no-referrer"
            allowFullScreen
          />
        </div>
      ) : (
        editing && (
          <div className="blog-image-empty">
            {data.url ? `That does not look like a ${p.label} link.` : `Paste a ${p.label} link.`}
          </div>
        )
      )}

      {editing && (
        <div className="blog-media-fields">
          <input
            value={data.url}
            placeholder={p.placeholder}
            aria-label={`${p.label} URL`}
            onChange={(e) => set({ url: e.target.value })}
          />
          <Popover label={`${p.label} settings`}>
            <PopField label="Height">
              <input
                type="number"
                min={120}
                max={1200}
                value={height}
                onChange={(e) =>
                  onChange?.({ data, settings: { ...settings, height: Number(e.target.value) } })
                }
              />
            </PopField>
          </Popover>
        </div>
      )}

      {(editing || data.caption) && (
        <figcaption>
          {editing ? (
            <InlineText
              ariaLabel="Caption"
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

/* Each provider is its own picker entry so "/figma" inserts a Figma embed
   rather than a generic one the author then has to configure. */
PROVIDERS.forEach((p) => {
  registerBlock<EmbedData, EmbedSettings>({
    meta: {
      type: `embed:${p.id}`,
      label: p.label,
      description: p.description,
      category: 'Embeds',
      icon: p.icon,
      keywords: p.keywords,
    },
    create: () => ({
      data: { url: '', caption: '' },
      settings: { provider: p.id, height: p.height },
    }),
    Block: Embed,
  });
});
