import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * Renders TeX, loaded on demand.
 *
 * KaTeX ships its own stylesheet and a large font metrics table, so it lives
 * in its own chunk — an article with no maths in it never fetches either.
 */
export default function Katex({ tex, display }: { tex: string; display: boolean }) {
  if (!tex.trim()) return <span className="blog-chart-empty">Type an equation.</span>;

  const html = katex.renderToString(tex, {
    displayMode: display,
    // Renders the offending source in red instead of throwing. An author is
    // mid-equation most of the time they are looking at this block, and a
    // thrown error would blank the article while they typed.
    throwOnError: false,
    output: 'html',
    strict: false,
  });

  return (
    <span
      className={display ? 'blog-katex is-display' : 'blog-katex'}
      // KaTeX's own markup, generated from the author's TeX source. It escapes
      // the input and emits only spans and its own classes.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
