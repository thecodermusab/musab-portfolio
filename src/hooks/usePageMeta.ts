import { useEffect } from 'react';

/** Sets the document title, meta description, and canonical URL for a route.
 *  One index.html serves every route, so without this each page would inherit
 *  the homepage's canonical and de-index itself against our own sitemap.
 *
 *  Deliberately does NOT touch the og:* / twitter:* tags: social crawlers do not
 *  execute JavaScript, so per-route updates to them would never be seen by the
 *  scrapers they exist for. The static tags in index.html describe the site as a
 *  whole, which is the honest thing for a crawler to read. Please don't "fix" this.
 */
export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title;

    if (description) {
      const el = document.querySelector('meta[name="description"]');
      if (el) el.setAttribute('content', description);
    }

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical)
      canonical.setAttribute('href', window.location.origin + window.location.pathname);
  }, [title, description]);
}
