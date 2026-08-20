import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { fetchAllContent } from '../firebase/contentService';
import { defaultContent } from '../content/defaults';
import type { SiteContent } from '../content/types';

interface ContentValue {
  content: SiteContent;
  loading: boolean;
  refresh: () => Promise<void>;
}

const ContentCtx = createContext<ContentValue>({
  content: defaultContent,
  loading: false,
  refresh: async () => {},
});

export function ContentProvider({ children }: { children: ReactNode }) {
  // Seeded with the compiled defaults, so the first paint is real content
  // rather than a spinner, and Firestore simply refines it when it arrives.
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const next = await fetchAllContent();
    setContent(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAllContent()
      .then((next) => {
        if (!cancelled) setContent(next);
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
    <ContentCtx.Provider value={{ content, loading, refresh: load }}>
      {children}
    </ContentCtx.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useContent(): ContentValue {
  return useContext(ContentCtx);
}
