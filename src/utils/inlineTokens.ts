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
  | { kind: 'underline'; text: string }
  | { kind: 'strike'; text: string }
  | { kind: 'sup'; text: string }
  | { kind: 'sub'; text: string }
  | { kind: 'color'; color: string; text: string }
  | { kind: 'link'; text: string; href: string }
  | { kind: 'emoji'; alt: string; src: string }
  | { kind: 'button'; text: string; href: string }
  | { kind: 'tooltip'; text: string; tip: string }
  | { kind: 'mention'; name: string }
  | { kind: 'hashtag'; tag: string }
  | { kind: 'footnote'; id: string };

/**
 * One pattern per inline feature, named so the branch below reads as itself.
 *
 * Order matters, because the engine tries these alternatives left to right at
 * each position. `[[a|b]]` must precede `[a](b)` and `![a](b)` must precede it
 * too, or the shorter pattern claims the opening bracket and the longer one can
 * never match.
 *
 * `~~text~~` stays highlight. It is the meaning already saved in published
 * posts, and quietly turning it into strikethrough would rewrite them —
 * strikethrough gets `--text--` instead.
 */
const INLINE = new RegExp(
  [
    String.raw`\[\[(?<btnText>[^\]|]+)\|(?<btnHref>[^\]]+)\]\]`, // [[label|url]]
    String.raw`!\[(?<emojiAlt>[^\]]*)\]\((?<emojiSrc>[^)]+)\)`, // ![alt](src)
    String.raw`\[\^(?<footnote>[A-Za-z0-9_-]+)\]`, // [^1]
    String.raw`\[(?<linkText>[^\]]+)\]\((?<linkHref>[^)]+)\)`, // [text](href)
    String.raw`\?\?(?<tipText>[^|?]+)\|(?<tipBody>[^?]+)\?\?`, // ??text|tip??
    String.raw`\*\*(?<bold>.+?)\*\*`, // **text**
    String.raw`\+\+(?<underline>.+?)\+\+`, // ++text++
    String.raw`--(?<strike>.+?)--`, // --text--
    String.raw`~~(?<highlight>.+?)~~`, // ~~text~~
    String.raw`\^\{(?<sup>[^}]+)\}`, // ^{text}
    String.raw`~\{(?<sub>[^}]+)\}`, // ~{text}
    String.raw`\{\{(?<color>[^:}]+):(?<colorText>[^}]+)\}\}`, // {{color:text}}
    // A leading boundary keeps "@" out of email addresses and "#" out of hex
    // colours and URL fragments. It is captured rather than looked behind so
    // the pattern needs no lookbehind support, and re-emitted as text below.
    String.raw`(?<mentionPre>^|[\s(])@(?<mention>[A-Za-z0-9_][A-Za-z0-9_.-]*)`,
    String.raw`(?<tagPre>^|[\s(])#(?<hashtag>[A-Za-z][A-Za-z0-9_-]*)`,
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
    const g = m.groups ?? {};
    const start = m.index;
    if (start > cursor) tokens.push({ kind: 'text', text: input.slice(cursor, start) });

    if (g.btnText !== undefined) tokens.push({ kind: 'button', text: g.btnText, href: g.btnHref });
    else if (g.emojiSrc !== undefined)
      tokens.push({ kind: 'emoji', alt: g.emojiAlt ?? '', src: g.emojiSrc });
    else if (g.footnote !== undefined) tokens.push({ kind: 'footnote', id: g.footnote });
    else if (g.linkText !== undefined)
      tokens.push({ kind: 'link', text: g.linkText, href: g.linkHref });
    else if (g.tipText !== undefined)
      tokens.push({ kind: 'tooltip', text: g.tipText, tip: g.tipBody });
    else if (g.bold !== undefined) tokens.push({ kind: 'bold', text: g.bold });
    else if (g.underline !== undefined) tokens.push({ kind: 'underline', text: g.underline });
    else if (g.strike !== undefined) tokens.push({ kind: 'strike', text: g.strike });
    else if (g.highlight !== undefined) tokens.push({ kind: 'highlight', text: g.highlight });
    else if (g.sup !== undefined) tokens.push({ kind: 'sup', text: g.sup });
    else if (g.sub !== undefined) tokens.push({ kind: 'sub', text: g.sub });
    else if (g.color !== undefined)
      tokens.push({ kind: 'color', color: g.color, text: g.colorText });
    else if (g.mention !== undefined) {
      // The boundary character was consumed by the match, so put it back —
      // dropping it would close up the space before the mention.
      if (g.mentionPre) tokens.push({ kind: 'text', text: g.mentionPre });
      tokens.push({ kind: 'mention', name: g.mention });
    } else if (g.hashtag !== undefined) {
      if (g.tagPre) tokens.push({ kind: 'text', text: g.tagPre });
      tokens.push({ kind: 'hashtag', tag: g.hashtag });
    }

    cursor = start + m[0].length;
  }

  if (cursor < input.length) tokens.push({ kind: 'text', text: input.slice(cursor) });
  return tokens;
}
