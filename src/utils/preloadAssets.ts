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
  BG_LILY_CRIMSON_ICE,
  BG_SUMMON_PORTAL_EPIC,
  VFX_SPRITE_MAP,
  VIP_WINGS_PIXEL,
  VIP_FIRE_PIXEL,
  STORE_ROYAL_CHEST,
  LB_HEADER_BANNER,
  LB_PODIUM_GOLD,
  LB_PODIUM_SILVER,
  LB_PODIUM_BRONZE,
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

export function getAllAssetUrls(): string[] {
  const urls: string[] = [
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
    BG_LILY_CRIMSON_ICE,
    BG_SUMMON_PORTAL_EPIC,
    VIP_WINGS_PIXEL,
    VIP_FIRE_PIXEL,
    STORE_ROYAL_CHEST,
    LB_HEADER_BANNER,
    LB_PODIUM_GOLD,
    LB_PODIUM_SILVER,
    LB_PODIUM_BRONZE,
  ];

  for (const v of Object.values(VFX_SPRITE_MAP)) urls.push(v);
  for (const v of Object.values(UI_CREST_MAP)) urls.push(v);
  for (const v of Object.values(RELIC_ICON_MAP)) urls.push(v);
  for (const v of Object.values(STORE_ICON_MAP)) urls.push(v);
  for (const v of Object.values(HERO_SPRITE_MAP)) urls.push(v);
  for (const v of Object.values(PET_IMAGE_MAP)) urls.push(v);
  for (const v of Object.values(ENEMY_SPRITE_MAP)) urls.push(v);
  for (const v of Object.values(FRAME_ART_MAP)) urls.push(v);
  for (const v of Object.values(TITLE_ART_MAP)) urls.push(v);
  for (const v of Object.values(CARD_ART_MAP)) urls.push(v);

  return Array.from(new Set(urls));
}

export function getCriticalAssetUrls(): string[] {
  return Array.from(
    new Set([
      BG_WINTER_FESTIVAL,
      BATTLE_BG_SHRINE,
      CARD_ART_MAP.card_celestial_monarch,
      CARD_ART_MAP.card_vip_emperor,
      HERO_SPRITE_MAP.storm_archer,
      HERO_SPRITE_MAP.sniper,
      HERO_SPRITE_MAP.alchemist,
      ENEMY_SPRITE_MAP.golem,
      VFX_SPRITE_MAP.realistic_fire_256,
    ])
  );
}

function getPriorityBackgroundUrls(): string[] {
  return Array.from(
    new Set([
      BG_SUMMON_PORTAL_EPIC,
      BG_LILY_CRIMSON_ICE,
      BG_CRYSTAL_CITADEL,
      BG_LEADERBOARD_HALL,
      BG_PROFILE_SANCTUARY,
      BG_ICE_TOWER,
      BG_BRIGHT_STORE,
      BG_GOLDEN_GUILDHALL,
      VFX_SPRITE_MAP.crimson_ice_scythe_256,
      VFX_SPRITE_MAP.golden_gauntlet_256,
      VFX_SPRITE_MAP.arcane_plasma_beam_256,
      LB_PODIUM_GOLD,
      LB_PODIUM_SILVER,
      LB_PODIUM_BRONZE,
      HERO_SPRITE_MAP.xmas_crimson_valkyrie,
    ])
  );
}

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
};

let backgroundWarmStarted = false;

export function warmUrlsInBackground(urls?: string[]): void {
  if (backgroundWarmStarted) return;
  backgroundWarmStarted = true;

  // Warm key backgrounds, podiums, and 256px VFX quickly in small non-blocking batches
  const ordered =
    urls && urls.length > 0
      ? urls.slice(0, 20)
      : Array.from(new Set([...getPriorityBackgroundUrls(), ...getAllAssetUrls().slice(0, 28)]));
  let idx = 0;

  const scheduleNext = (cb: () => void) => {
    const win = window as IdleWindow;
    if (typeof win.requestIdleCallback === 'function') {
      win.requestIdleCallback(cb, { timeout: 600 });
    } else {
      window.setTimeout(cb, 140);
    }
  };

  const loadBatch = () => {
    const end = Math.min(idx + 4, ordered.length);
    for (; idx < end; idx++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = ordered[idx];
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
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  }
  window.setTimeout(() => warmUrlsInBackground(), 180);
  return Promise.resolve();
}
