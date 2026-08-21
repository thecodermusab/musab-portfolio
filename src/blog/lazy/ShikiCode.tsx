import { useEffect, useState } from 'react';
import { codeToHtml } from 'shiki/bundle/web';

/**
 * Syntax highlighting, loaded on demand.
 *
 * Shiki carries real TextMate grammars and is far larger than the rest of the
 * site. It lives in its own chunk behind React.lazy so an article without code
 * never downloads it, and one with code shows plain text until it arrives.
 */

/** Parses "1,4-6" into the set {1,4,5,6}. Invalid parts are ignored rather
 *  than throwing — a typo in a line range must not blank the code block. */
function parseHighlight(spec: string): Set<number> {
  const out = new Set<number>();
  for (const part of spec.split(',')) {
    const range = part.trim().match(/^(\d+)\s*-\s*(\d+)$/);
    if (range) {
      const [from, to] = [Number(range[1]), Number(range[2])].sort((a, b) => a - b);
      // A pasted range like 1-99999 would otherwise spin building a huge set.
      for (let n = from; n <= Math.min(to, from + 999); n++) out.add(n);
    } else if (/^\d+$/.test(part.trim())) {
      out.add(Number(part.trim()));
    }
  }
  return out;
}

export default function ShikiCode({
  code,
  lang,
  highlight = '',
  showLineNumbers = false,
}: {
  code: string;
  lang: string;
  highlight?: string;
  showLineNumbers?: boolean;
}) {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const lines = parseHighlight(highlight);

    codeToHtml(code, {
      lang,
      theme: 'github-dark-default',
      transformers: [
        {
          line(node, line) {
            if (lines.has(line)) this.addClassToHast(node, 'is-highlighted');
          },
        },
      ],
    })
      .then((out) => {
        // The block may have been edited or unmounted while this resolved;
        // writing then would show stale code.
        if (!cancelled) setHtml(out);
      })
      .catch(() => {
        // An unknown language must not blank the block — fall back to plain.
        if (!cancelled) setHtml(null);
      });

    return () => {
      cancelled = true;
    };
  }, [code, lang, highlight]);

  if (html === null) {
    return (
      <pre className="blog-code-pre">
        <code>{code}</code>
      </pre>
    );
  }

  return (
    <div
      className={`blog-code-shiki${showLineNumbers ? ' has-line-numbers' : ''}`}
      // Shiki's output is HTML it generated itself from the author's plain
      // text — the code is escaped into text nodes, not interpreted. The
      // author is the site's owner and the only person who can write a post.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
