import {
  AvatarType,
  FrameId,
  GameSaveSnapshot,
  GuildBlessings,
  Hero,
  HeroSpriteKey,
  IceTowerState,
  Item,
  Pet,
  PlayerProfile,
  ProfileCardId,
  Quest,
  StoreBuffs,
} from '../types';
import {
  ACCESSORY_POOL,
  INITIAL_HEROES,
  INITIAL_PETS,
  INITIAL_QUESTS,
  WINTER_CALENDAR,
} from '../data/heroesData';
import {
  CARD_ID_LIST,
  FRAME_ID_LIST,
  createDefaultProfile,
  isValidCustomAvatarDataUrl,
  sanitizeBio,
} from '../data/cosmeticsData';
import { ICE_TOWER_MAX_FLOORS, ascendHero, getCurrentQuestDayKey, upgradeHeroStats } from './combat';

export const DEFAULT_ICE_TOWER: IceTowerState = {
  currentFloor: 1,
  bestFloor: 1,
  bonfireLevel: 0,
  thermalBarrierLevel: 0,
  claimedChests: [],
  frostbladeLevel: 0,
  emberHeartLevel: 0,
  iceChaliceLevel: 0,
};

export const DEFAULT_STORE_BUFFS: StoreBuffs = {
  goldBoostOwned: false,
  iceBoostOwned: false,
  atkBoostOwned: false,
};

export const DEFAULT_GUILD_BLESSINGS: GuildBlessings = {
  atkLv: 0,
  goldLv: 0,
  critLv: 0,
};

export const SAVE_STORAGE_KEY = 'pac_winter_full_save_v1';
export const SAVE_BACKUP_KEY = 'pac_winter_full_save_backup_v1';
export const CURRENT_SAVE_VERSION = 2;

export const DEFAULT_QUEST_PROGRESS: Record<Quest['progressKey'], number> = {
  wavesCleared: 0,
  heroesUpgraded: 0,
  summonsDone: 0,
  eventClaimed: 0,
  shaderUsed: 0,
  treesClicked: 0,
  bossesCleared: 0,
  petsUnlocked: 0,
  guildDonated: 0,
};

function clampInt(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

export function restoreHeroFromBase(
  base: Hero,
  saved?: Partial<GameSaveSnapshot['heroes'][string]>
): Hero {
  if (!saved) return base;
  const targetLevel = clampInt(saved.level, base.level, 1, base.maxLevel);
  const targetStars = clampInt(saved.stars, base.stars, base.stars, 6);
  const targetShards = clampInt(saved.shards, base.shards, 0, 100000);

  let rebuilt: Hero = {
    ...base,
    unlocked: typeof saved.unlocked === 'boolean' ? saved.unlocked : base.unlocked,
    inSquad: typeof saved.inSquad === 'boolean' ? saved.inSquad : base.inSquad,
  };

  for (let l = base.level; l < targetLevel; l++) {
    rebuilt = upgradeHeroStats(rebuilt);
  }
  for (let s = base.stars; s < targetStars; s++) {
    rebuilt = ascendHero({ ...rebuilt, shards: 9999 });
  }
  rebuilt.shards = targetShards;
  rebuilt.hp = rebuilt.maxHp;
  if (!rebuilt.unlocked) {
    rebuilt.inSquad = false;
  }
  return rebuilt;
}

export function restoreHeroesFromSave(
  savedMap: GameSaveSnapshot['heroes'],
  baseHeroes: Hero[] = INITIAL_HEROES
): Hero[] {
  const restored = baseHeroes.map((h) => restoreHeroFromBase(h, savedMap[h.id]));
  if (!restored.some((h) => h.unlocked && h.inSquad)) {
    const firstUnlocked = restored.find((h) => h.unlocked);
    if (firstUnlocked) {
      firstUnlocked.inSquad = true;
    }
  }
  return restored;
}

export function restorePetsFromSave(
  savedMap: GameSaveSnapshot['pets'],
  basePets: Pet[] = INITIAL_PETS
): Pet[] {
  return basePets.map((p) => {
    const s = savedMap[p.id];
    if (!s) return p;
    return {
      ...p,
      unlocked: typeof s.unlocked === 'boolean' ? s.unlocked : p.unlocked,
      level: clampInt(s.level, p.level, 1, 100),
      shards: clampInt(s.shards, p.shards, 0, 100000),
    };
  });
}

export function restoreItemsFromSave(
  savedMap: GameSaveSnapshot['items'],
  pool: Array<Omit<Item, 'count' | 'equipped'>> = ACCESSORY_POOL
): Item[] {
  const result: Item[] = [];
  for (const template of pool) {
    const entry = savedMap[template.id];
    if (entry && clampInt(entry.count, 0, 0, 99999) > 0) {
      result.push({
        ...template,
        count: clampInt(entry.count, 1, 1, 99999),
        equipped: Boolean(entry.equipped),
      });
    }
  }
  // Enforce max 3 equipped accessories, keeping highest-rarity items first
  const rarityRank: Record<Item['rarity'], number> = {
    divine: 6,
    mythic: 5,
    legendary: 4,
    epic: 3,
    rare: 2,
    common: 1,
  };
  const equippedSorted = result
    .filter((it) => it.equipped)
    .sort((a, b) => rarityRank[b.rarity] - rarityRank[a.rarity]);
  const allowedIds = new Set(equippedSorted.slice(0, 3).map((it) => it.id));
  return result.map((it) => (it.equipped && !allowedIds.has(it.id) ? { ...it, equipped: false } : it));
}

export function restoreQuestsFromSave(
  claimedMap: Record<string, boolean>,
  baseQuests: Quest[] = INITIAL_QUESTS
): Quest[] {
  return baseQuests.map((q) => ({
    ...q,
    claimed: typeof claimedMap[q.id] === 'boolean' ? claimedMap[q.id] : q.claimed,
  }));
}

export function sanitizeSnapshot(raw: unknown): GameSaveSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const heroes: GameSaveSnapshot['heroes'] = {};
  if (obj.heroes && typeof obj.heroes === 'object') {
    for (const [id, v] of Object.entries(obj.heroes as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const hv = v as Record<string, unknown>;
      heroes[id] = {
        unlocked: Boolean(hv.unlocked),
        inSquad: Boolean(hv.inSquad),
        level: clampInt(hv.level, 1, 1, 200),
        stars: clampInt(hv.stars, 0, 0, 6),
        shards: clampInt(hv.shards, 0, 0, 100000),
      };
    }
  }

  const pets: GameSaveSnapshot['pets'] = {};
  if (obj.pets && typeof obj.pets === 'object') {
    for (const [id, v] of Object.entries(obj.pets as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const pv = v as Record<string, unknown>;
      pets[id] = {
        unlocked: Boolean(pv.unlocked),
        level: clampInt(pv.level, 1, 1, 100),
        shards: clampInt(pv.shards, 0, 0, 100000),
      };
    }
  }

  const items: GameSaveSnapshot['items'] = {};
  if (obj.items && typeof obj.items === 'object') {
    for (const [id, v] of Object.entries(obj.items as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const iv = v as Record<string, unknown>;
      const count = clampInt(iv.count, 0, 0, 99999);
      if (count > 0) {
        items[id] = {
          count,
          equipped: Boolean(iv.equipped),
        };
      }
    }
  }

  const questsClaimed: Record<string, boolean> = {};
  if (obj.questsClaimed && typeof obj.questsClaimed === 'object') {
    for (const [id, v] of Object.entries(obj.questsClaimed as Record<string, unknown>)) {
      if (typeof v === 'boolean') questsClaimed[id] = v;
    }
  }

  const achievementsClaimed: Record<string, boolean> = {};
  if (obj.achievementsClaimed && typeof obj.achievementsClaimed === 'object') {
    for (const [id, v] of Object.entries(obj.achievementsClaimed as Record<string, unknown>)) {
      if (typeof v === 'boolean') achievementsClaimed[id] = v;
    }
  }

  const questProgress: Record<Quest['progressKey'], number> = { ...DEFAULT_QUEST_PROGRESS };
  if (obj.questProgress && typeof obj.questProgress === 'object') {
    const qp = obj.questProgress as Record<string, unknown>;
    (Object.keys(DEFAULT_QUEST_PROGRESS) as Array<Quest['progressKey']>).forEach((k) => {
      questProgress[k] = clampInt(qp[k], 0, 0, 100000000);
    });
  }

  const savedVersion = clampInt(obj.version, 1, 1, 100);
  const baseHeroKeys = new Set(INITIAL_HEROES.map((h) => h.spriteKey));
  const fallbackProfile = createDefaultProfile();
  let profile: PlayerProfile = fallbackProfile;
  if (obj.profile && typeof obj.profile === 'object') {
    const p = obj.profile as Record<string, unknown>;
    const rawAvatarType = p.avatarType;
    const avatarType: AvatarType =
      rawAvatarType === 'custom' || rawAvatarType === 'blocked' ? rawAvatarType : 'hero';
    const avatarHeroKey: HeroSpriteKey =
      typeof p.avatarHeroKey === 'string' && baseHeroKeys.has(p.avatarHeroKey as HeroSpriteKey)
        ? (p.avatarHeroKey as HeroSpriteKey)
        : fallbackProfile.avatarHeroKey;
    const avatarCustomDataUrl =
      avatarType === 'custom' && isValidCustomAvatarDataUrl(p.avatarCustomDataUrl)
        ? p.avatarCustomDataUrl
        : '';

    const unlockedFramesRaw =
      savedVersion >= 2 && Array.isArray(p.unlockedFrames)
        ? p.unlockedFrames.filter((id): id is FrameId => FRAME_ID_LIST.includes(id as FrameId))
        : [];
    const unlockedFrames = Array.from(new Set<FrameId>(['frame_none', ...unlockedFramesRaw]));

    const unlockedCardsRaw =
      savedVersion >= 2 && Array.isArray(p.unlockedCards)
        ? p.unlockedCards.filter((id): id is ProfileCardId => CARD_ID_LIST.includes(id as ProfileCardId))
        : [];
    const unlockedCards = Array.from(new Set<ProfileCardId>(['card_default', ...unlockedCardsRaw]));

    const equippedFrameId: FrameId = unlockedFrames.includes(p.equippedFrameId as FrameId)
      ? (p.equippedFrameId as FrameId)
      : 'frame_none';
    const equippedCardId: ProfileCardId = unlockedCards.includes(p.equippedCardId as ProfileCardId)
      ? (p.equippedCardId as ProfileCardId)
      : 'card_default';

    profile = {
      bio: typeof p.bio === 'string' ? sanitizeBio(p.bio) : '',
      avatarType: avatarType === 'custom' && !avatarCustomDataUrl ? 'hero' : avatarType,
      avatarHeroKey,
      avatarCustomDataUrl,
      equippedFrameId,
      equippedCardId,
      unlockedFrames,
      unlockedCards,
    };
  }

  let iceTower: IceTowerState = { ...DEFAULT_ICE_TOWER, claimedChests: [] };
  if (obj.iceTower && typeof obj.iceTower === 'object') {
    const it = obj.iceTower as Record<string, unknown>;
    const claimedChests = Array.isArray(it.claimedChests)
      ? Array.from(
          new Set(
            it.claimedChests
              .map((v) => clampInt(v, 0, 1, ICE_TOWER_MAX_FLOORS))
              .filter((v) => v >= 5 && v % 5 === 0)
          )
        )
      : [];
    const currentFloor = clampInt(it.currentFloor, 1, 1, ICE_TOWER_MAX_FLOORS);
    const bestFloor = Math.max(currentFloor, clampInt(it.bestFloor, 1, 1, ICE_TOWER_MAX_FLOORS));
    iceTower = {
      currentFloor,
      bestFloor,
      bonfireLevel: clampInt(it.bonfireLevel, 0, 0, 300),
      thermalBarrierLevel: clampInt(it.thermalBarrierLevel, 0, 0, 300),
      claimedChests,
      frostbladeLevel: clampInt(it.frostbladeLevel, 0, 0, 150),
      emberHeartLevel: clampInt(it.emberHeartLevel, 0, 0, 150),
      iceChaliceLevel: clampInt(it.iceChaliceLevel, 0, 0, 150),
    };
  }

  let storeBuffs: StoreBuffs = { ...DEFAULT_STORE_BUFFS };
  if (obj.storeBuffs && typeof obj.storeBuffs === 'object') {
    const sb = obj.storeBuffs as Record<string, unknown>;
    storeBuffs = {
      goldBoostOwned: sb.goldBoostOwned === true,
      iceBoostOwned: sb.iceBoostOwned === true,
      atkBoostOwned: sb.atkBoostOwned === true,
    };
  }

  const questsResetDate =
    typeof obj.questsResetDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.questsResetDate)
      ? obj.questsResetDate
      : undefined;

  let guildBlessings: GuildBlessings = { ...DEFAULT_GUILD_BLESSINGS };
  if (obj.guildBlessings && typeof obj.guildBlessings === 'object') {
    const gb = obj.guildBlessings as Record<string, unknown>;
    guildBlessings = {
      atkLv: clampInt(gb.atkLv, 0, 0, 200),
      goldLv: clampInt(gb.goldLv, 0, 0, 200),
      critLv: clampInt(gb.critLv, 0, 0, 100),
    };
  }

  const guildExpeditions: Record<string, number> = {};
  if (obj.guildExpeditions && typeof obj.guildExpeditions === 'object') {
    for (const [id, v] of Object.entries(obj.guildExpeditions as Record<string, unknown>)) {
      if (typeof id === 'string' && id.length <= 48) {
        guildExpeditions[id] = clampInt(v, 0, 0, 9999999999999);
      }
    }
  }

  return {
    version: CURRENT_SAVE_VERSION,
    updatedAt: clampInt(obj.updatedAt, Date.now(), 0, 9999999999999),
    playerLevel: clampInt(obj.playerLevel, 1, 1, 10000),
    playerXp: clampInt(obj.playerXp, 0, 0, 100000000000),
    rubies: clampInt(obj.rubies, 0, 0, 10000000000),
    diamonds: clampInt(obj.diamonds, 0, 0, 1000000000000),
    gold: clampInt(obj.gold, 0, 0, 1000000000000000),
    snowflakes: clampInt(obj.snowflakes, 0, 0, 10000000000),
    ice: clampInt(obj.ice, 0, 0, 10000000000),
    wave: clampInt(obj.wave, 1, 1, 100000),
    bestWave: clampInt(obj.bestWave, 0, 0, 100000),
    pityEpic: clampInt(obj.pityEpic, 0, 0, 1000),
    pityLegendary: clampInt(obj.pityLegendary, 0, 0, 1000),
    guildLevel: clampInt(obj.guildLevel, 1, 1, 10000),
    guildXp: clampInt(obj.guildXp, 0, 0, 100000000000),
    guildBlessings,
    claimedDay: clampInt(obj.claimedDay, 0, 0, WINTER_CALENDAR.length),
    nextClaimAt: clampInt(obj.nextClaimAt, 0, 0, 9999999999999),
    speed2xUnlocked: obj.speed2xUnlocked === true,
    speed4xUnlocked: obj.speed4xUnlocked === true,
    freeGemNextAt: clampInt(obj.freeGemNextAt, 0, 0, 9999999999999),
    heroes,
    pets,
    items,
    questsClaimed,
    questProgress,
    profile,
    iceTower,
    storeBuffs,
    questsResetDate,
    achievementsClaimed,
    guildExpeditions,
  };
}

export function buildSaveSnapshot(params: {
  playerLevel: number;
  playerXp: number;
  rubies: number;
  diamonds: number;
  gold: number;
  snowflakes: number;
  ice?: number;
  wave: number;
  bestWave: number;
  pityEpic: number;
  pityLegendary: number;
  guildLevel: number;
  guildXp: number;
  guildBlessings?: GuildBlessings;
  claimedDay: number;
  nextClaimAt: number;
  speed2xUnlocked?: boolean;
  speed4xUnlocked?: boolean;
  freeGemNextAt?: number;
  heroes: Hero[];
  pets: Pet[];
  items: Item[];
  quests: Quest[];
  questProgress: Record<Quest['progressKey'], number>;
  profile?: PlayerProfile;
  iceTower?: IceTowerState;
  storeBuffs?: StoreBuffs;
  questsResetDate?: string;
  achievementsClaimed?: Record<string, boolean>;
  guildExpeditions?: Record<string, number>;
}): GameSaveSnapshot {
  const heroes: GameSaveSnapshot['heroes'] = {};
  for (const h of params.heroes) {
    heroes[h.id] = {
      unlocked: h.unlocked,
      inSquad: h.inSquad,
      level: h.level,
      stars: h.stars,
      shards: h.shards,
    };
  }

  const pets: GameSaveSnapshot['pets'] = {};
  for (const p of params.pets) {
    pets[p.id] = {
      unlocked: p.unlocked,
      level: p.level,
      shards: p.shards,
    };
  }

  const items: GameSaveSnapshot['items'] = {};
  for (const it of params.items) {
    items[it.id] = {
      count: it.count,
      equipped: it.equipped,
    };
  }

  const questsClaimed: Record<string, boolean> = {};
  for (const q of params.quests) {
    questsClaimed[q.id] = q.claimed;
  }

  return {
    version: CURRENT_SAVE_VERSION,
    updatedAt: Date.now(),
    playerLevel: params.playerLevel,
    playerXp: params.playerXp,
    rubies: params.rubies,
    diamonds: params.diamonds,
    gold: params.gold,
    snowflakes: params.snowflakes,
    ice: clampInt(params.ice ?? 0, 0, 0, 10000000000),
    wave: params.wave,
    bestWave: params.bestWave,
    pityEpic: params.pityEpic,
    pityLegendary: params.pityLegendary,
    guildLevel: params.guildLevel,
    guildXp: params.guildXp,
    guildBlessings: params.guildBlessings ?? { ...DEFAULT_GUILD_BLESSINGS },
    claimedDay: params.claimedDay,
    nextClaimAt: params.nextClaimAt,
    speed2xUnlocked: params.speed2xUnlocked === true,
    speed4xUnlocked: params.speed4xUnlocked === true,
    freeGemNextAt: clampInt(params.freeGemNextAt ?? 0, 0, 0, 9999999999999),
    heroes,
    pets,
    items,
    questsClaimed,
    questProgress: { ...params.questProgress },
    profile: params.profile ?? createDefaultProfile(),
    iceTower: params.iceTower ?? { ...DEFAULT_ICE_TOWER, claimedChests: [] },
    storeBuffs: params.storeBuffs ?? { ...DEFAULT_STORE_BUFFS },
    questsResetDate: params.questsResetDate ?? getCurrentQuestDayKey(),
    achievementsClaimed: { ...(params.achievementsClaimed ?? {}) },
    guildExpeditions: { ...(params.guildExpeditions ?? {}) },
  };
}

export function loadLocalSave(): GameSaveSnapshot | null {
  if (typeof window === 'undefined') return null;
  for (const key of [SAVE_STORAGE_KEY, SAVE_BACKUP_KEY]) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const clean = sanitizeSnapshot(parsed);
      if (clean) return clean;
    } catch {
      // Try backup key if primary was corrupted
    }
  }
  return null;
}

export function saveLocalSave(snapshot: GameSaveSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(snapshot);
    window.localStorage.setItem(SAVE_STORAGE_KEY, serialized);
    window.localStorage.setItem(SAVE_BACKUP_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAllLocalSaves(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
    window.localStorage.removeItem(SAVE_BACKUP_KEY);
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('pac_winter_')) {
        toRemove.push(k);
      }
    }
    for (const k of toRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function encodeSaveCode(snapshot: GameSaveSnapshot): string {
  const json = JSON.stringify(snapshot);
  if (typeof TextEncoder !== 'undefined' && typeof btoa !== 'undefined') {
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return `PAC1:${btoa(bin)}`;
  }
  return `PAC1:${Buffer.from(json, 'utf8').toString('base64')}`;
}

export function decodeSaveCode(code: string): GameSaveSnapshot | null {
  try {
    const trimmed = code.trim();
    if (!trimmed) return null;
    const rawB64 = trimmed.startsWith('PAC1:') ? trimmed.slice(5) : trimmed;
    let json = '';
    if (typeof TextDecoder !== 'undefined' && typeof atob !== 'undefined') {
      const bin = atob(rawB64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      json = new TextDecoder().decode(bytes);
    } else {
      json = Buffer.from(rawB64, 'base64').toString('utf8');
    }
    return sanitizeSnapshot(JSON.parse(json));
  } catch {
    return null;
  }
}

export function isStarterOnlySnapshot(s: GameSaveSnapshot): boolean {
  const unlockedHeroes = Object.values(s.heroes).filter((h) => h.unlocked).length;
  const unlockedPets = Object.values(s.pets).filter((p) => p.unlocked).length;
  const itemCount = Object.keys(s.items).length;
  return (
    s.bestWave <= 1 &&
    s.wave <= 1 &&
    s.diamonds === 0 &&
    s.gold === 0 &&
    s.rubies === 0 &&
    s.ice === 0 &&
    s.snowflakes === 0 &&
    unlockedHeroes <= 3 &&
    unlockedPets === 0 &&
    itemCount === 0
  );
}

/**
 * Monotonic merge used when cloud save loads after local startup so nothing unlocked
 * or earned during initial load/gameplay can disappear.
 */
export function mergeSaveSnapshots(
  local: GameSaveSnapshot,
  cloud: GameSaveSnapshot,
  localEditedInSession = false
): GameSaveSnapshot {
  if (isStarterOnlySnapshot(local) && !localEditedInSession) {
    return cloud;
  }

  const preferCloudEconomy = !localEditedInSession && cloud.updatedAt > local.updatedAt;
  const newer = preferCloudEconomy ? cloud : local;
  const older = preferCloudEconomy ? local : cloud;

  const heroIds = new Set([...Object.keys(local.heroes), ...Object.keys(cloud.heroes)]);
  const mergedHeroes: GameSaveSnapshot['heroes'] = {};
  for (const id of heroIds) {
    const lh = local.heroes[id];
    const ch = cloud.heroes[id];
    if (lh && ch) {
      const nh = preferCloudEconomy ? ch : lh;
      mergedHeroes[id] = {
        unlocked: lh.unlocked || ch.unlocked,
        inSquad: nh.inSquad,
        level: Math.max(lh.level, ch.level),
        stars: Math.max(lh.stars, ch.stars),
        shards: Math.max(lh.shards, ch.shards),
      };
    } else {
      mergedHeroes[id] = lh ?? ch!;
    }
  }
  // Enforce max 4 in squad & min 1 unlocked in squad
  let squadCount = 0;
  for (const id of Object.keys(mergedHeroes)) {
    if (mergedHeroes[id].unlocked && mergedHeroes[id].inSquad) {
      if (squadCount < 4) squadCount += 1;
      else mergedHeroes[id].inSquad = false;
    } else if (!mergedHeroes[id].unlocked) {
      mergedHeroes[id].inSquad = false;
    }
  }

  const petIds = new Set([...Object.keys(local.pets), ...Object.keys(cloud.pets)]);
  const mergedPets: GameSaveSnapshot['pets'] = {};
  for (const id of petIds) {
    const lp = local.pets[id];
    const cp = cloud.pets[id];
    if (lp && cp) {
      mergedPets[id] = {
        unlocked: lp.unlocked || cp.unlocked,
        level: Math.max(lp.level, cp.level),
        shards: Math.max(lp.shards, cp.shards),
      };
    } else {
      mergedPets[id] = lp ?? cp!;
    }
  }

  const itemIds = new Set([...Object.keys(local.items), ...Object.keys(cloud.items)]);
  const mergedItems: GameSaveSnapshot['items'] = {};
  for (const id of itemIds) {
    const li = local.items[id];
    const ci = cloud.items[id];
    if (li && ci) {
      mergedItems[id] = {
        count: Math.max(li.count, ci.count),
        equipped: li.equipped || ci.equipped,
      };
    } else {
      mergedItems[id] = li ?? ci!;
    }
  }

  const questIds = new Set([...Object.keys(local.questsClaimed), ...Object.keys(cloud.questsClaimed)]);
  const mergedQuests: Record<string, boolean> = {};
  for (const id of questIds) {
    mergedQuests[id] = Boolean(local.questsClaimed[id] || cloud.questsClaimed[id]);
  }

  const mergedProgress = { ...DEFAULT_QUEST_PROGRESS };
  (Object.keys(DEFAULT_QUEST_PROGRESS) as Array<Quest['progressKey']>).forEach((k) => {
    mergedProgress[k] = Math.max(local.questProgress[k] ?? 0, cloud.questProgress[k] ?? 0);
  });

  const lp = local.profile ?? createDefaultProfile();
  const cp = cloud.profile ?? createDefaultProfile();
  const mergedFrames = Array.from(new Set<FrameId>([...lp.unlockedFrames, ...cp.unlockedFrames]));
  const mergedCards = Array.from(new Set<ProfileCardId>([...lp.unlockedCards, ...cp.unlockedCards]));
  const newerProfile = newer.profile ?? lp;
  const olderProfile = older.profile ?? cp;

  const mergedProfile: PlayerProfile = {
    bio: newerProfile.bio || olderProfile.bio,
    avatarType: newerProfile.avatarType !== 'hero' || newerProfile.avatarHeroKey !== 'storm_archer'
      ? newerProfile.avatarType
      : olderProfile.avatarType,
    avatarHeroKey: newerProfile.avatarHeroKey !== 'storm_archer'
      ? newerProfile.avatarHeroKey
      : olderProfile.avatarHeroKey,
    avatarCustomDataUrl: newerProfile.avatarCustomDataUrl || olderProfile.avatarCustomDataUrl,
    equippedFrameId: mergedFrames.includes(newerProfile.equippedFrameId)
      ? newerProfile.equippedFrameId
      : 'frame_none',
    equippedCardId: mergedCards.includes(newerProfile.equippedCardId)
      ? newerProfile.equippedCardId
      : 'card_default',
    unlockedFrames: mergedFrames,
    unlockedCards: mergedCards,
  };

  const levelWinsCloud =
    cloud.playerLevel > local.playerLevel ||
    (cloud.playerLevel === local.playerLevel && cloud.playerXp >= local.playerXp);

  const lit = local.iceTower ?? DEFAULT_ICE_TOWER;
  const cit = cloud.iceTower ?? DEFAULT_ICE_TOWER;
  const mergedIceTower: IceTowerState = {
    currentFloor: Math.max(lit.currentFloor, cit.currentFloor),
    bestFloor: Math.max(lit.bestFloor, cit.bestFloor),
    bonfireLevel: Math.max(lit.bonfireLevel, cit.bonfireLevel),
    thermalBarrierLevel: Math.max(lit.thermalBarrierLevel, cit.thermalBarrierLevel),
    claimedChests: Array.from(new Set([...lit.claimedChests, ...cit.claimedChests])).sort((a, b) => a - b),
    frostbladeLevel: Math.max(lit.frostbladeLevel ?? 0, cit.frostbladeLevel ?? 0),
    emberHeartLevel: Math.max(lit.emberHeartLevel ?? 0, cit.emberHeartLevel ?? 0),
    iceChaliceLevel: Math.max(lit.iceChaliceLevel ?? 0, cit.iceChaliceLevel ?? 0),
  };

  const lsb = local.storeBuffs ?? DEFAULT_STORE_BUFFS;
  const csb = cloud.storeBuffs ?? DEFAULT_STORE_BUFFS;
  const mergedStoreBuffs: StoreBuffs = {
    goldBoostOwned: lsb.goldBoostOwned || csb.goldBoostOwned,
    iceBoostOwned: lsb.iceBoostOwned || csb.iceBoostOwned,
    atkBoostOwned: lsb.atkBoostOwned || csb.atkBoostOwned,
  };

  const todayKey = getCurrentQuestDayKey();
  const lDate = local.questsResetDate ?? '1970-01-01';
  const cDate = cloud.questsResetDate ?? '1970-01-01';
  const newestDate = lDate >= cDate ? (local.questsResetDate ?? todayKey) : (cloud.questsResetDate ?? todayKey);

  const lAch = local.achievementsClaimed ?? {};
  const cAch = cloud.achievementsClaimed ?? {};
  const achIds = new Set([...Object.keys(lAch), ...Object.keys(cAch)]);
  const mergedAchievements: Record<string, boolean> = {};
  for (const id of achIds) {
    mergedAchievements[id] = Boolean(lAch[id] || cAch[id]);
  }

  const lgb = local.guildBlessings ?? DEFAULT_GUILD_BLESSINGS;
  const cgb = cloud.guildBlessings ?? DEFAULT_GUILD_BLESSINGS;
  const mergedGuildBlessings: GuildBlessings = {
    atkLv: Math.max(lgb.atkLv, cgb.atkLv),
    goldLv: Math.max(lgb.goldLv, cgb.goldLv),
    critLv: Math.max(lgb.critLv, cgb.critLv),
  };

  const lExp = local.guildExpeditions ?? {};
  const cExp = cloud.guildExpeditions ?? {};
  const expIds = new Set([...Object.keys(lExp), ...Object.keys(cExp)]);
  const mergedExpeditions: Record<string, number> = {};
  for (const id of expIds) {
    mergedExpeditions[id] = Math.max(lExp[id] ?? 0, cExp[id] ?? 0);
  }

  return {
    version: CURRENT_SAVE_VERSION,
    updatedAt: Math.max(local.updatedAt, cloud.updatedAt),
    playerLevel: Math.max(local.playerLevel, cloud.playerLevel),
    playerXp: levelWinsCloud ? cloud.playerXp : local.playerXp,
    rubies: preferCloudEconomy ? cloud.rubies : Math.max(local.rubies, cloud.rubies),
    diamonds: preferCloudEconomy ? cloud.diamonds : Math.max(local.diamonds, cloud.diamonds),
    gold: preferCloudEconomy ? cloud.gold : Math.max(local.gold, cloud.gold),
    snowflakes: preferCloudEconomy ? cloud.snowflakes : Math.max(local.snowflakes, cloud.snowflakes),
    ice: preferCloudEconomy ? cloud.ice : Math.max(local.ice, cloud.ice),
    wave: Math.max(local.wave, cloud.wave),
    bestWave: Math.max(local.bestWave, cloud.bestWave),
    pityEpic: newer.pityEpic,
    pityLegendary: newer.pityLegendary,
    guildLevel: Math.max(local.guildLevel, cloud.guildLevel),
    guildXp: cloud.guildLevel > local.guildLevel ? cloud.guildXp : local.guildLevel > cloud.guildLevel ? local.guildXp : Math.max(local.guildXp, cloud.guildXp),
    guildBlessings: mergedGuildBlessings,
    claimedDay: Math.max(local.claimedDay, cloud.claimedDay),
    nextClaimAt: Math.max(local.nextClaimAt, cloud.nextClaimAt),
    speed2xUnlocked: local.speed2xUnlocked || cloud.speed2xUnlocked,
    speed4xUnlocked: local.speed4xUnlocked || cloud.speed4xUnlocked,
    freeGemNextAt: Math.max(local.freeGemNextAt, cloud.freeGemNextAt),
    heroes: mergedHeroes,
    pets: mergedPets,
    items: mergedItems,
    questsClaimed: lDate === cDate ? mergedQuests : (lDate > cDate ? local.questsClaimed : cloud.questsClaimed),
    questProgress: lDate === cDate ? mergedProgress : (lDate > cDate ? local.questProgress : cloud.questProgress),
    profile: mergedProfile,
    iceTower: mergedIceTower,
    storeBuffs: mergedStoreBuffs,
    questsResetDate: newestDate,
    achievementsClaimed: mergedAchievements,
    guildExpeditions: mergedExpeditions,
  };
}

