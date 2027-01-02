import { HeroSpriteKey } from '../types';

export type HeroSkillMotion =
  | 'arrow_rain'
  | 'twin_tracer'
  | 'alchemy_arc'
  | 'comet_punch'
  | 'petal_spiral'
  | 'aegis_wave'
  | 'flame_cross'
  | 'phoenix_dive'
  | 'frost_wall'
  | 'lunar_slash'
  | 'blizzard_beam'
  | 'thunder_pillar'
  | 'bamboo_whirl'
  | 'crimson_harvest'
  | 'shadow_x'
  | 'dawn_twin_blades'
  | 'solar_nova'
  | 'seraph_grace'
  | 'candy_bash'
  | 'jingle_chime'
  | 'saber_thrust'
  | 'aurora_horn'
  | 'ember_cleave'
  | 'diamond_spire'
  | 'sleigh_slam'
  | 'ruby_tempest'
  | 'reality_rift';

export type HeroSkillSound = 'slash' | 'frost' | 'punch' | 'bell' | 'summon';

export interface HeroSkillVfxConfig {
  id: HeroSkillMotion;
  vfxSprite:
    | 'arrow_volley'
    | 'frost_beam'
    | 'slash_frost'
    | 'meteor_fireball'
    | 'lightning_bolt'
    | 'lily_crimson_shatter_256'
    | 'lily_frost_rift_256'
    | 'golden_gauntlet_256'
    | 'arcane_plasma_beam_256'
    | 'realistic_fire_256'
    | 'shadow_cross'
    | 'sakura_heal'
    | 'holy_shield'
    | 'slash_fire';
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowFilter: string;
  /** CSS class for hero body attack animation */
  heroAnimClass: string;
  /** CSS class for projectile/effect animation */
  vfxAnimClass: string;
  /** Number of projectiles / strikes fired per normal attack */
  strikeCount: number;
  /** Vertical/horizontal spread offsets in % */
  spreadDeg: number;
  /** Whether the skill triggers a soft camera shake */
  shake: boolean;
  /** Whether the skill heals allies (note: Lily still skips healing) */
  healsAllies?: boolean;
  /** Visual scale multiplier on normal attacks */
  scale: number;
  sound: HeroSkillSound;
  /** Optional tint filter to visually differentiate shared elemental sprites */
  spriteFilter?: string;
}

/**
 * Unique visual identity, projectile choreography, animation class, color palette,
 * and sound cue for EVERY single one of the 27 heroes in the game.
 */
export const HERO_SKILL_CONFIGS: Record<HeroSpriteKey, HeroSkillVfxConfig> = {
  storm_archer: {
    id: 'arrow_rain',
    vfxSprite: 'arrow_volley',
    primaryColor: '#4ade80',
    secondaryColor: '#bbf7d0',
    accentColor: '#22c55e',
    glowFilter: 'drop-shadow(0 0 18px #4ade80)',
    heroAnimClass: 'animate-recoil-shot',
    vfxAnimClass: 'animate-skill-arrow-rain',
    strikeCount: 3,
    spreadDeg: 10,
    shake: false,
    scale: 1.0,
    sound: 'slash',
  },
  sniper: {
    id: 'twin_tracer',
    vfxSprite: 'arcane_plasma_beam_256',
    primaryColor: '#fbbf24',
    secondaryColor: '#fef08a',
    accentColor: '#f59e0b',
    glowFilter: 'drop-shadow(0 0 20px #fbbf24)',
    heroAnimClass: 'animate-skill-body-kickback',
    vfxAnimClass: 'animate-skill-tracer-beam',
    strikeCount: 2,
    spreadDeg: 4,
    shake: true,
    scale: 0.92,
    sound: 'punch',
    spriteFilter: 'hue-rotate(155deg) saturate(1.4) brightness(1.15)',
  },
  alchemist: {
    id: 'alchemy_arc',
    vfxSprite: 'realistic_fire_256',
    primaryColor: '#a3e635',
    secondaryColor: '#facc15',
    accentColor: '#65a30d',
    glowFilter: 'drop-shadow(0 0 22px #a3e635)',
    heroAnimClass: 'animate-skill-body-toss',
    vfxAnimClass: 'animate-bomb-arc',
    strikeCount: 2,
    spreadDeg: 16,
    shake: true,
    scale: 0.96,
    sound: 'punch',
    spriteFilter: 'hue-rotate(68deg) saturate(1.35)',
  },
  festival_brawler: {
    id: 'comet_punch',
    vfxSprite: 'golden_gauntlet_256',
    primaryColor: '#fb923c',
    secondaryColor: '#fde047',
    accentColor: '#ea580c',
    glowFilter: 'drop-shadow(0 0 26px #fb923c)',
    heroAnimClass: 'animate-punch-dash',
    vfxAnimClass: 'animate-skill-comet-punch',
    strikeCount: 1,
    spreadDeg: 0,
    shake: true,
    scale: 1.15,
    sound: 'punch',
  },
  sakura_healer: {
    id: 'petal_spiral',
    vfxSprite: 'sakura_heal',
    primaryColor: '#f9a8d4',
    secondaryColor: '#fce7f3',
    accentColor: '#ec4899',
    glowFilter: 'drop-shadow(0 0 22px #f472b6)',
    heroAnimClass: 'animate-skill-body-sway',
    vfxAnimClass: 'animate-skill-petal-spiral',
    strikeCount: 2,
    spreadDeg: 18,
    shake: false,
    healsAllies: true,
    scale: 1.0,
    sound: 'bell',
  },
  knight: {
    id: 'aegis_wave',
    vfxSprite: 'holy_shield',
    primaryColor: '#fde047',
    secondaryColor: '#fef9c3',
    accentColor: '#38bdf8',
    glowFilter: 'drop-shadow(0 0 24px #fde047)',
    heroAnimClass: 'animate-skill-body-shield',
    vfxAnimClass: 'animate-skill-aegis-push',
    strikeCount: 1,
    spreadDeg: 0,
    shake: true,
    healsAllies: true,
    scale: 1.06,
    sound: 'bell',
  },
  captain: {
    id: 'flame_cross',
    vfxSprite: 'slash_fire',
    primaryColor: '#f97316',
    secondaryColor: '#fed7aa',
    accentColor: '#dc2626',
    glowFilter: 'drop-shadow(0 0 22px #f97316)',
    heroAnimClass: 'animate-lunge-slash',
    vfxAnimClass: 'animate-skill-cross-slash',
    strikeCount: 2,
    spreadDeg: 35,
    shake: true,
    scale: 1.05,
    sound: 'slash',
  },
  ember_wizard: {
    id: 'phoenix_dive',
    vfxSprite: 'meteor_fireball',
    primaryColor: '#ff5722',
    secondaryColor: '#fde047',
    accentColor: '#b91c1c',
    glowFilter: 'drop-shadow(0 0 28px #f97316)',
    heroAnimClass: 'animate-cast-float',
    vfxAnimClass: 'animate-skill-meteor-drop',
    strikeCount: 1,
    spreadDeg: 0,
    shake: true,
    scale: 1.16,
    sound: 'punch',
  },
  ice_paladin: {
    id: 'frost_wall',
    vfxSprite: 'holy_shield',
    primaryColor: '#38bdf8',
    secondaryColor: '#e0f2fe',
    accentColor: '#0284c7',
    glowFilter: 'drop-shadow(0 0 26px #38bdf8)',
    heroAnimClass: 'animate-skill-body-shield',
    vfxAnimClass: 'animate-skill-frost-wall',
    strikeCount: 1,
    spreadDeg: 0,
    shake: true,
    healsAllies: true,
    scale: 1.1,
    sound: 'frost',
    spriteFilter: 'hue-rotate(15deg) saturate(1.35)',
  },
  aurora_ronin: {
    id: 'lunar_slash',
    vfxSprite: 'slash_frost',
    primaryColor: '#67e8f9',
    secondaryColor: '#cffafe',
    accentColor: '#0ea5e9',
    glowFilter: 'drop-shadow(0 0 24px #22d3ee)',
    heroAnimClass: 'animate-skill-body-iaido',
    vfxAnimClass: 'animate-skill-lunar-arc',
    strikeCount: 2,
    spreadDeg: -22,
    shake: false,
    scale: 1.12,
    sound: 'frost',
  },
  frost_mage: {
    id: 'blizzard_beam',
    vfxSprite: 'frost_beam',
    primaryColor: '#7dd3fc',
    secondaryColor: '#ffffff',
    accentColor: '#2563eb',
    glowFilter: 'drop-shadow(0 0 26px #38bdf8)',
    heroAnimClass: 'animate-cast-float',
    vfxAnimClass: 'animate-beam-shoot',
    strikeCount: 1,
    spreadDeg: 0,
    shake: true,
    scale: 1.08,
    sound: 'frost',
  },
  thunder_valkyrie: {
    id: 'thunder_pillar',
    vfxSprite: 'lightning_bolt',
    primaryColor: '#facc15',
    secondaryColor: '#fef9c3',
    accentColor: '#60a5fa',
    glowFilter: 'drop-shadow(0 0 30px #facc15)',
    heroAnimClass: 'animate-skill-body-soar',
    vfxAnimClass: 'animate-lightning-strike',
    strikeCount: 2,
    spreadDeg: 12,
    shake: true,
    scale: 1.14,
    sound: 'frost',
  },
  jade_ronin: {
    id: 'bamboo_whirl',
    vfxSprite: 'slash_frost',
    primaryColor: '#34d399',
    secondaryColor: '#a7f3d0',
    accentColor: '#059669',
    glowFilter: 'drop-shadow(0 0 22px #10b981)',
    heroAnimClass: 'animate-skill-body-iaido',
    vfxAnimClass: 'animate-skill-whirl-slash',
    strikeCount: 3,
    spreadDeg: 28,
    shake: false,
    scale: 1.02,
    sound: 'slash',
    spriteFilter: 'hue-rotate(-52deg) saturate(1.4)',
  },
  blood_reaper: {
    id: 'crimson_harvest',
    vfxSprite: 'lily_crimson_shatter_256',
    primaryColor: '#dc2626',
    secondaryColor: '#fda4af',
    accentColor: '#450a0a',
    glowFilter: 'drop-shadow(0 0 28px #dc2626)',
    heroAnimClass: 'animate-skill-body-reap',
    vfxAnimClass: 'animate-scythe-sweep',
    strikeCount: 1,
    spreadDeg: 0,
    shake: true,
    scale: 1.2,
    sound: 'slash',
    spriteFilter: 'hue-rotate(-14deg) saturate(1.5) brightness(0.95)',
  },
  kunoichi: {
    id: 'shadow_x',
    vfxSprite: 'shadow_cross',
    primaryColor: '#c084fc',
    secondaryColor: '#f3e8ff',
    accentColor: '#7e22ce',
    glowFilter: 'drop-shadow(0 0 26px #a855f7)',
    heroAnimClass: 'animate-shadow-blink',
    vfxAnimClass: 'animate-skill-shadow-x',
    strikeCount: 3,
    spreadDeg: 40,
    shake: false,
    scale: 1.08,
    sound: 'slash',
  },
  archon_blades: {
    id: 'dawn_twin_blades',
    vfxSprite: 'slash_fire',
    primaryColor: '#fde047',
    secondaryColor: '#ffffff',
    accentColor: '#38bdf8',
    glowFilter: 'drop-shadow(0 0 28px #fde047)',
    heroAnimClass: 'animate-skill-body-iaido',
    vfxAnimClass: 'animate-skill-twin-dawn',
    strikeCount: 2,
    spreadDeg: -45,
    shake: true,
    scale: 1.18,
    sound: 'summon',
    spriteFilter: 'hue-rotate(38deg) brightness(1.25) saturate(1.25)',
  },
  ember_empress: {
    id: 'solar_nova',
    vfxSprite: 'realistic_fire_256',
    primaryColor: '#f59e0b',
    secondaryColor: '#fef08a',
    accentColor: '#ef4444',
    glowFilter: 'drop-shadow(0 0 32px #f59e0b)',
    heroAnimClass: 'animate-skill-body-soar',
    vfxAnimClass: 'animate-skill-solar-nova',
    strikeCount: 1,
    spreadDeg: 0,
    shake: true,
    scale: 1.32,
    sound: 'punch',
    spriteFilter: 'saturate(1.35) brightness(1.15)',
  },
  celestial_seraph: {
    id: 'seraph_grace',
    vfxSprite: 'arcane_plasma_beam_256',
    primaryColor: '#fef08a',
    secondaryColor: '#e0f2fe',
    accentColor: '#fbbf24',
    glowFilter: 'drop-shadow(0 0 30px #fef08a)',
    heroAnimClass: 'animate-skill-body-soar',
    vfxAnimClass: 'animate-skill-seraph-ray',
    strikeCount: 1,
    spreadDeg: 0,
    shake: false,
    healsAllies: true,
    scale: 1.24,
    sound: 'bell',
    spriteFilter: 'hue-rotate(-140deg) brightness(1.3) saturate(1.1)',
  },
  xmas_ginger: {
    id: 'candy_bash',
    vfxSprite: 'holy_shield',
    primaryColor: '#fb7185',
    secondaryColor: '#fef2f2',
    accentColor: '#16a34a',
    glowFilter: 'drop-shadow(0 0 22px #fb7185)',
    heroAnimClass: 'animate-skill-body-shield',
    vfxAnimClass: 'animate-skill-candy-bounce',
    strikeCount: 1,
    spreadDeg: 0,
    shake: true,
    healsAllies: true,
    scale: 0.98,
    sound: 'bell',
    spriteFilter: 'hue-rotate(140deg) saturate(1.4)',
  },
  xmas_bell: {
    id: 'jingle_chime',
    vfxSprite: 'sakura_heal',
    primaryColor: '#facc15',
    secondaryColor: '#fef9c3',
    accentColor: '#22c55e',
    glowFilter: 'drop-shadow(0 0 24px #facc15)',
    heroAnimClass: 'animate-skill-body-sway',
    vfxAnimClass: 'animate-skill-bell-ring',
    strikeCount: 2,
    spreadDeg: 24,
    shake: false,
    healsAllies: true,
    scale: 1.0,
    sound: 'bell',
    spriteFilter: 'hue-rotate(78deg) saturate(1.5) brightness(1.15)',
  },
  xmas_nutcracker: {
    id: 'saber_thrust',
    vfxSprite: 'slash_frost',
    primaryColor: '#60a5fa',
    secondaryColor: '#dbeafe',
    accentColor: '#ef4444',
    glowFilter: 'drop-shadow(0 0 24px #60a5fa)',
    heroAnimClass: 'animate-lunge-slash',
    vfxAnimClass: 'animate-skill-saber-thrust',
    strikeCount: 2,
    spreadDeg: 8,
    shake: false,
    scale: 1.08,
    sound: 'slash',
    spriteFilter: 'hue-rotate(25deg) brightness(1.15)',
  },
  xmas_reindeer: {
    id: 'aurora_horn',
    vfxSprite: 'arrow_volley',
    primaryColor: '#2dd4bf',
    secondaryColor: '#ccfbf1',
    accentColor: '#38bdf8',
    glowFilter: 'drop-shadow(0 0 24px #2dd4bf)',
    heroAnimClass: 'animate-recoil-shot',
    vfxAnimClass: 'animate-skill-horn-glide',
    strikeCount: 2,
    spreadDeg: -8,
    shake: false,
    scale: 1.04,
    sound: 'frost',
    spriteFilter: 'hue-rotate(48deg) saturate(1.35) brightness(1.15)',
  },
  xmas_krampus: {
    id: 'ember_cleave',
    vfxSprite: 'slash_fire',
    primaryColor: '#ef4444',
    secondaryColor: '#fdba74',
    accentColor: '#7f1d1d',
    glowFilter: 'drop-shadow(0 0 28px #ef4444)',
    heroAnimClass: 'animate-skill-body-reap',
    vfxAnimClass: 'animate-skill-ember-cleave',
    strikeCount: 1,
    spreadDeg: -18,
    shake: true,
    scale: 1.22,
    sound: 'punch',
    spriteFilter: 'hue-rotate(-25deg) saturate(1.55) brightness(1.05)',
  },
  xmas_frost_queen: {
    id: 'diamond_spire',
    vfxSprite: 'frost_beam',
    primaryColor: '#a5f3fc',
    secondaryColor: '#f0f9ff',
    accentColor: '#818cf8',
    glowFilter: 'drop-shadow(0 0 28px #a5f3fc)',
    heroAnimClass: 'animate-skill-body-soar',
    vfxAnimClass: 'animate-skill-diamond-spire',
    strikeCount: 2,
    spreadDeg: 10,
    shake: true,
    scale: 1.15,
    sound: 'frost',
    spriteFilter: 'hue-rotate(30deg) brightness(1.22) saturate(1.2)',
  },
  xmas_santa: {
    id: 'sleigh_slam',
    vfxSprite: 'golden_gauntlet_256',
    primaryColor: '#f43f5e',
    secondaryColor: '#fde047',
    accentColor: '#b91c1c',
    glowFilter: 'drop-shadow(0 0 30px #f43f5e)',
    heroAnimClass: 'animate-skill-body-toss',
    vfxAnimClass: 'animate-skill-sleigh-slam',
    strikeCount: 1,
    spreadDeg: 0,
    shake: true,
    scale: 1.28,
    sound: 'punch',
    spriteFilter: 'hue-rotate(-28deg) saturate(1.3)',
  },
  xmas_snow_vixen: {
    id: 'ruby_tempest',
    vfxSprite: 'meteor_fireball',
    primaryColor: '#fb7185',
    secondaryColor: '#ffe4e6',
    accentColor: '#be123c',
    glowFilter: 'drop-shadow(0 0 28px #fb7185)',
    heroAnimClass: 'animate-skill-body-sway',
    vfxAnimClass: 'animate-skill-ruby-spiral',
    strikeCount: 2,
    spreadDeg: 22,
    shake: true,
    scale: 1.12,
    sound: 'frost',
    spriteFilter: 'hue-rotate(-36deg) saturate(1.4) brightness(1.12)',
  },
  xmas_crimson_valkyrie: {
    id: 'reality_rift',
    vfxSprite: 'lily_frost_rift_256',
    primaryColor: '#f43f5e',
    secondaryColor: '#7dd3fc',
    accentColor: '#38bdf8',
    glowFilter: 'drop-shadow(0 0 32px #f43f5e)',
    heroAnimClass: 'animate-skill-body-reap',
    vfxAnimClass: 'animate-skill-reality-cleave',
    strikeCount: 1,
    spreadDeg: 0,
    shake: true,
    scale: 1.35,
    sound: 'summon',
  },
};

export function getHeroSkillConfig(spriteKey: HeroSpriteKey): HeroSkillVfxConfig {
  return HERO_SKILL_CONFIGS[spriteKey];
}
