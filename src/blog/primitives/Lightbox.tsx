import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HiOutlineXMark } from 'react-icons/hi2';

/**
 * A full-screen view of one image.
 *
 * Rendered through a portal because an article image lives inside a column
 * with its own width, padding and stacking context — none of which a
 * full-viewport overlay can escape from where it sits.
 */
export function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    // The page behind must not scroll while the overlay is up, or dismissing
    // it returns the reader somewhere other than where they were.
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return createPortal(
    <div
      className="blog-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={alt || 'Image'}
      onClick={onClose}
    >
      <button type="button" className="blog-lightbox-close" aria-label="Close image">
        <HiOutlineXMark aria-hidden="true" />
      </button>
      {/* Stops a click on the image itself from dismissing, so a reader can
          pan or read detail without the overlay closing under them. */}
      <img src={src} alt={alt} onClick={(e) => e.stopPropagation()} />
    </div>,
    document.body,
  );
}
