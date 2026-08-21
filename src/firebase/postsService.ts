import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from './config';
import type { BlogPost } from '../data/blogBlocks';

const POSTS = 'posts';

function isPost(v: unknown): v is BlogPost {
  if (typeof v !== 'object' || v === null) return false;
  const p = v as Record<string, unknown>;
  return typeof p.slug === 'string' && typeof p.title === 'string' && Array.isArray(p.blocks);
}

/**
 * Published posts, for the public /blogs list.
 *
 * Filters on the server rather than fetching everything and hiding drafts in
 * the browser — a client-side filter still ships the draft's text to anyone who
 * opens devtools. The rules enforce the same thing independently.
 */
export async function fetchPublishedPosts(): Promise<BlogPost[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, POSTS), where('published', '==', true)));
  return snap.docs.map((d) => d.data()).filter(isPost);
}

/** Every post including drafts. Only the signed-in owner can read this. */
export async function fetchAllPosts(): Promise<BlogPost[]> {
  if (!db) return [];
  const snap = await getDocs(collection(db, POSTS));
  return snap.docs.map((d) => d.data()).filter(isPost);
}

export async function fetchPost(slug: string): Promise<BlogPost | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, POSTS, slug));
  const data = snap.data();
  return isPost(data) ? data : null;
}

export async function savePost(post: BlogPost): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  // Normalised here, not only when the field was left blank. A hand-typed slug
  // with spaces produced a document id that no URL could ever resolve.
  const slug = toSlug(post.slug || post.title);
  if (!slug) throw new Error('A post needs a title or a slug.');
  await setDoc(doc(db, POSTS, slug), { ...post, slug, updatedAt: serverTimestamp() });
}

export async function deletePost(slug: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  await deleteDoc(doc(db, POSTS, slug));
}

/**
 * A URL-safe slug. The slug is the document id, so it cannot contain a slash —
 * that would silently create a subcollection path rather than the document the
 * caller meant.
 */
export function toSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
