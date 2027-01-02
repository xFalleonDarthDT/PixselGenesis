import {
  BG_WINTER_FESTIVAL,
  BATTLE_BG_SHRINE,
  BG_DIVINE_DRAGON_STORM,
  BG_MYTHIC_BANNER_SANCTUM,
  BG_CRIMSON_APOCALYPSE,
  BG_CRYSTAL_CITADEL,
  BG_GOLDEN_GUILDHALL,
  BG_XMAS_EVENT_BANNER,
  BG_BRIGHT_STORE,
  BG_LEADERBOARD_HALL,
  BG_ICE_TOWER,
  BG_BOSS_CRIMSON_RIFT,
  BG_PROFILE_SANCTUARY,
  BG_ROYAL_SANCTUARY,
  BG_LILY_CRIMSON_ICE,
  BG_SUMMON_PORTAL_EPIC,
  VFX_SPRITE_MAP,
  LILY_ANIM_FRAMES,
  LB_PIXEL_CROWN_CREST_256,
  LB_PIXEL_HALL_PODIUM_256,
  STORE_ROYAL_CHEST,
  RELIC_ICON_MAP,
  STORE_ICON_MAP,
  HERO_SPRITE_MAP,
  PET_IMAGE_MAP,
  ENEMY_SPRITE_MAP,
  FRAME_ART_MAP,
  TITLE_ART_MAP,
  CARD_ART_MAP,
  UI_CREST_MAP,
} from '../assets/sprites';

/**
 * Strong in-memory cache of preloaded Image objects so mobile browsers and
 * WebViews never garbage-collect or evict sprites/backgrounds while playing.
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

export function getAllAssetUrls(): string[] {
  const urls: string[] = [
    BG_WINTER_FESTIVAL,
    BATTLE_BG_SHRINE,
    BG_LEADERBOARD_HALL,
    BG_LILY_CRIMSON_ICE,
    BG_SUMMON_PORTAL_EPIC,
    BG_PROFILE_SANCTUARY,
    BG_ROYAL_SANCTUARY,
    BG_CRYSTAL_CITADEL,
    BG_GOLDEN_GUILDHALL,
    BG_XMAS_EVENT_BANNER,
    BG_BRIGHT_STORE,
    BG_ICE_TOWER,
    BG_BOSS_CRIMSON_RIFT,
    BG_DIVINE_DRAGON_STORM,
    BG_MYTHIC_BANNER_SANCTUM,
    BG_CRIMSON_APOCALYPSE,
    ...Object.values(LILY_ANIM_FRAMES),
    LB_PIXEL_CROWN_CREST_256,
    LB_PIXEL_HALL_PODIUM_256,
    STORE_ROYAL_CHEST,
  ];

  for (const v of Object.values(CARD_ART_MAP)) urls.push(v);
  for (const v of Object.values(FRAME_ART_MAP)) urls.push(v);
  for (const v of Object.values(VFX_SPRITE_MAP)) urls.push(v);
  for (const v of Object.values(UI_CREST_MAP)) urls.push(v);
  for (const v of Object.values(HERO_SPRITE_MAP)) urls.push(v);
  for (const v of Object.values(PET_IMAGE_MAP)) urls.push(v);
  for (const v of Object.values(ENEMY_SPRITE_MAP)) urls.push(v);
  for (const v of Object.values(RELIC_ICON_MAP)) urls.push(v);
  for (const v of Object.values(STORE_ICON_MAP)) urls.push(v);
  for (const v of Object.values(TITLE_ART_MAP)) urls.push(v);

  return Array.from(new Set(urls));
}

export function getCriticalAssetUrls(): string[] {
  return Array.from(
    new Set([
      BG_WINTER_FESTIVAL,
      BATTLE_BG_SHRINE,
      CARD_ART_MAP.card_celestial_monarch,
      CARD_ART_MAP.card_vip_emperor,
      FRAME_ART_MAP.frame_user_vip,
      BG_LEADERBOARD_HALL,
      LB_PIXEL_CROWN_CREST_256,
      LB_PIXEL_HALL_PODIUM_256,
      BG_LILY_CRIMSON_ICE,
      ...Object.values(LILY_ANIM_FRAMES),
      VFX_SPRITE_MAP.lily_frost_rift_256,
      VFX_SPRITE_MAP.lily_crimson_shatter_256,
      VFX_SPRITE_MAP.lily_frost_silence_256,
      VFX_SPRITE_MAP.realistic_fire_256,
      HERO_SPRITE_MAP.storm_archer,
      HERO_SPRITE_MAP.sniper,
      HERO_SPRITE_MAP.alchemist,
      ENEMY_SPRITE_MAP.golem,
      ENEMY_SPRITE_MAP.samurai,
      ENEMY_SPRITE_MAP.oni,
    ])
  );
}

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
};

let backgroundWarmStarted = false;

export function warmUrlsInBackground(urls?: string[]): void {
  if (backgroundWarmStarted && !urls) return;
  if (!urls) backgroundWarmStarted = true;

  const ordered = urls && urls.length > 0 ? urls : getAllAssetUrls();
  let idx = 0;

  const scheduleNext = (cb: () => void) => {
    const win = window as IdleWindow;
    if (typeof win.requestIdleCallback === 'function') {
      win.requestIdleCallback(cb, { timeout: 250 });
    } else {
      window.setTimeout(cb, 40);
    }
  };

  const loadBatch = () => {
    const end = Math.min(idx + 8, ordered.length);
    for (; idx < end; idx++) {
      warmOne(ordered[idx], false);
    }
    if (idx < ordered.length) {
      scheduleNext(loadBatch);
    }
  };

  scheduleNext(loadBatch);
}

export function preloadAllGameAssets(onProgress?: (loaded: number, total: number) => void): Promise<void> {
  const critical = getCriticalAssetUrls();
  const total = critical.length;
  onProgress?.(total, total);
  for (const url of critical) {
    warmOne(url, true);
  }
  window.setTimeout(() => warmUrlsInBackground(), 50);
  return Promise.resolve();
}
