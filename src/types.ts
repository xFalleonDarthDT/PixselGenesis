export type TabType = 'battle' | 'heroes' | 'inventory' | 'pets' | 'guild' | 'shop' | 'ranks' | 'event';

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
  avatar: string;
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
  avatar: string;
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
  icon: string;
  count: number;
  description: string;
}

export interface Pet {
  id: string;
  name: string;
  level: number;
  bonus: string;
  unlocked: boolean;
  avatar: string;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  isCrit?: boolean;
}
