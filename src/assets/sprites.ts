import battleBgShrine from './images/battle_bg_shrine_1798496641890.jpg';
import heroFlameCaptain from './sprites/hero_flame_captain.png';
import heroHolyKnight from './sprites/hero_holy_knight.png';
import heroClayAlchemist from './sprites/hero_clay_alchemist.png';
import heroGoldSniper from './sprites/hero_gold_sniper.png';
import enemyShadowSamurai from './sprites/enemy_shadow_samurai.png';

export const BATTLE_BG_SHRINE = battleBgShrine;

export const HERO_SPRITES: Record<string, string> = {
  hero_1: heroFlameCaptain,
  hero_2: heroHolyKnight,
  hero_3: heroClayAlchemist,
  hero_4: heroGoldSniper,
};

export const ENEMY_SPRITES: Record<string, string> = {
  samurai: enemyShadowSamurai,
};
