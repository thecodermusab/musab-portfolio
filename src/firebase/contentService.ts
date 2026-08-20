import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './config';
import { defaultContent } from '../content/defaults';
import { guardSection } from '../content/guards';
import { SECTION_KEYS, type SectionKey, type SiteContent } from '../content/types';

/**
 * Reads every content section. With no Firestore configured this resolves to the
 * compiled defaults without making a network call, preserving the site's
 * works-without-Firebase property.
 *
 * A single section failing to load falls back to its default rather than failing
 * the whole page — losing one section's edits is better than a blank site.
 */
export async function fetchAllContent(): Promise<SiteContent> {
  if (!db) return defaultContent;

  const entries = await Promise.all(
    SECTION_KEYS.map(async (key) => {
      try {
        const snap = await getDoc(doc(db!, 'content', key));
        return [key, guardSection(key, snap.exists() ? snap.data() : undefined)] as const;
      } catch (error) {
        // Falling back to the compiled default for this section only. Logged
        // because a silent fallback is very hard to diagnose — a permission-denied
        // from a misconfigured security rule looks identical to "no edits yet".
        console.warn(`[content] Failed to load section "${key}"; using default.`, error);
        return [key, defaultContent[key]] as const;
      }
    }),
  );

  return Object.fromEntries(entries) as unknown as SiteContent;
}

/** Writes one section. Throws when Firestore is unconfigured — the admin is unreachable in that state anyway. */
export async function saveSection<K extends SectionKey>(
  key: K,
  value: SiteContent[K],
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  await setDoc(doc(db, 'content', key), { ...value, updatedAt: serverTimestamp() });
}
