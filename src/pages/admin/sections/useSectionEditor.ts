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

  // Saves an explicitly supplied value. Editors that sanitize their draft before
  // writing (e.g. splitting a textarea into lines) call this — passing the value
  // directly avoids a setDraft-then-save race, since setDraft is async and a
  // `save` reading `draft` from its closure would still see the pre-sanitized value.
  const saveWith = async (value: SiteContent[K]) => {
    setStatus('saving');
    try {
      await saveSection(key, value);
      await refresh();
      setStatus('saved');
    } catch (error) {
      console.error('[content] Failed to save section:', key, error);
      setStatus('error');
    }
  };

  // Saves the current draft as-is. Takes no arguments, so it is safe to pass
  // straight to an onClick without React's event becoming the payload.
  const save = () => saveWith(draft);

  return { draft, setDraft, status, save, saveWith, saving: status === 'saving' };
}
