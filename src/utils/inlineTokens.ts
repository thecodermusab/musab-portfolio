/**
 * Tokeniser for the inline syntax used in editable text.
 *
 * Deliberately produces plain data rather than JSX. The bio renders `**bold**`
 * as a `<strong>`, while a blog paragraph renders it as `WhiteBoldHighlight` —
 * same syntax, different components. Returning tokens lets each caller map them
 * itself, and keeps the blog components out of the home page's bundle.
 */

export type InlineToken =
  | { kind: 'text'; text: string }
  | { kind: 'bold'; text: string }
  | { kind: 'highlight'; text: string }
  | { kind: 'color'; color: string; text: string }
  | { kind: 'link'; text: string; href: string }
  | { kind: 'emoji'; alt: string; src: string }
  | { kind: 'button'; text: string; href: string };

/**
 * Order matters. `[[a|b]]` must be tried before `[a](b)`, and `![a](b)` before
 * `[a](b)`, or the shorter pattern would claim the opening bracket and the
 * longer one could never match.
 */
const INLINE = new RegExp(
  [
    /\[\[([^\]|]+)\|([^\]]+)\]\]/.source, // 1,2  [[label|url]]  button
    /!\[([^\]]*)\]\(([^)]+)\)/.source, // 3,4  ![alt](src)    emoji
    /\[([^\]]+)\]\(([^)]+)\)/.source, // 5,6  [text](href)   link
    /\*\*(.+?)\*\*/.source, // 7    **text**       bold
    /~~(.+?)~~/.source, // 8    ~~text~~       highlight
    /\{\{([^:}]+):([^}]+)\}\}/.source, // 9,10 {{color:text}} coloured
  ].join('|'),
  'g',
);

/**
 * Splits a string into tokens. Anything that is not complete, matched syntax is
 * returned as literal text — a half-typed `[link` or a stray `**` renders as
 * itself rather than throwing or swallowing the rest of the line.
 */
export function tokenizeInline(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let cursor = 0;

  for (const m of input.matchAll(INLINE)) {
    const start = m.index;
    if (start > cursor) tokens.push({ kind: 'text', text: input.slice(cursor, start) });

    if (m[1] !== undefined) tokens.push({ kind: 'button', text: m[1], href: m[2] });
    else if (m[4] !== undefined) tokens.push({ kind: 'emoji', alt: m[3], src: m[4] });
    else if (m[5] !== undefined) tokens.push({ kind: 'link', text: m[5], href: m[6] });
    else if (m[7] !== undefined) tokens.push({ kind: 'bold', text: m[7] });
    else if (m[8] !== undefined) tokens.push({ kind: 'highlight', text: m[8] });
    else if (m[9] !== undefined) tokens.push({ kind: 'color', color: m[9], text: m[10] });

    cursor = start + m[0].length;
  }

  if (cursor < input.length) tokens.push({ kind: 'text', text: input.slice(cursor) });
  return tokens;
}
