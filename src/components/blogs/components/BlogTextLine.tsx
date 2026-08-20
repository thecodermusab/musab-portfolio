import type { ReactNode } from 'react';

export function BlogTextLine({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="blog-text-line">
      {icon} <span>{children}</span>
    </div>
  );
}
