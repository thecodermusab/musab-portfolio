import type { ReactNode } from 'react';
import './SectionTitle.css';

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div className="section-title">
      <span>{children}</span>
    </div>
  );
}

export default SectionTitle;
