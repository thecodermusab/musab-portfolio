import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { HiArrowLeft } from 'react-icons/hi2';
import '../blogs/components/blog-components.css';
import './BlogLayoutContainer.css';

function BlogLayoutContainer({ children }: { children: ReactNode }) {
  return (
    <article className="blog-layout container">
      {children}
      <Link to="/blogs" className="blog-back-link">
        <HiArrowLeft /> Back to all posts
      </Link>
    </article>
  );
}

export default BlogLayoutContainer;
