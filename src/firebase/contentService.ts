import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './config';
import { defaultContent } from '../content/defaults';
import { guardSection } from '../content/guards';
import { SECTION_KEYS, type SectionKey, type SiteContent } from '../content/types';

export interface ContentFetchResult {
  content: SiteContent;
  /**
   * Sections whose read threw, and whose `content` entry is therefore a compiled
   * default standing in for data we could not see — as opposed to a default that
   * genuinely reflects "no document written yet". Callers that write content back
   * must not treat a degraded section's value as the owner's stored data.
   */
  degraded: SectionKey[];
}

/**
 * Reads every content section. With no Firestore configured this resolves to the
 * compiled defaults without making a network call, preserving the site's
 * works-without-Firebase property.
 *
 * A single section failing to load falls back to its default rather than failing
 * the whole page — losing one section's edits is better than a blank site. The
 * failure is reported in `degraded` so callers can tell a fallback apart from a
 * real read; the returned `content` is identical either way, which keeps the
 * public site's render path unchanged.
 */
export async function fetchAllContent(): Promise<ContentFetchResult> {
  if (!db) return { content: defaultContent, degraded: [] };

  const degraded: SectionKey[] = [];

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
        degraded.push(key);
        return [key, defaultContent[key]] as const;
      }
    }),
  );

  return { content: Object.fromEntries(entries) as unknown as SiteContent, degraded };
}

/** Writes one section. Throws when Firestore is unconfigured — the admin is unreachable in that state anyway. */
export async function saveSection<K extends SectionKey>(
  key: K,
  value: SiteContent[K],
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  await setDoc(doc(db, 'content', key), { ...value, updatedAt: serverTimestamp() });
}
