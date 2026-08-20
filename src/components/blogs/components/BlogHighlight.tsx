import type { ReactNode } from 'react';

export function WhiteBoldHighlight({ children }: { children: ReactNode }) {
  return <strong className="blog-highlight-white">{children}</strong>;
}
export function NormalHighlight({ children }: { children: ReactNode }) {
  return <span className="blog-highlight-normal">{children}</span>;
}
export function CustomColorHighlight({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span className="blog-highlight-color" style={{ color }}>
      {children}
    </span>
  );
}
