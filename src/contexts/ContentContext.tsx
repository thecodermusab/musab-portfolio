import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { fetchAllContent } from '../firebase/contentService';
import { defaultContent } from '../content/defaults';
import type { SectionKey, SiteContent } from '../content/types';

interface ContentValue {
  content: SiteContent;
  loading: boolean;
  /** Sections whose last read failed, so their `content` entry is a stand-in
   *  default rather than the owner's stored data. See `fetchAllContent`. */
  degraded: SectionKey[];
  refresh: () => Promise<void>;
}

// Module-level constant so the empty case keeps a stable identity across renders
// and doesn't retrigger effects that depend on it.
const NONE_DEGRADED: SectionKey[] = [];

const ContentCtx = createContext<ContentValue>({
  content: defaultContent,
  loading: false,
  degraded: NONE_DEGRADED,
  refresh: async () => {},
});

export function ContentProvider({ children }: { children: ReactNode }) {
  // Seeded with the compiled defaults, so the first paint is real content
  // rather than a spinner, and Firestore simply refines it when it arrives.
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [degraded, setDegraded] = useState<SectionKey[]>(NONE_DEGRADED);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const next = await fetchAllContent();
    setContent(next.content);
    setDegraded(next.degraded.length > 0 ? next.degraded : NONE_DEGRADED);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAllContent()
      .then((next) => {
        if (cancelled) return;
        setContent(next.content);
        setDegraded(next.degraded.length > 0 ? next.degraded : NONE_DEGRADED);
      })
      .catch(() => {
        /* Defaults are already in state; a fetch failure leaves them in place. */
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ContentCtx.Provider value={{ content, loading, degraded, refresh: load }}>
      {children}
    </ContentCtx.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useContent(): ContentValue {
  return useContext(ContentCtx);
}
