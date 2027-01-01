import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { FrameId, GameSaveSnapshot, PlayerProfile, ProfileCardId } from '../types';
import {
  DEFAULT_GUILD_BLESSINGS,
  DEFAULT_ICE_TOWER,
  DEFAULT_STORE_BUFFS,
  sanitizeSnapshot,
} from '../game/saveSystem';
import { getCurrentQuestDayKey } from '../game/combat';
import {
  CARD_ID_LIST,
  FRAME_ID_LIST,
  createDefaultProfile,
  isValidCustomAvatarDataUrl,
  sanitizeBio,
} from '../data/cosmeticsData';

const SAVES_COLLECTION = 'saves';

function clampSaveInt(value: unknown, min: number, max: number, fallback = min): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function sanitizeCloudProfile(raw?: PlayerProfile): PlayerProfile {
  const def = createDefaultProfile();
  if (!raw) return def;
  const unlockedFrames: FrameId[] = Array.from(
    new Set<FrameId>(
      (['frame_none', ...(Array.isArray(raw.unlockedFrames) ? raw.unlockedFrames : [])]).filter(
        (id): id is FrameId => FRAME_ID_LIST.includes(id as FrameId)
      )
    )
  ).slice(0, 16);
  const unlockedCards: ProfileCardId[] = Array.from(
    new Set<ProfileCardId>(
      (['card_default', ...(Array.isArray(raw.unlockedCards) ? raw.unlockedCards : [])]).filter(
        (id): id is ProfileCardId => CARD_ID_LIST.includes(id as ProfileCardId)
      )
    )
  ).slice(0, 16);
  const equippedFrameId = unlockedFrames.includes(raw.equippedFrameId)
    ? raw.equippedFrameId
    : 'frame_none';
  const equippedCardId = unlockedCards.includes(raw.equippedCardId)
    ? raw.equippedCardId
    : 'card_default';
  const customUrl =
    raw.avatarType === 'custom' && isValidCustomAvatarDataUrl(raw.avatarCustomDataUrl)
      ? raw.avatarCustomDataUrl
      : '';
  const avatarType =
    raw.avatarType === 'blocked' ? 'blocked' : customUrl ? 'custom' : 'hero';

  return {
    bio: sanitizeBio(raw.bio ?? ''),
    avatarType,
    avatarHeroKey: raw.avatarHeroKey || def.avatarHeroKey,
    avatarCustomDataUrl: customUrl,
    equippedFrameId,
    equippedCardId,
    unlockedFrames,
    unlockedCards,
  };
}

function sliceRecord<T>(rec: Record<string, T> | undefined, maxKeys: number): Record<string, T> {
  if (!rec || typeof rec !== 'object') return {};
  const entries = Object.entries(rec).slice(0, maxKeys);
  return Object.fromEntries(entries);
}

function toFirestoreSavePayload(uid: string, snapshot: GameSaveSnapshot) {
  const safe = sanitizeSnapshot(snapshot) ?? snapshot;
  const gb = safe.guildBlessings ?? DEFAULT_GUILD_BLESSINGS;
  return {
    uid,
    version: clampSaveInt(safe.version, 1, 100, 2),
    clientUpdatedAt: clampSaveInt(safe.updatedAt, 0, 9999999999999, Date.now()),
    playerLevel: clampSaveInt(safe.playerLevel, 1, 10000, 1),
    playerXp: clampSaveInt(safe.playerXp, 0, 100000000000, 0),
    rubies: clampSaveInt(safe.rubies, 0, 10000000000, 0),
    diamonds: clampSaveInt(safe.diamonds, 0, 1000000000000, 0),
    gold: clampSaveInt(safe.gold, 0, 1000000000000000, 0),
    snowflakes: clampSaveInt(safe.snowflakes, 0, 10000000000, 0),
    ice: clampSaveInt(safe.ice, 0, 10000000000, 0),
    wave: clampSaveInt(safe.wave, 1, 100000, 1),
    bestWave: clampSaveInt(safe.bestWave, 0, 100000, 0),
    pityEpic: clampSaveInt(safe.pityEpic, 0, 1000, 0),
    pityLegendary: clampSaveInt(safe.pityLegendary, 0, 1000, 0),
    guildLevel: clampSaveInt(safe.guildLevel, 1, 10000, 1),
    guildXp: clampSaveInt(safe.guildXp, 0, 100000000000, 0),
    guildBlessings: {
      atkLv: clampSaveInt(gb.atkLv, 0, 1000, 0),
      goldLv: clampSaveInt(gb.goldLv, 0, 1000, 0),
      critLv: clampSaveInt(gb.critLv, 0, 1000, 0),
    },
    claimedDay: clampSaveInt(safe.claimedDay, 0, 30, 0),
    nextClaimAt: clampSaveInt(safe.nextClaimAt, 0, 9999999999999, 0),
    speed2xUnlocked: safe.speed2xUnlocked === true,
    speed4xUnlocked: safe.speed4xUnlocked === true,
    freeGemNextAt: clampSaveInt(safe.freeGemNextAt ?? 0, 0, 9999999999999, 0),
    heroes: sliceRecord(safe.heroes, 64),
    pets: sliceRecord(safe.pets, 32),
    items: sliceRecord(safe.items, 64),
    questsClaimed: sliceRecord(safe.questsClaimed, 32),
    questProgress: sliceRecord(safe.questProgress, 16),
    profile: sanitizeCloudProfile(safe.profile),
    iceTower: safe.iceTower ?? { ...DEFAULT_ICE_TOWER, claimedChests: [] },
    storeBuffs: safe.storeBuffs ?? { ...DEFAULT_STORE_BUFFS },
    questsResetDate: (safe.questsResetDate ?? getCurrentQuestDayKey()).slice(0, 32),
    achievementsClaimed: sliceRecord(safe.achievementsClaimed, 32),
    guildExpeditions: sliceRecord(safe.guildExpeditions, 16),
  };
}

export async function loadCloudSave(uid: string): Promise<GameSaveSnapshot | null> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || user.uid !== uid) return null;
  const docPath = `${SAVES_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, SAVES_COLLECTION, uid));
    if (!snap.exists()) return null;
    const raw = snap.data();
    return sanitizeSnapshot({
      ...raw,
      updatedAt: typeof raw.clientUpdatedAt === 'number' ? raw.clientUpdatedAt : Date.now(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function saveCloudSave(uid: string, snapshot: GameSaveSnapshot): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || user.uid !== uid) return;
  const docPath = `${SAVES_COLLECTION}/${uid}`;
  const docRef = doc(db, SAVES_COLLECTION, uid);
  const payload = toFirestoreSavePayload(uid, snapshot);

  try {
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { uid: _ignoredUid, ...mutableFields } = payload;
      await updateDoc(docRef, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function deleteCloudSave(uid: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || user.uid !== uid) return;
  const docPath = `${SAVES_COLLECTION}/${uid}`;
  const docRef = doc(db, SAVES_COLLECTION, uid);
  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      await deleteDoc(docRef);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
