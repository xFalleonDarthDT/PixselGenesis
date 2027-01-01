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
    VIP_WINGS_PIXEL,
    VIP_FIRE_PIXEL,
    STORE_ROYAL_CHEST,
    LB_HEADER_BANNER,
    LB_PODIUM_GOLD,
    LB_PODIUM_SILVER,
    LB_PODIUM_BRONZE,
  ];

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
      ENEMY_SPRITE_MAP.golem,
      ENEMY_SPRITE_MAP.samurai,
      ENEMY_SPRITE_MAP.oni,
      HERO_SPRITE_MAP.storm_archer,
      HERO_SPRITE_MAP.sniper,
      HERO_SPRITE_MAP.alchemist,
      CARD_ART_MAP.card_celestial_monarch,
    ])
  );
}

function getPriorityBackgroundUrls(): string[] {
  return Array.from(
    new Set([
      BG_BOSS_CRIMSON_RIFT,
      BG_LEADERBOARD_HALL,
      LB_PODIUM_GOLD,
      LB_PODIUM_SILVER,
      LB_PODIUM_BRONZE,
      UI_CREST_MAP.profileCrown,
      UI_CREST_MAP.settingsGear,
      UI_CREST_MAP.guildCrest,
      UI_CREST_MAP.eventShopkeeper,
      UI_CREST_MAP.iceTower,
      UI_CREST_MAP.questScroll,
      ENEMY_SPRITE_MAP.eclipse_overlord,
      ENEMY_SPRITE_MAP.frost_titan,
      ENEMY_SPRITE_MAP.abyss_seraph,
      ENEMY_SPRITE_MAP.inferno_shogun,
      ENEMY_SPRITE_MAP.void_monarch,
    ])
  );
}

function warmUrlsInBackground(urls: string[]): void {
  const priority = getPriorityBackgroundUrls().filter((u) => urls.includes(u));
  const rest = urls.filter((u) => !priority.includes(u));
  const ordered = [...priority, ...rest];
  let idx = 0;
  const loadBatch = () => {
    const end = Math.min(idx + 8, ordered.length);
    for (; idx < end; idx++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = ordered[idx];
    }
    if (idx < ordered.length) {
      window.setTimeout(loadBatch, 60);
    }
  };
  window.setTimeout(loadBatch, 80);
}

export function preloadAllGameAssets(onProgress?: (loaded: number, total: number) => void): Promise<void> {
  const critical = getCriticalAssetUrls();
  const all = getAllAssetUrls();
  const background = all.filter((u) => !critical.includes(u));
  const total = critical.length;
  if (total === 0) return Promise.resolve();

  let loaded = 0;
  let settled = false;

  return new Promise((resolve) => {
    const finish = () => {
      if (settled) return;
      settled = true;
      onProgress?.(total, total);
      warmUrlsInBackground(background);
      resolve();
    };

    const timer = window.setTimeout(finish, 450);

    const checkDone = () => {
      loaded++;
      onProgress?.(Math.min(loaded, total), total);
      if (loaded >= total) {
        window.clearTimeout(timer);
        finish();
      }
    };

    for (const url of critical) {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      img.onload = checkDone;
      img.onerror = checkDone;
    }
  });
}
