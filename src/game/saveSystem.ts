import {
  AvatarType,
  FrameId,
  GameSaveSnapshot,
  Hero,
  HeroSpriteKey,
  Item,
  Pet,
  PlayerProfile,
  ProfileCardId,
  Quest,
  TitleId,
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
  TITLE_ID_LIST,
  createDefaultProfile,
  isValidCustomAvatarDataUrl,
  sanitizeBio,
} from '../data/cosmeticsData';
import { ascendHero, upgradeHeroStats } from './combat';

export const SAVE_STORAGE_KEY = 'pac_winter_full_save_v1';
export const SAVE_BACKUP_KEY = 'pac_winter_full_save_backup_v1';
export const CURRENT_SAVE_VERSION = 1;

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
  // Safety guarantee: at least 1 unlocked hero is in the active squad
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
  return result;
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

  const questProgress: Record<Quest['progressKey'], number> = { ...DEFAULT_QUEST_PROGRESS };
  if (obj.questProgress && typeof obj.questProgress === 'object') {
    const qp = obj.questProgress as Record<string, unknown>;
    (Object.keys(DEFAULT_QUEST_PROGRESS) as Array<Quest['progressKey']>).forEach((k) => {
      questProgress[k] = clampInt(qp[k], 0, 0, 100000000);
    });
  }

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

    const unlockedFramesRaw = Array.isArray(p.unlockedFrames)
      ? p.unlockedFrames.filter((id): id is FrameId => FRAME_ID_LIST.includes(id as FrameId))
      : [];
    const unlockedFrames = Array.from(new Set<FrameId>(['frame_iron', ...unlockedFramesRaw]));

    const unlockedTitlesRaw = Array.isArray(p.unlockedTitles)
      ? p.unlockedTitles.filter((id): id is TitleId => TITLE_ID_LIST.includes(id as TitleId))
      : [];
    const unlockedTitles = Array.from(new Set<TitleId>(['title_wanderer', ...unlockedTitlesRaw]));

    const unlockedCardsRaw = Array.isArray(p.unlockedCards)
      ? p.unlockedCards.filter((id): id is ProfileCardId => CARD_ID_LIST.includes(id as ProfileCardId))
      : [];
    const unlockedCards = Array.from(new Set<ProfileCardId>(['card_default', ...unlockedCardsRaw]));

    const equippedFrameId: FrameId = unlockedFrames.includes(p.equippedFrameId as FrameId)
      ? (p.equippedFrameId as FrameId)
      : 'frame_iron';
    const equippedTitleId: TitleId = unlockedTitles.includes(p.equippedTitleId as TitleId)
      ? (p.equippedTitleId as TitleId)
      : 'title_wanderer';
    const equippedCardId: ProfileCardId = unlockedCards.includes(p.equippedCardId as ProfileCardId)
      ? (p.equippedCardId as ProfileCardId)
      : 'card_default';

    profile = {
      bio: typeof p.bio === 'string' ? sanitizeBio(p.bio) : '',
      avatarType: avatarType === 'custom' && !avatarCustomDataUrl ? 'hero' : avatarType,
      avatarHeroKey,
      avatarCustomDataUrl,
      equippedFrameId,
      equippedTitleId,
      equippedCardId,
      unlockedFrames,
      unlockedTitles,
      unlockedCards,
    };
  }

  return {
    version: clampInt(obj.version, CURRENT_SAVE_VERSION, 1, 100),
    updatedAt: clampInt(obj.updatedAt, Date.now(), 0, 9999999999999),
    playerLevel: clampInt(obj.playerLevel, 1, 1, 1000),
    playerXp: clampInt(obj.playerXp, 0, 0, 100000000),
    rubies: clampInt(obj.rubies, 0, 0, 100000000),
    diamonds: clampInt(obj.diamonds, 0, 0, 1000000000),
    gold: clampInt(obj.gold, 0, 0, 1000000000000),
    snowflakes: clampInt(obj.snowflakes, 0, 0, 100000000),
    ice: clampInt(obj.ice, 0, 0, 100000000),
    wave: clampInt(obj.wave, 1, 1, 100000),
    bestWave: clampInt(obj.bestWave, 0, 0, 100000),
    pityEpic: clampInt(obj.pityEpic, 0, 0, 100),
    pityLegendary: clampInt(obj.pityLegendary, 0, 0, 100),
    guildLevel: clampInt(obj.guildLevel, 1, 1, 1000),
    guildXp: clampInt(obj.guildXp, 0, 0, 100000000),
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
    ice: clampInt(params.ice ?? 0, 0, 0, 100000000),
    wave: params.wave,
    bestWave: params.bestWave,
    pityEpic: params.pityEpic,
    pityLegendary: params.pityLegendary,
    guildLevel: params.guildLevel,
    guildXp: params.guildXp,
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
