import {
  BG_WINTER_FESTIVAL,
  BATTLE_BG_SHRINE,
  BG_DIVINE_DRAGON_STORM,
  BG_MYTHIC_BANNER_SANCTUM,
  BG_CRYSTAL_CITADEL,
  BG_GOLDEN_GUILDHALL,
  BG_BRIGHT_STORE,
  BG_LEADERBOARD_HALL,
  BG_LILY_CRIMSON_ICE,
  BG_SUMMON_PORTAL_EPIC,
  BG_BOSS_CRIMSON_RIFT,
  BG_ICE_TOWER,
  VFX_SPRITE_MAP,
  PET_ABILITY_ART_MAP,
  RELIC_ABILITY_ART_MAP,
  LILY_ANIM_FRAMES,
  LB_PIXEL_CROWN_CREST_256,
  LB_PIXEL_HALL_PODIUM_256,
  HERO_SPRITE_MAP,
  PET_IMAGE_MAP,
  ITEM_SPRITE_MAP,
  ENEMY_SPRITE_MAP,
  FRAME_ART_MAP,
  CARD_ART_MAP,
  UI_CREST_MAP,
} from '../assets/sprites';
import type { TabType } from '../types';

/**
 * Strong in-memory cache of preloaded Image objects so mobile browsers and
 * WebViews keep already-loaded sprites hot in RAM without blank flicker.
 */
const warmedImageCache = new Map<string, HTMLImageElement>();

function warmOne(url: string, highPriority = false): HTMLImageElement {
  const existing = warmedImageCache.get(url);
  if (existing) return existing;
  const img = new Image();
  img.decoding = highPriority ? 'sync' : 'async';
  if (highPriority && 'fetchPriority' in img) {
    (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high';
  }
  img.referrerPolicy = 'no-referrer';
  img.src = url;
  warmedImageCache.set(url, img);
  return img;
}

/**
 * Ultra-lean boot set (~10 truly visible battle assets instead of flooding 132+ files!).
 * Cuts startup image bandwidth from ~7.7 MB down to ~1 MB for instant mobile boot.
 */
export function getCriticalAssetUrls(): string[] {
  return Array.from(
    new Set([
      BG_WINTER_FESTIVAL,
      BATTLE_BG_SHRINE,
      CARD_ART_MAP.card_celestial_monarch,
      FRAME_ART_MAP.frame_user_vip,
      HERO_SPRITE_MAP.storm_archer,
      HERO_SPRITE_MAP.sniper,
      HERO_SPRITE_MAP.alchemist,
      ENEMY_SPRITE_MAP.golem,
      ENEMY_SPRITE_MAP.samurai,
      ENEMY_SPRITE_MAP.oni,
    ])
  );
}

/**
 * On-demand tab warming so switching tabs stays snappy WITHOUT saturating
 * the phone's connection pool or evicting decoded sprites from RAM.
 */
export function getTabAssetUrls(tab: TabType): string[] {
  switch (tab) {
    case 'battle':
      return [
        BG_WINTER_FESTIVAL,
        BATTLE_BG_SHRINE,
        BG_BOSS_CRIMSON_RIFT,
        ...Object.values(PET_IMAGE_MAP),
      ];
    case 'pets':
      return [
        BG_CRYSTAL_CITADEL,
        BG_DIVINE_DRAGON_STORM,
        ...Object.values(PET_IMAGE_MAP),
        ...Object.values(PET_ABILITY_ART_MAP),
      ];
    case 'inventory':
      return [
        BG_GOLDEN_GUILDHALL,
        ...Object.values(ITEM_SPRITE_MAP),
        ...Object.values(RELIC_ABILITY_ART_MAP),
      ];
    case 'heroes':
      return [
        BG_CRYSTAL_CITADEL,
        ...Object.values(HERO_SPRITE_MAP).slice(0, 14),
      ];
    case 'ranks':
      return [
        BG_LEADERBOARD_HALL,
        LB_PIXEL_CROWN_CREST_256,
        LB_PIXEL_HALL_PODIUM_256,
      ];
    case 'shop':
      return [
        BG_MYTHIC_BANNER_SANCTUM,
        BG_SUMMON_PORTAL_EPIC,
        ...Object.values(PET_IMAGE_MAP),
        ...Object.values(ITEM_SPRITE_MAP),
      ];
    case 'store':
      return [BG_BRIGHT_STORE];
    case 'guild':
      return [BG_GOLDEN_GUILDHALL];
    case 'quests':
      return [BG_CRYSTAL_CITADEL];
    case 'event':
      return [
        BG_ICE_TOWER,
        BG_LILY_CRIMSON_ICE,
        ...Object.values(LILY_ANIM_FRAMES),
        VFX_SPRITE_MAP.lily_frost_rift_256,
        VFX_SPRITE_MAP.lily_crimson_shatter_256,
        VFX_SPRITE_MAP.lily_frost_silence_256,
      ];
    default:
      return [];
  }
}

export function warmTabAssets(tab: TabType): void {
  const urls = getTabAssetUrls(tab);
  for (const url of urls) {
    warmOne(url, false);
  }
}

let backgroundWarmStarted = false;

export function warmUrlsInBackground(urls: string[]): void {
  const uniqueUrls = Array.from(new Set(urls)).filter((u) => !warmedImageCache.has(u));
  if (uniqueUrls.length === 0) return;

  let idx = 0;
  const step = () => {
    if (typeof document !== 'undefined' && document.hidden) {
      window.setTimeout(step, 1200);
      return;
    }
    const end = Math.min(idx + 2, uniqueUrls.length);
    for (; idx < end; idx++) {
      warmOne(uniqueUrls[idx], false);
    }
    if (idx < uniqueUrls.length) {
      window.setTimeout(step, 340);
    }
  };
  window.setTimeout(step, 1400);
}

export function preloadAllGameAssets(onProgress?: (loaded: number, total: number) => void): Promise<void> {
  const critical = getCriticalAssetUrls();
  const total = critical.length;
  onProgress?.(total, total);
  for (const url of critical) {
    warmOne(url, true);
  }
  if (!backgroundWarmStarted) {
    backgroundWarmStarted = true;
    warmUrlsInBackground([
      BG_LEADERBOARD_HALL,
      BG_LILY_CRIMSON_ICE,
      BG_CRYSTAL_CITADEL,
      HERO_SPRITE_MAP.xmas_crimson_valkyrie,
      ...Object.values(PET_IMAGE_MAP),
      ...Object.values(ITEM_SPRITE_MAP),
      ...Object.values(VFX_SPRITE_MAP),
      ...Object.values(UI_CREST_MAP),
      ...Object.values(PET_ABILITY_ART_MAP),
      ...Object.values(RELIC_ABILITY_ART_MAP),
      ...Object.values(HERO_SPRITE_MAP),
      ...Object.values(ENEMY_SPRITE_MAP),
    ]);
  }
  return Promise.resolve();
}
