import { defaultContent } from '../content/defaults';
import type { SiteContent } from '../content/types';

interface ContentValue {
  content: SiteContent;
}

/**
 * Site content, read straight from the compiled files in `src/data/`.
 *
 * There is deliberately no provider and no fetch here. Content used to be
 * mirrored in Firestore and overridden at runtime from /admin, which meant a
 * section edited on GitHub silently stopped appearing once it had been saved in
 * the admin — two sources of truth, with the invisible one winning. The repo is
 * now the only source: edit a file, push, and the change is live.
 *
 * Kept as a function named `useContent` so its ten call sites read unchanged.
 * It holds no state, so it is safe to call anywhere.
 */
export function useContent(): ContentValue {
  return { content: defaultContent };
}
