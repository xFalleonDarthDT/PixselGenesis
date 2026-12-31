import {
  collection,
  deleteDoc,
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
import {
  AvatarType,
  FrameId,
  HeroSpriteKey,
  ProfileCardId,
} from '../types';
import {
  CARD_ID_LIST,
  FRAME_ID_LIST,
  isValidCustomAvatarDataUrl,
  sanitizeBio,
} from '../data/cosmeticsData';

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  bestWave: number;
  playerLevel: number;
  power: number;
  avatarHeroKey: HeroSpriteKey;
  bio?: string;
  avatarType?: AvatarType;
  avatarCustomDataUrl?: string;
  frameId?: FrameId;
  cardId?: ProfileCardId;
}

export interface LeaderboardSnapshot {
  cycleId: number;
  fetchedAt: number;
  entries: LeaderboardEntry[];
}

export const OWNER_ADMIN_EMAIL = 'xdarthwaider@gmail.com';
export function isOwnerAdmin(email?: string | null): boolean {
  return (email ?? '').trim().toLowerCase() === OWNER_ADMIN_EMAIL;
}

const LEADERBOARD_PATH = 'leaderboard';
export const LEADERBOARD_MAX_RANK = 300;
export const LEADERBOARD_CYCLE_MS = 2 * 60 * 60 * 1000; // 2 hours
export const SNAPSHOT_CACHE_TTL_MS = 20 * 1000; // 20 seconds fresh window so newly verified mobile/PC players appear immediately
const SNAPSHOT_STORAGE_KEY = 'pac_leaderboard_snapshot_v1';

export function getLeaderboardCycleId(nowMs = Date.now()): number {
  return Math.floor(nowMs / LEADERBOARD_CYCLE_MS);
}

export function getNextLeaderboardResetAt(nowMs = Date.now()): number {
  return (getLeaderboardCycleId(nowMs) + 1) * LEADERBOARD_CYCLE_MS;
}

export const LEADERBOARD_BOTS: LeaderboardEntry[] = [];

export function sortLeaderboardEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.bestWave !== a.bestWave) return b.bestWave - a.bestWave;
    if (b.power !== a.power) return b.power - a.power;
    return b.playerLevel - a.playerLevel;
  });
}

export function mergeLeaderboardWithBots(
  realEntries: LeaderboardEntry[],
  currentPlayer?: LeaderboardEntry | null
): LeaderboardEntry[] {
  const byUid = new Map<string, LeaderboardEntry>();
  for (const real of realEntries) {
    byUid.set(real.uid, real);
  }
  if (currentPlayer) {
    byUid.set(currentPlayer.uid, currentPlayer);
  }
  return sortLeaderboardEntries(Array.from(byUid.values())).slice(0, LEADERBOARD_MAX_RANK);
}

export function invalidateLeaderboardCache(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SNAPSHOT_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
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
      typeof parsed.fetchedAt !== 'number' ||
      !Number.isFinite(parsed.fetchedAt) ||
      nowMs - parsed.fetchedAt > SNAPSHOT_CACHE_TTL_MS ||
      !Array.isArray(parsed.entries)
    ) {
      return null;
    }
    return {
      cycleId: parsed.cycleId,
      fetchedAt: parsed.fetchedAt,
      entries: parsed.entries.filter((entry) => {
        const name = String(entry.displayName ?? '').toLowerCase();
        return (
          !name.includes('falleondarth') &&
          !name.includes('darthwaider') &&
          entry.uid !== 'xdarthwaider'
        );
      }),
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
    const list: LeaderboardEntry[] = snap.docs
      .map((d) => {
        const data = d.data();
        const rawAvatarType = data.avatarType;
        const avatarType: AvatarType =
          rawAvatarType === 'custom' || rawAvatarType === 'blocked' ? rawAvatarType : 'hero';
        const customUrl =
          avatarType === 'custom' && isValidCustomAvatarDataUrl(data.avatarCustomDataUrl)
            ? data.avatarCustomDataUrl
            : '';
        return {
          uid: String(data.uid ?? d.id),
          displayName: String(data.displayName ?? 'Игрок'),
          bestWave: Number(data.bestWave ?? 1),
          playerLevel: Number(data.playerLevel ?? 1),
          power: Number(data.power ?? 0),
          avatarHeroKey: (data.avatarHeroKey as HeroSpriteKey) ?? 'aurora_ronin',
          bio: typeof data.bio === 'string' ? sanitizeBio(data.bio) : '',
          avatarType: avatarType === 'custom' && !customUrl ? 'hero' : avatarType,
          avatarCustomDataUrl: customUrl,
          frameId: FRAME_ID_LIST.includes(data.frameId as FrameId) ? (data.frameId as FrameId) : 'frame_none',
          cardId: CARD_ID_LIST.includes(data.cardId as ProfileCardId) ? (data.cardId as ProfileCardId) : 'card_default',
        };
      })
      .filter((entry) => {
        const name = entry.displayName.toLowerCase();
        return (
          !name.includes('falleondarth') &&
          !name.includes('darthwaider') &&
          entry.uid !== 'xdarthwaider'
        );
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

export async function deleteLeaderboardEntry(uid: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || user.uid !== uid) return;
  const docPath = `${LEADERBOARD_PATH}/${uid}`;
  const docRef = doc(db, LEADERBOARD_PATH, uid);
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await deleteDoc(docRef);
      invalidateLeaderboardCache();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function publishPlayerScore(payload: {
  displayName: string;
  bestWave: number;
  playerLevel: number;
  power: number;
  avatarHeroKey: HeroSpriteKey;
  bio?: string;
  avatarType?: AvatarType;
  avatarCustomDataUrl?: string;
  frameId?: FrameId;
  cardId?: ProfileCardId;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }
  if (!user.emailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }
  // Never publish the owner account to the public leaderboard
  if (isOwnerAdmin(user.email)) {
    return;
  }
  const uid = user.uid;
  const docPath = `${LEADERBOARD_PATH}/${uid}`;
  const docRef = doc(db, LEADERBOARD_PATH, uid);

  const safeName = sanitizeDisplayName(payload.displayName);
  const safeWave = Math.max(1, Math.min(10000, Math.round(payload.bestWave)));
  const safeLevel = Math.max(1, Math.min(1000, Math.round(payload.playerLevel)));
  const safePower = Math.max(0, Math.min(1000000000000, Math.round(payload.power)));
  const safeBio = sanitizeBio(payload.bio ?? '');
  const rawAvatarType = payload.avatarType;
  const safeCustomUrl =
    rawAvatarType === 'custom' && isValidCustomAvatarDataUrl(payload.avatarCustomDataUrl)
      ? payload.avatarCustomDataUrl
      : '';
  const safeAvatarType: AvatarType =
    rawAvatarType === 'blocked' ? 'blocked' : safeCustomUrl ? 'custom' : 'hero';
  const safeFrameId: FrameId = FRAME_ID_LIST.includes(payload.frameId as FrameId)
    ? (payload.frameId as FrameId)
    : 'frame_none';
  const safeCardId: ProfileCardId = CARD_ID_LIST.includes(payload.cardId as ProfileCardId)
    ? (payload.cardId as ProfileCardId)
    : 'card_default';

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
        bio: safeBio,
        avatarType: safeAvatarType,
        avatarCustomDataUrl: safeCustomUrl,
        frameId: safeFrameId,
        cardId: safeCardId,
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
        bio: safeBio,
        avatarType: safeAvatarType,
        avatarCustomDataUrl: safeCustomUrl,
        frameId: safeFrameId,
        cardId: safeCardId,
        updatedAt: serverTimestamp(),
      });
    }
    invalidateLeaderboardCache();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}
