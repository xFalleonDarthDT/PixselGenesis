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

export function preloadAllGameAssets(onProgress?: (loaded: number, total: number) => void): Promise<void> {
  const urls = getAllAssetUrls();
  const total = urls.length;
  if (total === 0) return Promise.resolve();

  let loaded = 0;
  return new Promise((resolve) => {
    const checkDone = () => {
      loaded++;
      onProgress?.(loaded, total);
      if (loaded >= total) {
        resolve();
      }
    };

    for (const url of urls) {
      const img = new Image();
      img.src = url;
      img.onload = checkDone;
      img.onerror = checkDone; // Don't block preloader if 1 asset fails
    }
  });
}
