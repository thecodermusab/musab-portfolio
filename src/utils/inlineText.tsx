import type { ReactNode } from 'react';

/** Matches a `**bold**` run. Lazy so `**a** and **b**` yields two runs rather
 *  than one spanning the middle. Requires at least one character between the
 *  delimiters, so `****` is left alone. */
const BOLD = /\*\*(.+?)\*\*/g;

/**
 * Renders a plain string with `**bold**` runs turned into `<strong>`.
 *
 * The emphasis has to live *inside* the string rather than as markup, because
 * these strings round-trip through Firestore and are edited in a plain
 * textarea in /admin. Same syntax the blog editor will use, so there is one
 * parser rather than two.
 *
 * Unmatched or half-typed syntax renders literally and never throws — a bio
 * saved mid-edit as `Hi, I am a **Full Stack` must still display.
 */
export function renderInlineText(text: string): ReactNode {
  // Fast path: the overwhelmingly common case is a line with no emphasis.
  if (!text.includes('**')) return text;

  const parts: ReactNode[] = [];
  let cursor = 0;
  let key = 0;

  for (const match of text.matchAll(BOLD)) {
    const start = match.index;
    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push(<strong key={key++}>{match[1]}</strong>);
    cursor = start + match[0].length;
  }

  if (cursor < text.length) parts.push(text.slice(cursor));

  // No complete pair found: hand back the original string untouched.
  return parts.length > 0 ? parts : text;
}
