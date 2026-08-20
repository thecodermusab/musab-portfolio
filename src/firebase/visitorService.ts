import { doc, getDoc, setDoc, increment } from 'firebase/firestore';
import { db } from './config';

const VISITOR_DOC = 'stats/visitorCount';

export async function incrementAndGetVisitorCount(): Promise<number | null> {
  if (!db) return null;
  const ref = doc(db, VISITOR_DOC);
  // setDoc with merge + increment is create-or-increment in a single atomic op,
  // avoiding the read-modify-write race two simultaneous first visitors would hit.
  await setDoc(ref, { count: increment(1) }, { merge: true });
  const snap = await getDoc(ref);
  return (snap.data()?.count as number) ?? null;
}
