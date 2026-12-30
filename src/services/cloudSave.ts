import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { GameSaveSnapshot } from '../types';
import {
  DEFAULT_ICE_TOWER,
  DEFAULT_STORE_BUFFS,
  sanitizeSnapshot,
} from '../game/saveSystem';
import { getCurrentQuestDayKey } from '../game/combat';
import { createDefaultProfile } from '../data/cosmeticsData';

const SAVES_COLLECTION = 'saves';

function toFirestoreSavePayload(uid: string, snapshot: GameSaveSnapshot) {
  return {
    uid,
    version: Math.max(1, Math.round(snapshot.version)),
    clientUpdatedAt: Math.max(0, Math.round(snapshot.updatedAt)),
    playerLevel: Math.max(1, Math.round(snapshot.playerLevel)),
    playerXp: Math.max(0, Math.round(snapshot.playerXp)),
    rubies: Math.max(0, Math.round(snapshot.rubies)),
    diamonds: Math.max(0, Math.round(snapshot.diamonds)),
    gold: Math.max(0, Math.round(snapshot.gold)),
    snowflakes: Math.max(0, Math.round(snapshot.snowflakes)),
    ice: Math.max(0, Math.round(snapshot.ice)),
    wave: Math.max(1, Math.round(snapshot.wave)),
    bestWave: Math.max(0, Math.round(snapshot.bestWave)),
    pityEpic: Math.max(0, Math.round(snapshot.pityEpic)),
    pityLegendary: Math.max(0, Math.round(snapshot.pityLegendary)),
    guildLevel: Math.max(1, Math.round(snapshot.guildLevel)),
    guildXp: Math.max(0, Math.round(snapshot.guildXp)),
    claimedDay: Math.max(0, Math.round(snapshot.claimedDay)),
    nextClaimAt: Math.max(0, Math.round(snapshot.nextClaimAt)),
    speed2xUnlocked: snapshot.speed2xUnlocked === true,
    speed4xUnlocked: snapshot.speed4xUnlocked === true,
    freeGemNextAt: Math.max(0, Math.round(snapshot.freeGemNextAt ?? 0)),
    heroes: snapshot.heroes,
    pets: snapshot.pets,
    items: snapshot.items,
    questsClaimed: snapshot.questsClaimed,
    questProgress: snapshot.questProgress,
    profile: snapshot.profile ?? createDefaultProfile(),
    iceTower: snapshot.iceTower ?? { ...DEFAULT_ICE_TOWER, claimedChests: [] },
    storeBuffs: snapshot.storeBuffs ?? { ...DEFAULT_STORE_BUFFS },
    questsResetDate: snapshot.questsResetDate ?? getCurrentQuestDayKey(),
    achievementsClaimed: snapshot.achievementsClaimed ?? {},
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
