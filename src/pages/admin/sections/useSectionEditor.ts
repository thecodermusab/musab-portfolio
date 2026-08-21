import { useState, useEffect } from 'react';
import { saveSection } from '../../../firebase/contentService';
import { useContent } from '../../../contexts/ContentContext';
import type { SectionKey, SiteContent } from '../../../content/types';

/**
 * Holds a local draft of one section, saves it, and refreshes the shared content
 * so the public site reflects the edit without a reload.
 */
export function useSectionEditor<K extends SectionKey>(key: K) {
  const { content, refresh } = useContent();
  const [draft, setDraft] = useState<SiteContent[K]>(content[key]);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  // Re-seed when the shared content changes underneath us (e.g. after a refresh).
  useEffect(() => {
    setDraft(content[key]);
  }, [content, key]);

  const save = async () => {
    setStatus('saving');
    try {
      await saveSection(key, draft);
      await refresh();
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  };

  return { draft, setDraft, status, save, saving: status === 'saving' };
}
