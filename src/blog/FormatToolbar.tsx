import { FORMATS, type Format } from './formats';

/**
 * Appears over a selection inside any editable block.
 *
 * The formats it applies are text syntax, not a separate rich-text model —
 * which is why one toolbar works in a paragraph, a callout, a list item and a
 * table cell alike, and why nothing it produces can be saved in a state the
 * renderer cannot read back.
 */
export function FormatToolbar({
  onApply,
  top,
}: {
  onApply: (f: Format) => void;
  /** Pixels from the top of the field, so the bar sits over the line being
   *  edited rather than always at the top of a long paragraph. */
  top: number;
}) {
  return (
    <div
      className="blog-format-toolbar"
      style={{ top }}
      role="toolbar"
      aria-label="Text formatting"
      /* The selection is lost the moment the textarea blurs, and a click
         blurs it. Taking the pointer down here prevents that. */
      onPointerDown={(e) => e.preventDefault()}
    >
      {FORMATS.map((f) => (
        <button
          key={f.id}
          type="button"
          title={f.label}
          aria-label={f.label}
          onClick={() => onApply(f)}
        >
          {f.text ? <span className="blog-format-glyph">{f.text}</span> : f.icon}
        </button>
      ))}
    </div>
  );
}
