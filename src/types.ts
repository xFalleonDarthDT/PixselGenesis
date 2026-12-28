export type TabType = 'battle' | 'heroes' | 'inventory' | 'pets' | 'guild' | 'shop' | 'ranks' | 'event';

export type HeroSpriteKey = 'captain' | 'knight' | 'alchemist' | 'sniper' | 'kunoichi';
export type EnemySpriteKey = 'samurai' | 'oni' | 'boss';
export type ItemSpriteKey = 'flame_sword' | 'mithril_armor' | 'mana_crystal';
export type PetSpriteKey = 'dragon' | 'samurai_cat' | 'forest_spirit';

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
  skillName: string;
  skillDescription: string;
  unlocked: boolean;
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
  kind: 'beam' | 'bomb' | 'slash' | 'ult';
}
