import { useRef, useState } from 'react';
import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { Lightbox } from '../primitives/Lightbox';
import { Popover, PopField } from '../primitives/Popover';
import type { BlockProps } from '../types';

/* ---------- Image ---------- */

interface ImageData {
  src: string;
  alt: string;
  caption: string;
}
interface ImageSettings {
  width: 'column' | 'wide' | 'full';
  lightbox: boolean;
}

function ImageBlock({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
}: BlockProps<ImageData, ImageSettings>) {
  const [open, setOpen] = useState(false);
  const set = (next: Partial<ImageData>) => onChange?.({ data: { ...data, ...next }, settings });
  const canZoom = !editing && settings.lightbox && !!data.src;

  return (
    <figure className={`blog-figure is-${settings.width ?? 'column'}`}>
      {data.src ? (
        canZoom ? (
          <button type="button" className="blog-image-zoom" onClick={() => setOpen(true)}>
            <img src={data.src} alt={data.alt} loading="lazy" />
            <span className="blog-image-zoom-hint" aria-hidden="true">
              Click to enlarge
            </span>
          </button>
        ) : (
          <img src={data.src} alt={data.alt} loading="lazy" />
        )
      ) : (
        editing && <div className="blog-image-empty">Paste an image URL below</div>
      )}

      {editing && (
        <div className="blog-media-fields">
          <input
            value={data.src}
            placeholder="https://… image URL"
            aria-label="Image URL"
            onChange={(e) => set({ src: e.target.value })}
          />
          <input
            value={data.alt}
            /* Not optional in practice: a described image is the difference
               between an article a screen reader can follow and one it cannot. */
            placeholder="Alt text — describe the image"
            aria-label="Alt text"
            onChange={(e) => set({ alt: e.target.value })}
          />
          <Popover label="Image settings">
            <PopField label="Width">
              <select
                value={settings.width ?? 'column'}
                onChange={(e) =>
                  onChange?.({
                    data,
                    settings: { ...settings, width: e.target.value as ImageSettings['width'] },
                  })
                }
              >
                <option value="column">Column</option>
                <option value="wide">Wide</option>
                <option value="full">Full bleed</option>
              </select>
            </PopField>
            <PopField label="Click to enlarge">
              <input
                type="checkbox"
                checked={settings.lightbox ?? true}
                onChange={(e) =>
                  onChange?.({ data, settings: { ...settings, lightbox: e.target.checked } })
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
              onEnter={onEnter}
              onBackspaceEmpty={onRemove}
            />
          ) : (
            renderRich(data.caption)
          )}
        </figcaption>
      )}

      {open && <Lightbox src={data.src} alt={data.alt} onClose={() => setOpen(false)} />}
    </figure>
  );
}

registerBlock<ImageData, ImageSettings>({
  meta: {
    type: 'image',
    label: 'Image',
    description: 'A picture with alt text and an optional caption.',
    category: 'Media',
    icon: 'HiOutlinePhoto',
    keywords: ['picture', 'photo', 'img', 'screenshot', 'figure', 'lightbox'],
  },
  create: () => ({
    data: { src: '', alt: '', caption: '' },
    settings: { width: 'column' as const, lightbox: true },
  }),
  Block: ImageBlock,
});

/* ---------- Gallery ---------- */

interface GalleryItem {
  src: string;
  alt: string;
}
interface GalleryData {
  items: GalleryItem[];
  caption: string;
}
interface GallerySettings {
  columns: number;
}

function Gallery({ data, settings, editing, onChange }: BlockProps<GalleryData, GallerySettings>) {
  const [open, setOpen] = useState<number | null>(null);
  const set = (next: Partial<GalleryData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <figure className="blog-gallery-figure">
      <div
        className="blog-gallery"
        style={{ '--gallery-columns': settings.columns || 3 } as React.CSSProperties}
      >
        {data.items
          .filter((it) => it.src)
          .map((it, i) => (
            <button
              key={i}
              type="button"
              className="blog-gallery-item"
              onClick={() => !editing && setOpen(i)}
              aria-label={it.alt || `Image ${i + 1}`}
            >
              <img src={it.src} alt={it.alt} loading="lazy" />
            </button>
          ))}
      </div>

      {editing && (
        <>
          <RowList<GalleryItem>
            items={data.items}
            onChange={(items) => set({ items })}
            create={() => ({ src: '', alt: '' })}
            addLabel="Add image"
            rowClassName="blog-media-row"
            renderRow={(it, i, setRow) => (
              <>
                <input
                  value={it.src}
                  placeholder="https://… image URL"
                  aria-label={`Image ${i + 1} URL`}
                  onChange={(e) => setRow({ ...it, src: e.target.value })}
                />
                <input
                  value={it.alt}
                  placeholder="Alt text"
                  aria-label={`Image ${i + 1} alt text`}
                  onChange={(e) => setRow({ ...it, alt: e.target.value })}
                />
              </>
            )}
          />
          <Popover label="Gallery settings">
            <PopField label="Columns">
              <input
                type="number"
                min={1}
                max={6}
                value={settings.columns || 3}
                onChange={(e) =>
                  onChange?.({ data, settings: { columns: Number(e.target.value) || 3 } })
                }
              />
            </PopField>
          </Popover>
        </>
      )}

      {(editing || data.caption) && (
        <figcaption>
          {editing ? (
            <InlineText
              ariaLabel="Gallery caption"
              placeholder="Caption (optional)"
              value={data.caption}
              onChange={(caption) => set({ caption })}
            />
          ) : (
            renderRich(data.caption)
          )}
        </figcaption>
      )}

      {open !== null && data.items[open] && (
        <Lightbox
          src={data.items[open].src}
          alt={data.items[open].alt}
          onClose={() => setOpen(null)}
        />
      )}
    </figure>
  );
}

registerBlock<GalleryData, GallerySettings>({
  meta: {
    type: 'gallery',
    label: 'Image gallery',
    description: 'A grid of images that open full size.',
    category: 'Media',
    icon: 'HiOutlineSquares2X2',
    keywords: ['images', 'grid', 'photos', 'screenshots', 'gallery', 'lightbox'],
  },
  create: () => ({
    data: { items: [{ src: '', alt: '' }], caption: '' },
    settings: { columns: 3 },
  }),
  Block: Gallery,
});

/* ---------- Before / after ---------- */

interface BeforeAfterData {
  before: string;
  after: string;
  beforeAlt: string;
  afterAlt: string;
  caption: string;
}

function BeforeAfter({ data, settings, editing, onChange }: BlockProps<BeforeAfterData, object>) {
  const [pos, setPos] = useState(50);
  const set = (next: Partial<BeforeAfterData>) =>
    onChange?.({ data: { ...data, ...next }, settings });

  return (
    <figure className="blog-beforeafter-figure">
      <div className="blog-beforeafter" style={{ '--split': `${pos}%` } as React.CSSProperties}>
        <img className="blog-ba-after" src={data.after} alt={data.afterAlt} loading="lazy" />
        {/* The before image is clipped to the slider position, so dragging
            wipes one image across the other rather than fading between them. */}
        <div className="blog-ba-before-wrap">
          <img className="blog-ba-before" src={data.before} alt={data.beforeAlt} loading="lazy" />
        </div>
        <span className="blog-ba-handle" style={{ left: `${pos}%` }} aria-hidden="true" />
        <input
          className="blog-ba-range"
          type="range"
          min={0}
          max={100}
          value={pos}
          // A range input rather than pointer maths: it is draggable with a
          // mouse, a finger and the arrow keys without any of it being written.
          aria-label="Compare before and after"
          onChange={(e) => setPos(Number(e.target.value))}
        />
        <span className="blog-ba-label is-before">Before</span>
        <span className="blog-ba-label is-after">After</span>
      </div>

      {editing && (
        <div className="blog-media-fields">
          <input
            value={data.before}
            placeholder="Before image URL"
            aria-label="Before image URL"
            onChange={(e) => set({ before: e.target.value })}
          />
          <input
            value={data.beforeAlt}
            placeholder="Before alt text"
            aria-label="Before alt text"
            onChange={(e) => set({ beforeAlt: e.target.value })}
          />
          <input
            value={data.after}
            placeholder="After image URL"
            aria-label="After image URL"
            onChange={(e) => set({ after: e.target.value })}
          />
          <input
            value={data.afterAlt}
            placeholder="After alt text"
            aria-label="After alt text"
            onChange={(e) => set({ afterAlt: e.target.value })}
          />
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

registerBlock<BeforeAfterData, object>({
  meta: {
    type: 'beforeAfter',
    label: 'Before / after image',
    description: 'Two images with a slider to wipe between them.',
    category: 'Media',
    icon: 'HiOutlineArrowsRightLeft',
    keywords: ['compare', 'comparison', 'slider', 'before', 'after', 'image'],
  },
  create: () => ({
    data: { before: '', after: '', beforeAlt: '', afterAlt: '', caption: '' },
    settings: {},
  }),
  Block: BeforeAfter,
});

/* ---------- Annotated image ---------- */

interface Marker {
  x: number;
  y: number;
  text: string;
}
interface AnnotatedData {
  src: string;
  alt: string;
  markers: Marker[];
}

function AnnotatedImage({ data, settings, editing, onChange }: BlockProps<AnnotatedData, object>) {
  const imgRef = useRef<HTMLDivElement>(null);
  const [placing, setPlacing] = useState(false);
  const set = (next: Partial<AnnotatedData>) =>
    onChange?.({ data: { ...data, ...next }, settings });

  /** Click-to-place: the author points at the thing rather than typing
   *  coordinates, and the percentages keep markers correct at any size. */
  const place = (e: React.MouseEvent) => {
    if (!placing || !imgRef.current) return;
    const r = imgRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * 100);
    const y = Math.round(((e.clientY - r.top) / r.height) * 100);
    set({ markers: [...data.markers, { x, y, text: '' }] });
    setPlacing(false);
  };

  return (
    <figure className="blog-annotated-figure">
      <div className={`blog-annotated${placing ? ' is-placing' : ''}`} ref={imgRef} onClick={place}>
        {data.src ? (
          <img src={data.src} alt={data.alt} loading="lazy" />
        ) : (
          editing && <div className="blog-image-empty">Paste an image URL below</div>
        )}
        {data.markers.map((m, i) => (
          <span
            key={i}
            className="blog-annotated-marker"
            style={{ left: `${m.x}%`, top: `${m.y}%` }}
            title={m.text}
          >
            {i + 1}
          </span>
        ))}
      </div>

      {editing && (
        <div className="blog-media-fields">
          <input
            value={data.src}
            placeholder="https://… image URL"
            aria-label="Image URL"
            onChange={(e) => set({ src: e.target.value })}
          />
          <input
            value={data.alt}
            placeholder="Alt text — describe the image"
            aria-label="Alt text"
            onChange={(e) => set({ alt: e.target.value })}
          />
          <button
            type="button"
            className={`blog-annotated-place${placing ? ' is-active' : ''}`}
            onClick={() => setPlacing((p) => !p)}
          >
            {placing ? 'Click the image to drop the marker' : 'Add a marker'}
          </button>
        </div>
      )}

      <ol className="blog-annotated-legend">
        {data.markers.map((m, i) => (
          <li key={i}>
            <span className="blog-annotated-marker is-inline">{i + 1}</span>
            {editing ? (
              <>
                <InlineText
                  ariaLabel={`Marker ${i + 1} description`}
                  placeholder="What this points at"
                  value={m.text}
                  onChange={(text) =>
                    set({ markers: data.markers.map((x, n) => (n === i ? { ...x, text } : x)) })
                  }
                />
                <button
                  type="button"
                  className="blog-annotated-remove"
                  aria-label={`Remove marker ${i + 1}`}
                  onClick={() => set({ markers: data.markers.filter((_, n) => n !== i) })}
                >
                  ×
                </button>
              </>
            ) : (
              renderRich(m.text)
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
}

registerBlock<AnnotatedData, object>({
  meta: {
    type: 'annotatedImage',
    label: 'Annotated image',
    description: 'Numbered markers dropped onto an image, each with a note.',
    category: 'Media',
    icon: 'HiOutlineMapPin',
    keywords: ['annotate', 'marker', 'label', 'image', 'diagram', 'screenshot', 'pin'],
  },
  create: () => ({ data: { src: '', alt: '', markers: [] }, settings: {} }),
  Block: AnnotatedImage,
});

/* ---------- Video ---------- */

interface VideoData {
  url: string;
  caption: string;
}

/**
 * Turns a YouTube or Vimeo page URL into its embed URL.
 *
 * Authors paste the address from the browser bar, which is a watch page and
 * refuses to load in a frame. Returning null for anything unrecognised means
 * an arbitrary URL is never framed — only the two providers handled here.
 */
export function toEmbedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

function Video({ data, settings, editing, onChange }: BlockProps<VideoData, object>) {
  const set = (next: Partial<VideoData>) => onChange?.({ data: { ...data, ...next }, settings });
  const embed = toEmbedUrl(data.url);

  return (
    <figure className="blog-video-figure">
      {embed ? (
        <div className="blog-video">
          <iframe
            src={embed}
            title={data.caption || 'Video'}
            allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        </div>
      ) : (
        editing && (
          <div className="blog-image-empty">
            {data.url ? 'Not a YouTube or Vimeo link.' : 'Paste a YouTube or Vimeo link below.'}
          </div>
        )
      )}

      {editing && (
        <div className="blog-media-fields">
          <input
            value={data.url}
            placeholder="https://youtube.com/watch?v=…"
            aria-label="Video URL"
            onChange={(e) => set({ url: e.target.value })}
          />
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

registerBlock<VideoData, object>({
  meta: {
    type: 'video',
    label: 'Video',
    description: 'A YouTube or Vimeo video, embedded.',
    category: 'Media',
    icon: 'HiOutlineVideoCamera',
    keywords: ['youtube', 'vimeo', 'embed', 'watch', 'film'],
  },
  create: () => ({ data: { url: '', caption: '' }, settings: {} }),
  Block: Video,
});

/* ---------- Audio ---------- */

interface AudioData {
  src: string;
  title: string;
  caption: string;
}

function AudioBlock({ data, settings, editing, onChange }: BlockProps<AudioData, object>) {
  const set = (next: Partial<AudioData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <figure className="blog-audio-figure">
      <div className="blog-audio">
        {editing ? (
          <input
            className="blog-audio-title-input"
            value={data.title}
            placeholder="Track title"
            aria-label="Audio title"
            onChange={(e) => set({ title: e.target.value })}
          />
        ) : (
          data.title && <p className="blog-audio-title">{data.title}</p>
        )}
        {/* The browser's own player: it is keyboard accessible, works offline
            and does not need a script to be downloaded before it plays. */}
        {data.src && <audio src={data.src} controls preload="none" />}
      </div>

      {editing && (
        <div className="blog-media-fields">
          <input
            value={data.src}
            placeholder="https://… audio file URL (mp3, m4a, ogg)"
            aria-label="Audio URL"
            onChange={(e) => set({ src: e.target.value })}
          />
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

registerBlock<AudioData, object>({
  meta: {
    type: 'audio',
    label: 'Audio',
    description: 'An audio file with a player.',
    category: 'Media',
    icon: 'HiOutlineSpeakerWave',
    keywords: ['sound', 'podcast', 'music', 'mp3', 'listen', 'player'],
  },
  create: () => ({ data: { src: '', title: '', caption: '' }, settings: {} }),
  Block: AudioBlock,
});

/* ---------- File download ---------- */

interface FileData {
  url: string;
  name: string;
  size: string;
  note: string;
}

function FileDownload({ data, settings, editing, onChange }: BlockProps<FileData, object>) {
  const set = (next: Partial<FileData>) => onChange?.({ data: { ...data, ...next }, settings });

  const body = (
    <>
      <span className="blog-file-icon" aria-hidden="true">
        ↓
      </span>
      <span className="blog-file-text">
        <span className="blog-file-name">{data.name || 'Download'}</span>
        <span className="blog-file-meta">{[data.size, data.note].filter(Boolean).join(' · ')}</span>
      </span>
    </>
  );

  return (
    <div className="blog-file">
      {editing ? (
        <>
          <div className="blog-file-card">{body}</div>
          <div className="blog-media-fields">
            <input
              value={data.name}
              placeholder="File name"
              aria-label="File name"
              onChange={(e) => set({ name: e.target.value })}
            />
            <input
              value={data.url}
              placeholder="https://… file URL"
              aria-label="File URL"
              onChange={(e) => set({ url: e.target.value })}
            />
            <input
              value={data.size}
              placeholder="2.4 MB"
              aria-label="File size"
              onChange={(e) => set({ size: e.target.value })}
            />
            <input
              value={data.note}
              placeholder="what it contains"
              aria-label="File note"
              onChange={(e) => set({ note: e.target.value })}
            />
          </div>
        </>
      ) : (
        <a className="blog-file-card" href={data.url} download rel="noreferrer">
          {body}
        </a>
      )}
    </div>
  );
}

registerBlock<FileData, object>({
  meta: {
    type: 'fileDownload',
    label: 'File download',
    description: 'A file for the reader to download.',
    category: 'Media',
    icon: 'HiOutlineArrowDownTray',
    keywords: ['download', 'file', 'attachment', 'asset', 'zip', 'pdf'],
  },
  create: () => ({ data: { url: '', name: '', size: '', note: '' }, settings: {} }),
  Block: FileDownload,
});
