import { useState, useEffect } from 'react';
import { saveSection } from '../../../firebase/contentService';
import { useContent } from '../../../contexts/ContentContext';
import type { SectionKey, SiteContent } from '../../../content/types';

export type SectionStatus = 'idle' | 'saving' | 'saved' | 'error';

/**
 * Holds a local draft of one section, saves it, and refreshes the shared content
 * so the public site reflects the edit without a reload.
 */
export function useSectionEditor<K extends SectionKey>(key: K) {
  const { content, refresh } = useContent();
  const [draft, setDraft] = useState<SiteContent[K]>(content[key]);
  const [status, setStatus] = useState<SectionStatus>('idle');

  // Re-seed when the shared content changes underneath us (e.g. after a refresh).
  useEffect(() => {
    setDraft(content[key]);
  }, [content, key]);

  // Accepts an optional override so a caller can save a value derived from
  // `draft` (e.g. sanitized) without a setDraft-then-save race: setDraft is
  // async, so `save` reading `draft` from its closure would still see the
  // pre-sanitized value if both were called in the same handler.
  const save = async (overrideDraft?: SiteContent[K]) => {
    setStatus('saving');
    try {
      await saveSection(key, overrideDraft ?? draft);
      await refresh();
      setStatus('saved');
    } catch (error) {
      console.error('[content] Failed to save section:', key, error);
      setStatus('error');
    }
  };

  return { draft, setDraft, status, save, saving: status === 'saving' };
}
