import { doc, getDoc, setDoc, increment, updateDoc } from 'firebase/firestore';
import { db } from './config';

const VISITOR_DOC = 'stats/visitorCount';

export async function incrementAndGetVisitorCount(): Promise<number | null> {
  if (!db) return null;
  const ref = doc(db, VISITOR_DOC);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { count: 1 });
    return 1;
  }
  await updateDoc(ref, { count: increment(1) });
  const updated = await getDoc(ref);
  return (updated.data()?.count as number) ?? null;
}
