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

export interface LeaderboardSnapshot {
  cycleId: number;
  fetchedAt: number;
  entries: LeaderboardEntry[];
}

const LEADERBOARD_PATH = 'leaderboard';
export const LEADERBOARD_MAX_RANK = 300;
export const LEADERBOARD_CYCLE_MS = 2 * 60 * 60 * 1000; // 2 hours
const SNAPSHOT_STORAGE_KEY = 'pac_leaderboard_snapshot_v1';

export function getLeaderboardCycleId(nowMs = Date.now()): number {
  return Math.floor(nowMs / LEADERBOARD_CYCLE_MS);
}

export function getNextLeaderboardResetAt(nowMs = Date.now()): number {
  return (getLeaderboardCycleId(nowMs) + 1) * LEADERBOARD_CYCLE_MS;
}

export function sortLeaderboardEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.bestWave !== a.bestWave) return b.bestWave - a.bestWave;
    if (b.power !== a.power) return b.power - a.power;
    return b.playerLevel - a.playerLevel;
  });
}

export function loadCachedLeaderboardSnapshot(nowMs = Date.now()): LeaderboardSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SNAPSHOT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LeaderboardSnapshot>;
    if (
      typeof parsed.cycleId !== 'number' ||
      parsed.cycleId !== getLeaderboardCycleId(nowMs) ||
      !Array.isArray(parsed.entries)
    ) {
      return null;
    }
    return {
      cycleId: parsed.cycleId,
      fetchedAt: typeof parsed.fetchedAt === 'number' ? parsed.fetchedAt : nowMs,
      entries: parsed.entries,
    };
  } catch {
    return null;
  }
}

export function saveCachedLeaderboardSnapshot(snapshot: LeaderboardSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

export function sanitizeDisplayName(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 24);
  return cleaned.length >= 2 ? cleaned : 'Игрок';
}

export async function fetchLeaderboard(maxItems = LEADERBOARD_MAX_RANK): Promise<LeaderboardEntry[]> {
  try {
    const q = query(
      collection(db, LEADERBOARD_PATH),
      where('bestWave', '>=', 1),
      orderBy('bestWave', 'desc'),
      limit(Math.min(LEADERBOARD_MAX_RANK, Math.max(1, maxItems)))
    );
    const snap = await getDocs(q);
    const list: LeaderboardEntry[] = snap.docs.map((d) => {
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
    return sortLeaderboardEntries(list);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, LEADERBOARD_PATH);
  }
}

export async function getLeaderboardSnapshot(forceRefresh = false): Promise<LeaderboardSnapshot> {
  const now = Date.now();
  const cycleId = getLeaderboardCycleId(now);
  if (!forceRefresh) {
    const cached = loadCachedLeaderboardSnapshot(now);
    if (cached && cached.entries.length > 0) {
      return cached;
    }
  }
  const entries = await fetchLeaderboard(LEADERBOARD_MAX_RANK);
  const snapshot: LeaderboardSnapshot = {
    cycleId,
    fetchedAt: now,
    entries,
  };
  saveCachedLeaderboardSnapshot(snapshot);
  return snapshot;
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
