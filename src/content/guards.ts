import type { SectionKey, SiteContent } from './types';
import { defaultContent } from './defaults';

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isArrayOfRecords(v: unknown): boolean {
  return Array.isArray(v) && v.every(isRecord);
}

const validators: { [K in SectionKey]: (v: Record<string, unknown>) => boolean } = {
  profile: (v) => typeof v.name === 'string' && Array.isArray(v.bioLines),
  socialLinks: (v) => isArrayOfRecords(v.items),
  skills: (v) => isArrayOfRecords(v.technologies) && isArrayOfRecords(v.tools),
  projects: (v) => isArrayOfRecords(v.featured) && isArrayOfRecords(v.additional),
  experience: (v) => isArrayOfRecords(v.items),
  uses: (v) => isArrayOfRecords(v.categories),
  featuredSocials: (v) => isArrayOfRecords(v.items),
};

/**
 * Merges a Firestore document over its compiled default.
 *
 * The merge is shallow, so the "a newly added field reads as its default on
 * older documents" guarantee holds at depth 1 only. That makes it useful for
 * `profile`, whose fields sit at the top level. For the other five sections it
 * is effectively vacuous: everything lives inside an array (`items`,
 * `technologies`/`tools`, `featured`/`additional`, `categories`) that a stored
 * document replaces wholesale, so a field added inside those array elements
 * reads as `undefined` on documents written before it existed, not as its
 * default. Note also that the validators check container shape only — they
 * never inspect an element's fields.
 *
 * Returns the default untouched if the document is missing or fails its guard.
 */
export function guardSection<K extends SectionKey>(key: K, raw: unknown): SiteContent[K] {
  const fallback = defaultContent[key];
  if (!isRecord(raw) || !validators[key](raw)) return fallback;
  return { ...fallback, ...(raw as object) } as SiteContent[K];
}
