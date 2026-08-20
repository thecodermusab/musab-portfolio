import type { ReactNode } from 'react';

export function BlogOrderedList({ items }: { items: ReactNode[] }) {
  return (
    <ol className="blog-list">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ol>
  );
}

export function BlogUnorderedList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="blog-list">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
