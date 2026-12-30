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

export const LEADERBOARD_BOTS: LeaderboardEntry[] = [
  {
    uid: 'bot_shadow_knight',
    displayName: 'ShadowKnight',
    bestWave: 268,
    playerLevel: 102,
    power: 44800000,
    avatarHeroKey: 'archon_blades',
    bio: 'Тёмный клинок зимней цитадели',
    avatarType: 'hero',
    frameId: 'frame_user_vip',
    cardId: 'card_celestial_monarch',
  },
  {
    uid: 'bot_dark_empress',
    displayName: 'DarkEmpress',
    bestWave: 251,
    playerLevel: 98,
    power: 35600000,
    avatarHeroKey: 'ember_empress',
    bio: 'Повелительница затмения',
    avatarType: 'hero',
    frameId: 'frame_user_vip',
    cardId: 'card_vip_emperor',
  },
  {
    uid: 'bot_frost_mage',
    displayName: 'FrostMage',
    bestWave: 232,
    playerLevel: 92,
    power: 26400000,
    avatarHeroKey: 'frost_mage',
    bio: 'Ледяная буря не знает пощады',
    avatarType: 'hero',
    frameId: 'frame_none',
    cardId: 'card_default',
  },
  {
    uid: 'bot_sky_dreamer',
    displayName: 'SkyDreamer',
    bestWave: 215,
    playerLevel: 86,
    power: 21300000,
    avatarHeroKey: 'celestial_seraph',
    bio: 'Крылья рассвета над башней',
    avatarType: 'hero',
    frameId: 'frame_user_vip',
    cardId: 'card_default',
  },
  {
    uid: 'bot_dragon_slayer',
    displayName: 'DragonSlayer',
    bestWave: 198,
    playerLevel: 81,
    power: 16800000,
    avatarHeroKey: 'blood_reaper',
    bio: 'Охотник на драконов севера',
    avatarType: 'hero',
    frameId: 'frame_none',
    cardId: 'card_vip_emperor',
  },
  {
    uid: 'bot_night_rider',
    displayName: 'NightRider',
    bestWave: 184,
    playerLevel: 76,
    power: 13200000,
    avatarHeroKey: 'kunoichi',
    bio: 'Тень, быстрая как метель',
    avatarType: 'hero',
    frameId: 'frame_none',
    cardId: 'card_default',
  },
  {
    uid: 'bot_crimson_soul',
    displayName: 'CrimsonSoul',
    bestWave: 166,
    playerLevel: 71,
    power: 9850000,
    avatarHeroKey: 'ember_wizard',
    bio: 'Багровое пламя не гаснет',
    avatarType: 'hero',
    frameId: 'frame_none',
    cardId: 'card_default',
  },
  {
    uid: 'bot_ice_valkyrie',
    displayName: 'IceValkyrie',
    bestWave: 149,
    playerLevel: 65,
    power: 7420000,
    avatarHeroKey: 'thunder_valkyrie',
    bio: 'Щит и копьё вечной зимы',
    avatarType: 'hero',
    frameId: 'frame_none',
    cardId: 'card_default',
  },
  {
    uid: 'bot_void_ronin',
    displayName: 'VoidRonin',
    bestWave: 132,
    playerLevel: 59,
    power: 5180000,
    avatarHeroKey: 'aurora_ronin',
    bio: 'Путь клинка в тишине снегов',
    avatarType: 'hero',
    frameId: 'frame_none',
    cardId: 'card_default',
  },
  {
    uid: 'bot_solar_archer',
    displayName: 'SolarArcher',
    bestWave: 114,
    playerLevel: 52,
    power: 3640000,
    avatarHeroKey: 'storm_archer',
    bio: 'Точный выстрел сквозь вьюгу',
    avatarType: 'hero',
    frameId: 'frame_none',
    cardId: 'card_default',
  },
  {
    uid: 'bot_abyss_paladin',
    displayName: 'AbyssPaladin',
    bestWave: 96,
    playerLevel: 44,
    power: 2290000,
    avatarHeroKey: 'ice_paladin',
    bio: 'Страж северного ордена',
    avatarType: 'hero',
    frameId: 'frame_none',
    cardId: 'card_default',
  },
  {
    uid: 'bot_luna_witch',
    displayName: 'LunaWitch',
    bestWave: 78,
    playerLevel: 36,
    power: 1420000,
    avatarHeroKey: 'xmas_frost_queen',
    bio: 'Магия лунного снега',
    avatarType: 'hero',
    frameId: 'frame_none',
    cardId: 'card_default',
  },
  {
    uid: 'bot_storm_kitsune',
    displayName: 'StormKitsune',
    bestWave: 58,
    playerLevel: 28,
    power: 760000,
    avatarHeroKey: 'xmas_snow_vixen',
    bio: 'Лисица зимних штормов',
    avatarType: 'hero',
    frameId: 'frame_none',
    cardId: 'card_default',
  },
  {
    uid: 'bot_ember_king',
    displayName: 'EmberKing',
    bestWave: 42,
    playerLevel: 21,
    power: 380000,
    avatarHeroKey: 'captain',
    bio: 'Впереди только победа!',
    avatarType: 'hero',
    frameId: 'frame_none',
    cardId: 'card_default',
  },
];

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
  for (const bot of LEADERBOARD_BOTS) {
    byUid.set(bot.uid, bot);
  }
  for (const real of realEntries) {
    byUid.set(real.uid, real);
  }
  if (currentPlayer) {
    byUid.set(currentPlayer.uid, currentPlayer);
  }
  return sortLeaderboardEntries(Array.from(byUid.values())).slice(0, LEADERBOARD_MAX_RANK);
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
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}
