export type TabType =
  | 'battle'
  | 'heroes'
  | 'inventory'
  | 'pets'
  | 'guild'
  | 'quests'
  | 'shop'
  | 'ranks'
  | 'event';

export type HeroSpriteKey =
  | 'captain'
  | 'knight'
  | 'alchemist'
  | 'sniper'
  | 'kunoichi'
  | 'frost_mage'
  | 'aurora_ronin'
  | 'festival_brawler';

export type EnemySpriteKey = 'samurai' | 'oni' | 'boss' | 'golem' | 'blizzard_lord';
export type ItemSpriteKey = 'flame_sword' | 'mithril_armor' | 'mana_crystal' | 'frost_blade' | 'winter_coat';
export type PetSpriteKey = 'dragon' | 'samurai_cat' | 'forest_spirit';

export type AttackStyle =
  | 'slash'
  | 'frost_slash'
  | 'frost_beam'
  | 'gauntlet'
  | 'bullet_volley'
  | 'bomb'
  | 'shield_bash'
  | 'shadow_dash';

export type ShaderMode = 'off' | 'vanilla' | 'aurora' | 'crt';
export type SnowDensity = 'off' | 'light' | 'medium' | 'blizzard';
export type ArenaTheme = 'winter' | 'shrine';

export interface GameSettings {
  playerName: string;
  shaderMode: ShaderMode;
  snowDensity: SnowDensity;
  arenaTheme: ArenaTheme;
  screenShake: boolean;
  soundEnabled: boolean;
  sfxVolume: number; // 0 to 1
}

export interface Hero {
  id: string;
  name: string;
  title: string;
  element: 'fire' | 'water' | 'nature' | 'light' | 'dark';
  stars: number;
  level: number;
  maxLevel: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  speed: number;
  energy: number;
  maxEnergy: number;
  spriteKey: HeroSpriteKey;
  attackStyle: AttackStyle;
  skillName: string;
  skillDescription: string;
  unlocked: boolean;
  inSquad: boolean;
  role: 'warrior' | 'mage' | 'sniper' | 'support' | 'tank';
}

export interface Enemy {
  id: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  spriteKey: EnemySpriteKey;
  isBoss: boolean;
}

export interface Item {
  id: string;
  name: string;
  type: 'weapon' | 'armor' | 'accessory' | 'potion' | 'shard';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  stats: {
    atk?: number;
    hp?: number;
    def?: number;
  };
  spriteKey: ItemSpriteKey;
  count: number;
  description: string;
}

export interface Pet {
  id: string;
  name: string;
  level: number;
  bonus: string;
  unlocked: boolean;
  spriteKey: PetSpriteKey;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  target: number;
  progressKey: 'wavesCleared' | 'heroesUpgraded' | 'summonsDone' | 'eventClaimed' | 'shaderUsed' | 'treesClicked';
  rewardDiamonds: number;
  rewardGold: number;
  claimed: boolean;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  isCrit?: boolean;
}

export interface Projectile {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  kind: 'beam' | 'frost_beam' | 'bomb' | 'slash' | 'frost_slash' | 'gauntlet' | 'shadow_dash' | 'ult' | 'heal';
}
