import type { CSSProperties, ReactNode } from 'react';
import { resolveIcon } from '../../data/iconRegistry';

/**
 * A titled container for blocks that are a labelled section rather than a
 * paragraph — Requirements, Prerequisites, Tested on, Troubleshooting, Stats.
 *
 * One component so all of them share the same heading rhythm, icon size and
 * tinting, and so the published article and the editor cannot drift: this is
 * the same element in both, with `editing` deciding only whether the title is
 * typed into.
 */
export function BlockShell({
  icon,
  title,
  defaultTitle,
  hue,
  editing,
  onTitleChange,
  actions,
  className = '',
  children,
}: {
  icon?: string;
  /** Blank falls back to `defaultTitle`, so a fresh block reads correctly
   *  before the author has named it. */
  title: string;
  defaultTitle: string;
  hue?: string;
  editing?: boolean;
  onTitleChange?: (t: string) => void;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const Icon = icon ? resolveIcon(icon) : null;

  return (
    <section
      className={`blog-shell ${className}`}
      style={hue ? ({ '--shell-hue': hue } as CSSProperties) : undefined}
    >
      <header className="blog-shell-head">
        {Icon && <Icon aria-hidden="true" />}
        {editing && onTitleChange ? (
          <input
            className="blog-shell-title-input"
            value={title}
            placeholder={defaultTitle}
            aria-label={`${defaultTitle} title`}
            onChange={(e) => onTitleChange(e.target.value)}
          />
        ) : (
          <span className="blog-shell-title">{title || defaultTitle}</span>
        )}
        {actions && <span className="blog-shell-actions">{actions}</span>}
      </header>
      <div className="blog-shell-body">{children}</div>
    </section>
  );
}
