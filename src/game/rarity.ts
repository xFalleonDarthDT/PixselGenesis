import { Rarity } from '../types';

export interface RarityMeta {
  id: Rarity;
  label: string;
  shortLabel: string;
  color: string;
  borderClass: string;
  bgCardClass: string;
  badgeClass: string;
  textClass: string;
  glowShadow: string;
  upgradeBaseCost: number;
  hpGain: number;
  atkGain: number;
  defGain: number;
  dupShards: number;
  order: number;
}

export const RARITY_ORDER: Rarity[] = ['common', 'rare', 'epic', 'legendary', 'mythic', 'divine'];
export const BASE_RARITY_ORDER: Rarity[] = ['common', 'rare', 'epic', 'legendary', 'mythic'];

export const RARITY_META: Record<Rarity, RarityMeta> = {
  common: {
    id: 'common',
    label: 'Обычный',
    shortLabel: 'ОБЫЧ',
    color: '#22c55e',
    borderClass: 'border-emerald-400',
    bgCardClass: 'bg-gradient-to-b from-[#164a38]/95 to-[#103329]/95',
    badgeClass: 'bg-emerald-500 text-white border-emerald-200',
    textClass: 'text-emerald-200',
    glowShadow: '0 0 14px rgba(34, 197, 94, 0.36)',
    upgradeBaseCost: 45,
    hpGain: 280,
    atkGain: 52,
    defGain: 20,
    dupShards: 10,
    order: 1,
  },
  rare: {
    id: 'rare',
    label: 'Редкий',
    shortLabel: 'РЕДК',
    color: '#3b82f6',
    borderClass: 'border-sky-400',
    bgCardClass: 'bg-gradient-to-b from-[#1a3f75]/95 to-[#122b52]/95',
    badgeClass: 'bg-blue-500 text-white border-sky-200',
    textClass: 'text-sky-200',
    glowShadow: '0 0 16px rgba(56, 189, 248, 0.4)',
    upgradeBaseCost: 85,
    hpGain: 620,
    atkGain: 115,
    defGain: 42,
    dupShards: 15,
    order: 2,
  },
  epic: {
    id: 'epic',
    label: 'Эпический',
    shortLabel: 'ЭПИК',
    color: '#a855f7',
    borderClass: 'border-purple-400',
    bgCardClass: 'bg-gradient-to-b from-[#3d236b]/95 to-[#261647]/95',
    badgeClass: 'bg-purple-500 text-white border-purple-200',
    textClass: 'text-purple-200',
    glowShadow: '0 0 18px rgba(168, 85, 247, 0.45)',
    upgradeBaseCost: 165,
    hpGain: 1250,
    atkGain: 245,
    defGain: 88,
    dupShards: 20,
    order: 3,
  },
  legendary: {
    id: 'legendary',
    label: 'Легендарный',
    shortLabel: 'ЛЕГЕНД',
    color: '#facc15',
    borderClass: 'border-yellow-300',
    bgCardClass: 'bg-gradient-to-b from-[#4a3a16]/95 to-[#2e240f]/95',
    badgeClass: 'bg-yellow-400 text-[#0b1320] border-yellow-100',
    textClass: 'text-yellow-200',
    glowShadow: '0 0 20px rgba(250, 204, 21, 0.5)',
    upgradeBaseCost: 310,
    hpGain: 2550,
    atkGain: 510,
    defGain: 175,
    dupShards: 30,
    order: 4,
  },
  mythic: {
    id: 'mythic',
    label: 'Мифический',
    shortLabel: 'МИФИК',
    color: '#ef4444',
    borderClass: 'border-rose-400',
    bgCardClass: 'bg-gradient-to-b from-[#591b29]/95 to-[#33111a]/95',
    badgeClass: 'bg-rose-500 text-white border-rose-200',
    textClass: 'text-rose-200',
    glowShadow: '0 0 24px rgba(244, 63, 94, 0.6)',
    upgradeBaseCost: 580,
    hpGain: 5200,
    atkGain: 1080,
    defGain: 340,
    dupShards: 40,
    order: 5,
  },
  divine: {
    id: 'divine',
    label: 'Божественный',
    shortLabel: 'БОЖ.',
    color: '#38bdf8',
    borderClass: 'border-cyan-300',
    bgCardClass: 'bg-gradient-to-br from-[#164075]/95 via-[#28246b]/95 to-[#442359]/95',
    badgeClass: 'bg-gradient-to-r from-amber-300 via-cyan-300 to-violet-300 text-[#07101f] border-white font-extrabold',
    textClass: 'text-cyan-200',
    glowShadow: '0 0 28px rgba(56, 189, 248, 0.72), 0 0 44px rgba(250, 204, 21, 0.35)',
    upgradeBaseCost: 850,
    hpGain: 9800,
    atkGain: 1950,
    defGain: 620,
    dupShards: 60,
    order: 6,
  },
};

export interface DropTable {
  common: number;
  rare: number;
  epic: number;
  legendary: number;
  mythic: number;
  divine: number;
}

export const HERO_CHEST_RATES: DropTable = {
  common: 63.7,
  rare: 27,
  epic: 8.4,
  legendary: 0.85,
  mythic: 0.05,
  divine: 0,
};

export const MYTHIC_CHEST_RATES: DropTable = {
  common: 47,
  rare: 34,
  epic: 16.5,
  legendary: 2.25,
  mythic: 0.25,
  divine: 0,
};

export const XMAS_CHEST_RATES: DropTable = {
  common: 61,
  rare: 28.5,
  epic: 9.4,
  legendary: 1.0,
  mythic: 0.1,
  divine: 0,
};

export const PET_CHEST_RATES: DropTable = {
  common: 62,
  rare: 27.5,
  epic: 9.2,
  legendary: 1.05,
  mythic: 0.15,
  divine: 0.1,
};

export const ACCESSORY_CHEST_RATES: DropTable = {
  common: 61.5,
  rare: 28,
  epic: 9.3,
  legendary: 1.05,
  mythic: 0.15,
  divine: 0,
};

export interface GoldPack {
  id: string;
  diamondsCost: number;
  originalDiamondsCost?: number;
  goldAmount: number;
  label: string;
  visual: 'stack' | 'bag' | 'chest' | 'vault' | 'hoard';
  bonusTag?: string;
  featured?: boolean;
}

export interface GemPack {
  id: string;
  label: string;
  gemsAmount: number;
  rubyCost: number;
  originalRubyCost?: number;
  visual: 'handful' | 'pouch' | 'chest' | 'mountain';
  badge?: string;
  featured?: boolean;
}

export const SPEED_UNLOCK_COSTS = {
  speed2x: 1200,
  speed4x: 4500,
} as const;

export const SPEED_ORIGINAL_COSTS = {
  speed2x: 2400,
  speed4x: 9000,
} as const;

export const FREE_GEM_COOLDOWN_MS = 30 * 60 * 1000;

/** Rebalanced crystal packs with higher ruby scarcity */
export const GEM_PACKS: GemPack[] = [
  {
    id: 'gem_handful',
    label: 'Горсть кристаллов',
    gemsAmount: 60,
    rubyCost: 0,
    visual: 'handful',
    badge: 'БЕСПЛАТНО',
  },
  {
    id: 'gem_pouch',
    label: 'Мешок кристаллов',
    gemsAmount: 250,
    rubyCost: 8,
    visual: 'pouch',
  },
  {
    id: 'gem_chest',
    label: 'Сундук кристаллов',
    gemsAmount: 900,
    rubyCost: 22,
    originalRubyCost: 32,
    visual: 'chest',
    badge: 'ХИТ -31%',
  },
  {
    id: 'gem_mountain',
    label: 'Гора кристаллов',
    gemsAmount: 2600,
    rubyCost: 50,
    originalRubyCost: 85,
    visual: 'mountain',
    badge: 'АКЦИЯ -41%',
    featured: true,
  },
];

/** Tiered gold packs with bold red struck-through old prices on promo bundles */
export const GOLD_PACKS: GoldPack[] = [
  { id: 'gp_100', diamondsCost: 100, goldAmount: 15000, label: 'Стопка монет', visual: 'stack' },
  {
    id: 'gp_500',
    diamondsCost: 500,
    originalDiamondsCost: 650,
    goldAmount: 85000,
    label: 'Кошель путника',
    visual: 'bag',
    bonusTag: '+15%',
  },
  {
    id: 'gp_1500',
    diamondsCost: 1500,
    originalDiamondsCost: 2000,
    goldAmount: 280000,
    label: 'Мешок золота',
    visual: 'chest',
    bonusTag: 'ХИТ -25%',
  },
  {
    id: 'gp_4000',
    diamondsCost: 4000,
    originalDiamondsCost: 6000,
    goldAmount: 880000,
    label: 'Ящик казначея',
    visual: 'vault',
    bonusTag: 'ВЫГОДА -33%',
  },
  {
    id: 'gp_10000',
    diamondsCost: 10000,
    originalDiamondsCost: 20000,
    goldAmount: 2500000,
    label: 'Гора золота',
    visual: 'hoard',
    bonusTag: 'АКЦИЯ -50%',
    featured: true,
  },
];

export interface SpecialStoreOffer {
  id: 'buff_gold' | 'buff_ice' | 'buff_atk' | 'bundle_explorer' | 'bundle_emperor';
  label: string;
  description: string;
  diamondsCost: number;
  originalDiamondsCost?: number;
  permanentBuffKey?: 'goldBoostOwned' | 'iceBoostOwned' | 'atkBoostOwned';
  badge?: string;
  rewards?: {
    ice?: number;
    snowflakes?: number;
    gold?: number;
    rubies?: number;
  };
}

export const SPECIAL_STORE_OFFERS: SpecialStoreOffer[] = [
  {
    id: 'buff_gold',
    label: 'Благословение Золота',
    description: '+25% золота со всех волн и боссов навсегда.',
    diamondsCost: 1800,
    originalDiamondsCost: 3000,
    permanentBuffKey: 'goldBoostOwned',
    badge: 'НАВСЕГДА',
  },
  {
    id: 'buff_ice',
    label: 'Печать Вечной Зимы',
    description: '+30% осколков Льда на арене и в Ледяной башне навсегда.',
    diamondsCost: 2200,
    originalDiamondsCost: 3600,
    permanentBuffKey: 'iceBoostOwned',
    badge: 'ЗИМА',
  },
  {
    id: 'buff_atk',
    label: 'Клинок Ярости',
    description: '+15% к атаке всего отряда навсегда.',
    diamondsCost: 2800,
    originalDiamondsCost: 4500,
    permanentBuffKey: 'atkBoostOwned',
    badge: 'СИЛА',
  },
  {
    id: 'bundle_explorer',
    label: 'Сундук Исследователя',
    description: '+220 Льда, +450 снежинок и +350K золота.',
    diamondsCost: 850,
    originalDiamondsCost: 1500,
    badge: 'ХИТ x3',
    rewards: { ice: 220, snowflakes: 450, gold: 350000 },
  },
  {
    id: 'bundle_emperor',
    label: 'Ларец Императора',
    description: '+650 Льда, +1.2K снежинок, +1.2M золота и +15 рубинов.',
    diamondsCost: 2400,
    originalDiamondsCost: 4500,
    badge: 'ЭЛИТ x4',
    rewards: { ice: 650, snowflakes: 1200, gold: 1200000, rubies: 15 },
  },
];

export function compareRarity(a: Rarity, b: Rarity): number {
  return RARITY_META[a].order - RARITY_META[b].order;
}

export function getHighestRarity(rarities: Rarity[]): Rarity {
  return rarities.reduce<Rarity>(
    (best, r) => (compareRarity(r, best) > 0 ? r : best),
    'common'
  );
}
