import type { AnyBlock } from '../blog/types';

/**
 * A blog post.
 *
 * Blocks are registry blocks — `{ id, type, data, settings }`. The earlier
 * hand-written union and its switch-based editor are gone: two block systems
 * meant the picker could insert a type the editor could not render, which is
 * exactly what happened.
 */
export interface BlogPost {
  slug: string;
  title: string;
  desc: string;
  /** Drafts are hidden from /blogs and denied to the public by the rules, not
   *  merely filtered in the browser. */
  published: boolean;
  blocks: AnyBlock[];
}
