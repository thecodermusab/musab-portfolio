import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HiOutlineCog6Tooth } from 'react-icons/hi2';

/**
 * A small configuration panel anchored to its block.
 *
 * Most blocks are typed into directly, but a few genuinely carry settings with
 * nowhere to type them — a chart's series, an embed's provider, a map's
 * coordinates. Those go here rather than into a permanent form inside the
 * article: the block keeps rendering as itself, and the settings appear only
 * while they are being changed.
 *
 * Never use this for a block's content. Content belongs in the block.
 */
export function Popover({
  label = 'Block settings',
  children,
  align = 'start',
}: {
  label?: string;
  children: ReactNode;
  align?: 'start' | 'end';
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      // Escape closes without committing focus somewhere unexpected — the
      // author is mid-article and expects to land back in their text.
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="blog-popover" ref={rootRef}>
      <button
        type="button"
        className="blog-popover-trigger"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
      >
        <HiOutlineCog6Tooth aria-hidden="true" />
      </button>

      {open && (
        <div className={`blog-popover-panel is-${align}`} role="dialog" aria-label={label}>
          <p className="blog-popover-title">{label}</p>
          {children}
        </div>
      )}
    </div>
  );
}

/** A labelled control inside a popover. Popover-only — never in the article. */
export function PopField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="blog-popfield">
      <span>{label}</span>
      {children}
    </label>
  );
}
