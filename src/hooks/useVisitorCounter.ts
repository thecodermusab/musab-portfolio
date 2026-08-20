import { useEffect, useState } from 'react';
import { incrementAndGetVisitorCount } from '../firebase/visitorService';

export function useVisitorCounter() {
  const [visitorCount, setVisitorCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    incrementAndGetVisitorCount()
      .then((count) => {
        if (!cancelled) setVisitorCount(count);
      })
      .catch(() => {
        // Counter is non-essential: on any Firestore failure (denied rules,
        // offline, quota) leave the count unset rather than surfacing an
        // unhandled rejection.
        if (!cancelled) setVisitorCount(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { visitorCount, loading };
}
