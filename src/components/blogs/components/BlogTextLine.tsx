import type { ReactNode } from 'react';

export function BlogTextLine({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="blog-text-line">
      <span aria-hidden="true">{icon}</span> <span>{children}</span>
    </div>
  );
}
