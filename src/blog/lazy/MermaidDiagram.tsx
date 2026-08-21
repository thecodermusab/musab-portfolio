import { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';

/**
 * Renders Mermaid source to SVG, loaded on demand.
 *
 * Mermaid carries parsers for a dozen diagram grammars and is the largest
 * dependency in the project by a wide margin, so it sits behind React.lazy and
 * is fetched only by an article that actually draws something.
 */
mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'strict',
  fontFamily: 'inherit',
  themeVariables: {
    primaryColor: '#161616',
    primaryTextColor: '#e6e6e6',
    primaryBorderColor: '#2a2a2a',
    lineColor: '#6b6b6b',
    secondaryColor: '#1a1a1a',
    tertiaryColor: '#111111',
  },
});

export default function MermaidDiagram({ code }: { code: string }) {
  const [svg, setSvg] = useState('');
  const [error, setError] = useState('');
  // Mermaid needs a DOM id for its scratch element, and two diagrams sharing
  // one would overwrite each other's output.
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, '');

  useEffect(() => {
    let cancelled = false;
    if (!code.trim()) {
      setSvg('');
      setError('');
      return;
    }

    mermaid
      .render(`mermaid-${reactId}`, code)
      .then((r) => {
        if (cancelled) return;
        setSvg(r.svg);
        setError('');
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        // Half-typed syntax is the normal state while writing, so a parse
        // error is a message under the block, never a thrown render.
        setSvg('');
        setError(e instanceof Error ? e.message : 'That diagram could not be drawn.');
      });

    return () => {
      cancelled = true;
    };
  }, [code, reactId]);

  if (error) return <p className="blog-diagram-error">{error}</p>;
  if (!svg) return <p className="blog-chart-empty">Nothing to draw yet.</p>;

  return (
    <div
      className="blog-diagram-svg"
      // Mermaid's own SVG output, built from the author's diagram source with
      // securityLevel 'strict' — it escapes label text and strips scripts.
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
