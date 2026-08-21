import type { ReactNode } from 'react';
import './SectionTitle.css';

interface SectionTitleProps {
  children: ReactNode;
  /** Element for the title text. Defaults to a non-heading span so section
   *  titles on the home page don't compete with the hero's h1. Standalone
   *  pages pass "h1" to give the route a real top-level heading. */
  as?: 'h1' | 'h2' | 'span';
}

function SectionTitle({ children, as: Tag = 'span' }: SectionTitleProps) {
  return (
    <div className="section-title">
      {/* Four separate elements rather than ::before/::after — a single element
          offers only two pseudo-elements, and all four marks are decorative. */}
      <span className="corner top left" aria-hidden="true" />
      <span className="corner top right" aria-hidden="true" />
      <span className="corner bottom left" aria-hidden="true" />
      <span className="corner bottom right" aria-hidden="true" />
      <Tag className="section-title-text">{children}</Tag>
    </div>
  );
}

export default SectionTitle;
