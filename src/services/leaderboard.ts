import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { HeroSpriteKey } from '../types';

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  bestWave: number;
  playerLevel: number;
  power: number;
  avatarHeroKey: HeroSpriteKey;
}

const LEADERBOARD_PATH = 'leaderboard';

export function sanitizeDisplayName(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 24);
  return cleaned.length >= 2 ? cleaned : 'Игрок';
}

export async function fetchLeaderboard(maxItems = 25): Promise<LeaderboardEntry[]> {
  try {
    const q = query(
      collection(db, LEADERBOARD_PATH),
      where('bestWave', '>=', 1),
      orderBy('bestWave', 'desc'),
      limit(Math.min(50, Math.max(1, maxItems)))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid ?? d.id),
        displayName: String(data.displayName ?? 'Игрок'),
        bestWave: Number(data.bestWave ?? 1),
        playerLevel: Number(data.playerLevel ?? 1),
        power: Number(data.power ?? 0),
        avatarHeroKey: (data.avatarHeroKey as HeroSpriteKey) ?? 'aurora_ronin',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, LEADERBOARD_PATH);
  }
}

export async function publishPlayerScore(payload: {
  displayName: string;
  bestWave: number;
  playerLevel: number;
  power: number;
  avatarHeroKey: HeroSpriteKey;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }
  if (!user.emailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }
  const uid = user.uid;
  const docPath = `${LEADERBOARD_PATH}/${uid}`;
  const docRef = doc(db, LEADERBOARD_PATH, uid);

  const safeName = sanitizeDisplayName(payload.displayName);
  const safeWave = Math.max(1, Math.min(10000, Math.round(payload.bestWave)));
  const safeLevel = Math.max(1, Math.min(1000, Math.round(payload.playerLevel)));
  const safePower = Math.max(0, Math.min(100000000, Math.round(payload.power)));

  try {
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      await setDoc(docRef, {
        uid,
        displayName: safeName,
        bestWave: safeWave,
        playerLevel: safeLevel,
        power: safePower,
        avatarHeroKey: payload.avatarHeroKey,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const prev = existingSnap.data();
      await updateDoc(docRef, {
        displayName: safeName,
        bestWave: Math.max(Number(prev.bestWave ?? 1), safeWave),
        playerLevel: Math.max(Number(prev.playerLevel ?? 1), safeLevel),
        power: Math.max(Number(prev.power ?? 0), safePower),
        avatarHeroKey: payload.avatarHeroKey,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}
