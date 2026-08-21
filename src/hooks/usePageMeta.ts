import { useEffect } from 'react';

/** Sets the document title, meta description, and canonical URL for a route,
 *  and optionally a `noindex` robots meta for routes that must stay out of
 *  search results (the admin sign-in form and the admin itself).
 *  One index.html serves every route, so without this each page would inherit
 *  the homepage's canonical and de-index itself against our own sitemap.
 *
 *  Deliberately does NOT touch the og:* / twitter:* tags: social crawlers do not
 *  execute JavaScript, so per-route updates to them would never be seen by the
 *  scrapers they exist for. The static tags in index.html describe the site as a
 *  whole, which is the honest thing for a crawler to read. Please don't "fix" this.
 */
export function usePageMeta(title: string, description?: string, noindex = false) {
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

  // Added and removed rather than toggled, so leaving the route always takes the
  // tag with it — index.html ships no static robots meta, so absence is the
  // default and there is nothing to restore.
  useEffect(() => {
    if (!noindex) return;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [noindex]);
}
