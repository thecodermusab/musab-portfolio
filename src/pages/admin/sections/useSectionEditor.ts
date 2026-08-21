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
  const { content, loading, degraded, refresh } = useContent();
  const [draft, setDraftState] = useState<SiteContent[K]>(content[key]);
  const [status, setStatus] = useState<SectionStatus>('idle');

  const sectionDegraded = degraded.includes(key);

  // `status` describes the last write, so it goes stale the moment the draft
  // moves on: without this, "Saved." sits under a form full of unsaved edits.
  // The re-seed effect below deliberately uses the raw setter instead, since the
  // refresh that follows a successful save would otherwise clear "Saved."
  // immediately.
  const setDraft = (next: SiteContent[K]) => {
    setDraftState(next);
    setStatus((s) => (s === 'saved' || s === 'error' ? 'idle' : s));
  };

  // Re-seed when the shared content changes underneath us (e.g. after a refresh).
  useEffect(() => {
    // ...unless this section's last read failed. `content[key]` is then a
    // compiled default standing in for content we could not read, and seeding
    // the draft from it would silently replace what the owner is looking at
    // with defaults — which the next Save would then write over their real data.
    // Keeping the existing draft leaves their own edits under the Save button.
    if (sectionDegraded) return;
    setDraftState(content[key]);
  }, [content, key, sectionDegraded]);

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

  // Disabled while saving, and while the initial fetch is still in flight:
  // RequireAuth releases as soon as auth resolves (often a fast local read), so
  // without this the form is typable during the fetch and everything typed is
  // destroyed by the re-seed above when the documents land.
  return {
    draft,
    setDraft,
    status,
    save,
    saveWith,
    disabled: status === 'saving' || loading,
  };
}
