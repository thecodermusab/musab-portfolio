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
};

/**
 * Merges a Firestore document over its compiled default.
 *
 * Merging per top-level field (rather than replacing wholesale) means a field
 * added to the schema later reads as its default on documents written before it
 * existed, instead of `undefined`.
 *
 * Returns the default untouched if the document is missing or fails its guard.
 */
export function guardSection<K extends SectionKey>(key: K, raw: unknown): SiteContent[K] {
  const fallback = defaultContent[key];
  if (!isRecord(raw) || !validators[key](raw)) return fallback;
  return { ...fallback, ...(raw as object) } as SiteContent[K];
}
