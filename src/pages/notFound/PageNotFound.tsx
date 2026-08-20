import { Link } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';
import './PageNotFound.css';

function PageNotFound() {
  usePageMeta('Page not found — Musab Moahmed');

  return (
    <main className="not-found">
      <div className="not-found-bg" />
      <div className="not-found-content">
        <h1 className="not-found-code">404</h1>
        <h2 className="not-found-heading">Page not found</h2>
        <p className="not-found-desc">The page you're looking for doesn't exist or has moved.</p>
        <Link to="/" className="not-found-home-link">
          Back to home
        </Link>
      </div>
    </main>
  );
}

export default PageNotFound;
