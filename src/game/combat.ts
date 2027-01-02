import { AchievementDef, ElementalResonance, Enemy, GuildBlessings, Hero, Item, Pet, Rarity } from '../types';
import { DropTable, RARITY_META, RARITY_ORDER } from './rarity';

export interface DamageResult {
  damage: number;
  isCrit: boolean;
}

export function calculateAttackDamage(
  atk: number,
  targetDef: number,
  critChance: number,
  rngRoll: number,
  varianceRoll: number,
  critMultiplier = 1.65,
  armorIgnorePct = 0
): DamageResult {
  const effectiveDef = Math.max(0, targetDef) * (1 - Math.max(0, Math.min(1, armorIgnorePct)));
  const variance = 0.85 + Math.max(0, Math.min(1, varianceRoll)) * 0.3;
  const mitigation = 100 / (100 + effectiveDef * 0.6);
  const base = Math.max(1, Math.round(atk * variance * mitigation));
  const isCrit = rngRoll < critChance;
  return {
    damage: isCrit ? Math.round(base * critMultiplier) : base,
    isCrit,
  };
}

export interface DivineProcResult {
  isThirdStrike: boolean;
  isEnraged: boolean;
  armorIgnorePct: number;
  lightningBonus: number;
  isAoe: boolean;
  didStun: boolean;
}

export function evaluateDivineDragonStrike(params: {
  hasDragon: boolean;
  hitNumber: number;
  lowestHeroHpRatio: number;
  targetMaxHp: number;
  stunRoll: number;
}): DivineProcResult {
  if (!params.hasDragon) {
    return {
      isThirdStrike: false,
      isEnraged: false,
      armorIgnorePct: 0,
      lightningBonus: 0,
      isAoe: false,
      didStun: false,
    };
  }
  const isThirdStrike = params.hitNumber > 0 && params.hitNumber % 3 === 0;
  const isEnraged = params.lowestHeroHpRatio < 0.3;
  return {
    isThirdStrike,
    isEnraged,
    armorIgnorePct: isThirdStrike ? 0.5 : 0,
    lightningBonus: isThirdStrike ? Math.max(1, Math.round(params.targetMaxHp * 0.1)) : 0,
    isAoe: isEnraged,
    didStun: isEnraged && params.stunRoll < 0.4,
  };
}

/** Balanced RPG exponential upgrade curve: BaseCost * 1.155^(level-1) * heroMultiplier */
export function getHeroUpgradeCost(
  level: number,
  rarity: Rarity = 'common',
  multiplier = 1
): number {
  const lvl = Math.max(1, Math.floor(level));
  const base = RARITY_META[rarity].upgradeBaseCost;
  const scaling = Math.pow(1.155, lvl - 1);
  return Math.max(50, Math.round(base * scaling * multiplier));
}

export function getAscendShardCost(currentStars: number): number {
  return Math.max(20, currentStars * 20);
}

export function upgradeHeroStats(hero: Hero): Hero {
  const meta = RARITY_META[hero.rarity];
  const nextLevel = hero.level + 1;
  const lvlBonus = 1 + Math.floor((hero.level - 1) / 8) * 0.3;
  const hpInc = Math.round(meta.hpGain * hero.upgradeMultiplier * lvlBonus);
  const atkInc = Math.round(meta.atkGain * hero.upgradeMultiplier * lvlBonus);
  const defInc = Math.round(meta.defGain * hero.upgradeMultiplier * lvlBonus);
  const nextMaxHp = hero.maxHp + hpInc;
  return {
    ...hero,
    level: nextLevel,
    maxHp: nextMaxHp,
    hp: nextMaxHp,
    atk: hero.atk + atkInc,
    def: hero.def + defInc,
  };
}

export function ascendHero(hero: Hero): Hero {
  const cost = getAscendShardCost(hero.stars);
  if (hero.stars >= 6 || hero.shards < cost) return hero;
  const nextMaxHp = Math.round(hero.maxHp * 1.25);
  return {
    ...hero,
    stars: hero.stars + 1,
    shards: hero.shards - cost,
    maxHp: nextMaxHp,
    hp: nextMaxHp,
    atk: Math.round(hero.atk * 1.26),
    def: Math.round(hero.def * 1.2),
  };
}

export interface EquipmentBonuses {
  atk: number;
  def: number;
  hp: number;
  critPct: number;
  atkPct: number;
}

export interface PetBonuses {
  atkPct: number;
  hpPct: number;
  critPct: number;
  goldPct: number;
  critDmgPct: number;
  snowPct: number;
  hasDivineDragon: boolean;
}

export const MAX_EQUIPPED_ACCESSORIES = 3;

export function toggleEquipItemWithLimit(
  items: Item[],
  itemId: string,
  maxEquipped: number = MAX_EQUIPPED_ACCESSORIES
): { items: Item[]; blocked: boolean } {
  const target = items.find((it) => it.id === itemId);
  if (!target) return { items, blocked: false };
  if (target.equipped) {
    return {
      items: items.map((it) => (it.id === itemId ? { ...it, equipped: false } : it)),
      blocked: false,
    };
  }
  const equippedCount = items.filter((it) => it.equipped).length;
  if (equippedCount >= maxEquipped) {
    return { items, blocked: true };
  }
  return {
    items: items.map((it) => (it.id === itemId ? { ...it, equipped: true } : it)),
    blocked: false,
  };
}

export function computeEquipmentBonuses(items: Item[]): EquipmentBonuses {
  return items
    .filter((it) => it.equipped)
    .slice(0, MAX_EQUIPPED_ACCESSORIES)
    .reduce(
      (acc, it) => ({
        atk: acc.atk + (it.stats.atk ?? 0),
        def: acc.def + (it.stats.def ?? 0),
        hp: acc.hp + (it.stats.hp ?? 0),
        critPct: acc.critPct + (it.stats.critPct ?? 0),
        atkPct: acc.atkPct + (it.stats.atkPct ?? 0),
      }),
      { atk: 0, def: 0, hp: 0, critPct: 0, atkPct: 0 }
    );
}

export function computePetBonuses(pets: Pet[]): PetBonuses {
  return pets
    .filter((p) => p.unlocked)
    .reduce<PetBonuses>(
      (acc, p) => ({
        atkPct: acc.atkPct + (p.atkPctBonus ?? 0),
        hpPct: acc.hpPct + (p.hpPctBonus ?? 0),
        critPct: acc.critPct + (p.critPctBonus ?? 0),
        goldPct: acc.goldPct + (p.goldPctBonus ?? 0),
        critDmgPct: acc.critDmgPct + (p.critDmgPctBonus ?? 0),
        snowPct: acc.snowPct + (p.snowPctBonus ?? 0),
        hasDivineDragon: acc.hasDivineDragon || p.id === 'pet_divine_dragon',
      }),
      {
        atkPct: 0,
        hpPct: 0,
        critPct: 0,
        goldPct: 0,
        critDmgPct: 0,
        snowPct: 0,
        hasDivineDragon: false,
      }
    );
}

export function computeElementalResonance(squad: Hero[]): ElementalResonance {
  const active = squad.filter((h) => h.unlocked && h.inSquad);
  if (active.length < 2) {
    return {
      id: 'none',
      label: 'Нет резонанса',
      description: 'Поставьте в отряд 2+ героев одной или 4 разных стихий',
      atkPct: 0,
      hpPct: 0,
      critPct: 0,
      color: '#94a3b8',
      active: false,
    };
  }
  const counts: Record<Hero['element'], number> = {
    fire: 0,
    water: 0,
    nature: 0,
    light: 0,
    dark: 0,
  };
  for (const h of active) {
    counts[h.element] += 1;
  }
  const entries = (Object.entries(counts) as Array<[Hero['element'], number]>).sort((a, b) => b[1] - a[1]);
  const [topEl, topCount] = entries[0];
  const uniqueElements = entries.filter(([, c]) => c > 0).length;

  const ELEMENT_COLORS: Record<Hero['element'], string> = {
    fire: '#f97316',
    water: '#38bdf8',
    nature: '#22c55e',
    light: '#facc15',
    dark: '#c084fc',
  };
  const ELEMENT_NAMES: Record<Hero['element'], string> = {
    fire: 'Огня',
    water: 'Воды',
    nature: 'Природы',
    light: 'Света',
    dark: 'Тьмы',
  };

  if (topCount >= 4) {
    return {
      id: `mono_4_${topEl}`,
      label: `Абсолют ${ELEMENT_NAMES[topEl]} (4×)`,
      description: '+32% АТК, +25% ХП и +12% Крит отряду',
      atkPct: 32,
      hpPct: 25,
      critPct: 12,
      color: ELEMENT_COLORS[topEl],
      active: true,
    };
  }
  if (topCount === 3) {
    return {
      id: `tri_${topEl}`,
      label: `Триада ${ELEMENT_NAMES[topEl]} (3×)`,
      description: '+20% АТК, +15% ХП и +6% Крит отряду',
      atkPct: 20,
      hpPct: 15,
      critPct: 6,
      color: ELEMENT_COLORS[topEl],
      active: true,
    };
  }
  if (active.length === 4 && uniqueElements === 4) {
    return {
      id: 'rainbow_4',
      label: 'Союз стихий (4 стихии)',
      description: '+24% АТК, +20% ХП и +10% Крит отряду',
      atkPct: 24,
      hpPct: 20,
      critPct: 10,
      color: '#38bdf8',
      active: true,
    };
  }
  if (topCount >= 2) {
    return {
      id: `duo_${topEl}`,
      label: `Дуэт ${ELEMENT_NAMES[topEl]} (2×)`,
      description: '+10% АТК и +8% ХП отряду',
      atkPct: 10,
      hpPct: 8,
      critPct: 0,
      color: ELEMENT_COLORS[topEl],
      active: true,
    };
  }
  return {
    id: 'none',
    label: 'Разрозненный строй',
    description: 'Соберите 2/3/4 одной стихии или 4 разные стихии',
    atkPct: 0,
    hpPct: 0,
    critPct: 0,
    color: '#94a3b8',
    active: false,
  };
}

export function calculateSquadPower(
  heroes: Hero[],
  eqBonus: EquipmentBonuses = { atk: 0, def: 0, hp: 0, critPct: 0, atkPct: 0 },
  petBonus: PetBonuses = {
    atkPct: 0,
    hpPct: 0,
    critPct: 0,
    goldPct: 0,
    critDmgPct: 0,
    snowPct: 0,
    hasDivineDragon: false,
  },
  guildLevel = 0,
  guildBonusPctOverride?: number,
  permAtkPct = 0,
  resonanceBonus: { atkPct: number; hpPct: number; critPct: number } = { atkPct: 0, hpPct: 0, critPct: 0 }
): number {
  const guildAtkPct = guildBonusPctOverride ?? guildLevel * 5;
  const atkMult = 1 + (eqBonus.atkPct + petBonus.atkPct + guildAtkPct + permAtkPct + resonanceBonus.atkPct) / 100;
  const hpMult = 1 + (petBonus.hpPct + resonanceBonus.hpPct) / 100;
  const critMult =
    1 + ((eqBonus.critPct + petBonus.critPct + resonanceBonus.critPct) / 100) * (1 + petBonus.critDmgPct / 100);
  const squad = heroes.filter((h) => h.unlocked && h.inSquad);
  const heroPower = squad.reduce(
    (sum, h) =>
      sum +
      (h.maxHp + eqBonus.hp) * hpMult * 0.85 +
      (h.atk + eqBonus.atk) * atkMult * critMult * 5.0 +
      (h.def + eqBonus.def) * 3.0 +
      h.stars * 240 +
      h.level * 140 +
      RARITY_META[h.rarity].order * 220,
    0
  );
  return Math.round(heroPower);
}

export function rollRarity(
  table: DropTable,
  rngRoll: number,
  pityEpic = 0,
  pityLegendary = 0
): Rarity {
  const total = RARITY_ORDER.reduce((sum, r) => sum + table[r], 0);
  const clamped = Math.max(0, Math.min(0.999999, rngRoll));
  const rollVal = clamped * total;

  // Hard pity never inflates Mythic/Divine probabilities above their exact banner rates
  if (pityLegendary >= 79) {
    if (table.divine > 0 && rollVal < table.divine) return 'divine';
    if (table.mythic > 0 && rollVal < table.divine + table.mythic) return 'mythic';
    return 'legendary';
  }
  if (pityEpic >= 9) {
    if (table.divine > 0 && rollVal < table.divine) return 'divine';
    if (table.mythic > 0 && rollVal < table.divine + table.mythic) return 'mythic';
    if (table.legendary > 0 && rollVal < table.divine + table.mythic + table.legendary) return 'legendary';
    return 'epic';
  }

  let cursor = rollVal;
  const orderDesc: Rarity[] = ['divine', 'mythic', 'legendary', 'epic', 'rare', 'common'];
  for (const r of orderDesc) {
    if (table[r] <= 0) continue;
    cursor -= table[r];
    if (cursor <= 0) return r;
  }
  return 'common';
}

export function pickFromPoolByRarity<T extends { rarity: Rarity }>(
  pool: T[],
  rarity: Rarity,
  rngRoll: number
): T {
  const exact = pool.filter((p) => p.rarity === rarity);
  if (exact.length > 0) {
    return exact[Math.floor(Math.max(0, Math.min(0.9999, rngRoll)) * exact.length)];
  }
  return pool[Math.floor(Math.max(0, Math.min(0.9999, rngRoll)) * pool.length)];
}

export function getBossDistance(wave: number): number {
  const rem = wave % 5;
  return rem === 0 ? 0 : 5 - rem;
}

/**
 * Mid-core (medium difficulty) balanced wave scaling:
 * Controlled exponential growth (1.088x/wave) vs upgrade cost (1.135x/level)
 * keeps early waves brisk while creating fair S-curve boss gates every 5/10 waves.
 */
export function buildWaveEnemies(wave: number): Enemy[] {
  const w = Math.max(1, Math.floor(wave));
  // Smooth balanced scaling: crisp early waves 1..10, fair killable late waves (wave 240 ~5M instead of 204B!)
  const scale =
    w <= 10
      ? Math.pow(1.088, w - 1)
      : Math.pow(1.088, 9) * Math.pow(1.038, w - 10);
  const isBossWave = w % 5 === 0;

  if (isBossWave) {
    const bossSlot = (w / 5) % 5;
    if (bossSlot === 1) {
      return [
        {
          id: `wave_${wave}_boss`,
          name: 'Повелитель Затмения',
          level: wave + 2,
          hp: Math.round(390 * scale),
          maxHp: Math.round(390 * scale),
          atk: Math.round(30 * scale),
          spriteKey: 'eclipse_overlord',
          isBoss: true,
        },
        {
          id: `wave_${wave}_guard`,
          name: 'Теневой Призрак',
          level: wave,
          hp: Math.round(115 * scale),
          maxHp: Math.round(115 * scale),
          atk: Math.round(16 * scale),
          spriteKey: 'shadow_wraith',
          isBoss: false,
        },
      ];
    }

    if (bossSlot === 2) {
      return [
        {
          id: `wave_${wave}_boss`,
          name: 'Ледяной Титан',
          level: wave + 2,
          hp: Math.round(410 * scale),
          maxHp: Math.round(410 * scale),
          atk: Math.round(31 * scale),
          spriteKey: 'frost_titan',
          isBoss: true,
        },
        {
          id: `wave_${wave}_guard`,
          name: 'Кристальный Бес',
          level: wave,
          hp: Math.round(115 * scale),
          maxHp: Math.round(115 * scale),
          atk: Math.round(16 * scale),
          spriteKey: 'crystal_fiend',
          isBoss: false,
        },
      ];
    }

    if (bossSlot === 3) {
      return [
        {
          id: `wave_${wave}_boss`,
          name: 'Серафим Бездны',
          level: wave + 2,
          hp: Math.round(430 * scale),
          maxHp: Math.round(430 * scale),
          atk: Math.round(32 * scale),
          spriteKey: 'abyss_seraph',
          isBoss: true,
        },
        {
          id: `wave_${wave}_guard`,
          name: 'Теневой Призрак',
          level: wave,
          hp: Math.round(120 * scale),
          maxHp: Math.round(120 * scale),
          atk: Math.round(16 * scale),
          spriteKey: 'shadow_wraith',
          isBoss: false,
        },
      ];
    }

    if (bossSlot === 4) {
      return [
        {
          id: `wave_${wave}_boss`,
          name: 'Сёгун Пепла',
          level: wave + 2,
          hp: Math.round(440 * scale),
          maxHp: Math.round(440 * scale),
          atk: Math.round(33 * scale),
          spriteKey: 'inferno_shogun',
          isBoss: true,
        },
        {
          id: `wave_${wave}_guard`,
          name: 'Адский Гончий',
          level: wave,
          hp: Math.round(120 * scale),
          maxHp: Math.round(120 * scale),
          atk: Math.round(17 * scale),
          spriteKey: 'infernal_hound',
          isBoss: false,
        },
      ];
    }

    return [
      {
        id: `wave_${wave}_boss`,
        name: 'Монарх Пустоты',
        level: wave + 2,
        hp: Math.round(460 * scale),
        maxHp: Math.round(460 * scale),
        atk: Math.round(34 * scale),
        spriteKey: 'void_monarch',
        isBoss: true,
      },
      {
        id: `wave_${wave}_guard`,
        name: 'Кристальный Бес',
        level: wave,
        hp: Math.round(120 * scale),
        maxHp: Math.round(120 * scale),
        atk: Math.round(17 * scale),
        spriteKey: 'crystal_fiend',
        isBoss: false,
      },
    ];
  }

  const tier = (wave - 1) % 8;
  if (tier === 1) {
    return [
      {
        id: `wave_${wave}_e1`,
        name: 'Вендиго Бездны',
        level: wave,
        hp: Math.round(135 * scale),
        maxHp: Math.round(135 * scale),
        atk: Math.round(18 * scale),
        spriteKey: 'void_wendigo',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e2`,
        name: 'Пепельный Рыцарь',
        level: wave,
        hp: Math.round(130 * scale),
        maxHp: Math.round(130 * scale),
        atk: Math.round(18 * scale),
        spriteKey: 'ash_knight',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e3`,
        name: 'Багровая Гаргулья',
        level: wave + 1,
        hp: Math.round(130 * scale),
        maxHp: Math.round(130 * scale),
        atk: Math.round(18 * scale),
        spriteKey: 'blood_gargoyle',
        isBoss: false,
      },
    ];
  }

  if (tier === 2) {
    return [
      {
        id: `wave_${wave}_e1`,
        name: 'Исполин Разлома',
        level: wave,
        hp: Math.round(140 * scale),
        maxHp: Math.round(140 * scale),
        atk: Math.round(19 * scale),
        spriteKey: 'rift_behemoth',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e2`,
        name: 'Похититель Бездны',
        level: wave,
        hp: Math.round(125 * scale),
        maxHp: Math.round(125 * scale),
        atk: Math.round(17 * scale),
        spriteKey: 'void_stalker',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e3`,
        name: 'Теневой Самурай',
        level: wave,
        hp: Math.round(120 * scale),
        maxHp: Math.round(120 * scale),
        atk: Math.round(17 * scale),
        spriteKey: 'samurai',
        isBoss: false,
      },
    ];
  }

  if (tier === 3) {
    return [
      {
        id: `wave_${wave}_e1`,
        name: 'Кристальный Бес',
        level: wave,
        hp: Math.round(130 * scale),
        maxHp: Math.round(130 * scale),
        atk: Math.round(18 * scale),
        spriteKey: 'crystal_fiend',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e2`,
        name: 'Теневой Призрак',
        level: wave,
        hp: Math.round(125 * scale),
        maxHp: Math.round(125 * scale),
        atk: Math.round(17 * scale),
        spriteKey: 'shadow_wraith',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e3`,
        name: 'Адский Гончий',
        level: wave + 1,
        hp: Math.round(135 * scale),
        maxHp: Math.round(135 * scale),
        atk: Math.round(18 * scale),
        spriteKey: 'infernal_hound',
        isBoss: false,
      },
    ];
  }

  if (tier === 4) {
    return [
      {
        id: `wave_${wave}_e1`,
        name: 'Ледяной Змей',
        level: wave,
        hp: Math.round(138 * scale),
        maxHp: Math.round(138 * scale),
        atk: Math.round(19 * scale),
        spriteKey: 'frost_serpent',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e2`,
        name: 'Магмовый Колосс',
        level: wave,
        hp: Math.round(150 * scale),
        maxHp: Math.round(150 * scale),
        atk: Math.round(20 * scale),
        spriteKey: 'magma_colossus',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e3`,
        name: 'Чумной Алхимик',
        level: wave + 1,
        hp: Math.round(126 * scale),
        maxHp: Math.round(126 * scale),
        atk: Math.round(18 * scale),
        spriteKey: 'plague_alchemist',
        isBoss: false,
      },
    ];
  }

  if (tier === 5) {
    return [
      {
        id: `wave_${wave}_e1`,
        name: 'Грозовая Гарпия',
        level: wave,
        hp: Math.round(128 * scale),
        maxHp: Math.round(128 * scale),
        atk: Math.round(19 * scale),
        spriteKey: 'storm_harpy',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e2`,
        name: 'Железный Берсерк',
        level: wave,
        hp: Math.round(145 * scale),
        maxHp: Math.round(145 * scale),
        atk: Math.round(20 * scale),
        spriteKey: 'iron_berserker',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e3`,
        name: 'Кристальный Арахнид',
        level: wave + 1,
        hp: Math.round(134 * scale),
        maxHp: Math.round(134 * scale),
        atk: Math.round(18 * scale),
        spriteKey: 'crystal_arachnid',
        isBoss: false,
      },
    ];
  }

  if (tier === 6) {
    return [
      {
        id: `wave_${wave}_e1`,
        name: 'Проклятый Ронин',
        level: wave,
        hp: Math.round(140 * scale),
        maxHp: Math.round(140 * scale),
        atk: Math.round(19 * scale),
        spriteKey: 'cursed_ronin',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e2`,
        name: 'Маг Пустоты',
        level: wave,
        hp: Math.round(132 * scale),
        maxHp: Math.round(132 * scale),
        atk: Math.round(20 * scale),
        spriteKey: 'void_mage',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e3`,
        name: 'Ледяной Дрейк',
        level: wave + 1,
        hp: Math.round(146 * scale),
        maxHp: Math.round(146 * scale),
        atk: Math.round(19 * scale),
        spriteKey: 'ice_drake',
        isBoss: false,
      },
    ];
  }

  if (tier === 7) {
    return [
      {
        id: `wave_${wave}_e1`,
        name: 'Обсидиановый Жнец',
        level: wave,
        hp: Math.round(148 * scale),
        maxHp: Math.round(148 * scale),
        atk: Math.round(21 * scale),
        spriteKey: 'obsidian_reaper',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e2`,
        name: 'Магмовый Колосс',
        level: wave,
        hp: Math.round(152 * scale),
        maxHp: Math.round(152 * scale),
        atk: Math.round(20 * scale),
        spriteKey: 'magma_colossus',
        isBoss: false,
      },
      {
        id: `wave_${wave}_e3`,
        name: 'Чумной Алхимик',
        level: wave + 1,
        hp: Math.round(130 * scale),
        maxHp: Math.round(130 * scale),
        atk: Math.round(19 * scale),
        spriteKey: 'plague_alchemist',
        isBoss: false,
      },
    ];
  }

  return [
    {
      id: `wave_${wave}_e1`,
      name: 'Ледяной Голем',
      level: wave,
      hp: Math.round(135 * scale),
      maxHp: Math.round(135 * scale),
      atk: Math.round(18 * scale),
      spriteKey: 'golem',
      isBoss: false,
    },
    {
      id: `wave_${wave}_e2`,
      name: 'Теневой Самурай',
      level: wave,
      hp: Math.round(120 * scale),
      maxHp: Math.round(120 * scale),
      atk: Math.round(17 * scale),
      spriteKey: 'samurai',
      isBoss: false,
    },
    {
      id: `wave_${wave}_e3`,
      name: 'Багровый Они',
      level: wave + 1,
      hp: Math.round(130 * scale),
      maxHp: Math.round(130 * scale),
      atk: Math.round(18 * scale),
      spriteKey: 'oni',
      isBoss: false,
    },
  ];
}

export function getSummonCost(count: number): number {
  if (count >= 100) return 29000;
  if (count >= 10) return 3150;
  return 350;
}

export function getRubySummonCost(count: number): number {
  return count >= 10 ? 36 : 4;
}

export function getIceSummonCost(count: number): number {
  return count >= 10 ? 950 : 100;
}

/** Scaling player account XP curve so profile levels feel earned rather than instant */
export function getPlayerXpRequired(level: number): number {
  const lvl = Math.max(1, Math.floor(level));
  return Math.round(140 * Math.pow(1.16, lvl - 1));
}

/** Tighter mid-core wave economy: controlled gold income so upgrades stay rewarding */
export function computeWaveReward(
  wave: number,
  goldPctBonus = 0,
  snowPctBonus = 0,
  rubyRoll = Math.random(),
  icePctBonus = 0
): {
  gold: number;
  xp: number;
  diamonds: number;
  rubies: number;
  snowflakes: number;
  ice: number;
} {
  const w = Math.max(1, Math.floor(wave));
  const isBossWave = w % 5 === 0;
  const waveScale =
    w <= 10
      ? Math.pow(1.075, w - 1)
      : Math.pow(1.075, 9) * Math.pow(1.035, w - 10);
  const baseGold = 240 * waveScale * (isBossWave ? 3.4 : 1);
  const baseSnow = isBossWave ? 18 : 5;
  const baseIce = isBossWave ? 16 : 4;
  return {
    gold: Math.round(baseGold * (1 + Math.max(0, goldPctBonus) / 100)),
    xp: isBossWave ? 65 : 22,
    diamonds: isBossWave ? 30 : 8,
    rubies: isBossWave && rubyRoll < 0.25 ? 1 : 0,
    snowflakes: Math.round(baseSnow * (1 + Math.max(0, snowPctBonus) / 100)),
    ice: Math.round(baseIce * (1 + Math.max(0, icePctBonus) / 100)),
  };
}

/* =====================================================================
   GUILD ESCALATING PERCENT PROGRESSION + HALL BLESSINGS
   ===================================================================== */
export const GUILD_XP_PER_PERCENT = 1000;
export const GUILD_XP_PER_LEVEL = 5000;

export function getGuildBonusPct(guildLevel: number, guildXp: number): number {
  const lvl = Math.max(1, Math.floor(guildLevel));
  const xpSteps = Math.max(0, Math.floor(guildXp / GUILD_XP_PER_PERCENT));
  return lvl * 5 + xpSteps;
}

export function getGuildDonateCost(guildLevel: number, guildXp: number): number {
  const totalPct = getGuildBonusPct(guildLevel, guildXp);
  const stepsBought = Math.max(0, totalPct - 5);
  return Math.round(1800 + stepsBought * 1400 + stepsBought * stepsBought * 35);
}

export function getGuildBlessingCost(level: number, kind: 'atk' | 'gold' | 'crit'): number {
  const lvl = Math.max(0, Math.floor(level));
  const base = kind === 'atk' ? 4500 : kind === 'gold' ? 3600 : 6200;
  return Math.round(base * Math.pow(1.42, lvl));
}

export function getGuildBlessingsTotals(blessings?: GuildBlessings): {
  atkPct: number;
  goldPct: number;
  critPct: number;
} {
  const b = blessings ?? { atkLv: 0, goldLv: 0, critLv: 0 };
  return {
    atkPct: Math.max(0, Math.floor(b.atkLv)) * 8,
    goldPct: Math.max(0, Math.floor(b.goldLv)) * 10,
    critPct: Math.max(0, Math.floor(b.critLv)) * 2,
  };
}

export function getGuildRankTitle(guildLevel: number): string {
  if (guildLevel >= 25) return 'Вечный Легион Авроры';
  if (guildLevel >= 15) return 'Цитадель Багровой Звезды';
  if (guildLevel >= 8) return 'Орден Драконьего Пламени';
  if (guildLevel >= 3) return 'Стражи Северного Рубежа';
  return 'Братство Первого Снега';
}

/* =====================================================================
   GUILD EXPEDITIONS («ЭКСПЕДИЦИИ ОРДЕНА»)
   ===================================================================== */
export interface GuildExpeditionDef {
  id: string;
  title: string;
  subtitle: string;
  minGuildLevel: number;
  cooldownMs: number;
  goldReward: number;
  diamondsReward: number;
  iceReward: number;
  guildXpReward: number;
  iconKey: 'expeditionMap' | 'guildWarBanners' | 'guildTreasury' | 'guildDragonEye';
}

export const GUILD_EXPEDITIONS: GuildExpeditionDef[] = [
  {
    id: 'exp_frost_patrol',
    title: 'Дозор Ледяного Тракта',
    subtitle: 'Разведка северных дорог и расчистка застав от разбойников.',
    minGuildLevel: 1,
    cooldownMs: 30 * 60 * 1000,
    goldReward: 2800,
    diamondsReward: 95,
    iceReward: 120,
    guildXpReward: 500,
    iconKey: 'expeditionMap',
  },
  {
    id: 'exp_caravan_guard',
    title: 'Конвой Казначейства',
    subtitle: 'Сопровождение зимнего обоза с сундуками и золотом Ордена.',
    minGuildLevel: 2,
    cooldownMs: 60 * 60 * 1000,
    goldReward: 7200,
    diamondsReward: 180,
    iceReward: 320,
    guildXpReward: 900,
    iconKey: 'guildTreasury',
  },
  {
    id: 'exp_rift_vanguard',
    title: 'Штурм Разлома',
    subtitle: 'Боевой рейд знаменосцев на аванпосты монстров бездны.',
    minGuildLevel: 4,
    cooldownMs: 2 * 60 * 60 * 1000,
    goldReward: 16500,
    diamondsReward: 340,
    iceReward: 850,
    guildXpReward: 1600,
    iconKey: 'guildWarBanners',
  },
  {
    id: 'exp_eclipse_hunt',
    title: 'Охота Ока Затмения',
    subtitle: 'Элитная экспедиция гильдии за редким льдом и алмазами.',
    minGuildLevel: 6,
    cooldownMs: 4 * 60 * 60 * 1000,
    goldReward: 36000,
    diamondsReward: 680,
    iceReward: 2400,
    guildXpReward: 2800,
    iconKey: 'guildDragonEye',
  },
];

export function getExpeditionScaledReward(
  exp: GuildExpeditionDef,
  guildLevel: number
): { gold: number; diamonds: number; ice: number; guildXp: number } {
  const mult = 1 + Math.max(0, guildLevel - 1) * 0.14;
  return {
    gold: Math.round(exp.goldReward * mult),
    diamonds: Math.round(exp.diamondsReward * (1 + Math.max(0, guildLevel - 1) * 0.08)),
    ice: Math.round(exp.iceReward * mult),
    guildXp: exp.guildXpReward,
  };
}

/* =====================================================================
   ICE TOWER («ЛЕДЯНАЯ БАШНЯ») EVENT HELPERS (500 FLOORS) & EVENT SHOP
   ===================================================================== */
export const ICE_TOWER_MAX_FLOORS = 500;
export const ICE_TOWER_MILESTONE_FLOORS = [50, 100, 200, 300, 400, 500] as const;

export const EVENT_SHOP_VALKYRIE_COST = {
  ice: 500_000,
  snowflakes: 100_000,
} as const;

export interface EventShopOffer {
  id: 'ev_frost_chest' | 'ev_snow_elixir' | 'ev_cryo_shards' | 'ev_hero_shard_pack';
  title: string;
  subtitle: string;
  iceCost: number;
  snowCost: number;
  diamondsGain?: number;
  goldGain?: number;
  rubiesGain?: number;
  bonfireLevels?: number;
  barrierLevels?: number;
}

export const EVENT_SHOP_OFFERS: EventShopOffer[] = [
  {
    id: 'ev_snow_elixir',
    title: 'Костёр Вечного Пламени +2',
    subtitle: 'Мгновенно повышает уровень Костра Башни на +2 для штурма этажей.',
    iceCost: 1400,
    snowCost: 450,
    bonfireLevels: 2,
  },
  {
    id: 'ev_cryo_shards',
    title: 'Тепловой Барьер +2',
    subtitle: 'Укрепляет защиту отряда в Башне на +2 уровня (+36% АТК в Башне).',
    iceCost: 1900,
    snowCost: 600,
    barrierLevels: 2,
  },
  {
    id: 'ev_frost_chest',
    title: 'Зимний Ларь События',
    subtitle: 'Дарит +420 алмазов и +28 000 золота из казны ледяной ярмарки.',
    iceCost: 2400,
    snowCost: 850,
    diamondsGain: 420,
    goldGain: 28000,
  },
  {
    id: 'ev_hero_shard_pack',
    title: 'Кристальный Алтарь Башни',
    subtitle: 'Дарит +3 рубина и +1 100 алмазов за ресурсы зимнего ивента.',
    iceCost: 6500,
    snowCost: 2200,
    rubiesGain: 3,
    diamondsGain: 1100,
  },
];

export function getFrostbiteSlowPct(floor: number, bonfireLevel: number): number {
  const f = Math.max(1, Math.min(ICE_TOWER_MAX_FLOORS, Math.floor(floor)));
  const rawCold = 12 + Math.min(49, f - 1) * 1.1 + Math.max(0, f - 50) * 0.08;
  const warmth = Math.max(0, Math.floor(bonfireLevel)) * 6;
  return Math.round(Math.max(0, Math.min(78, rawCold - warmth)));
}

export function getBonfireCost(bonfireLevel: number): number {
  const lvl = Math.max(0, Math.floor(bonfireLevel));
  return Math.round(25 * Math.pow(1.42, lvl));
}

export function getThermalBarrierCost(barrierLevel: number): number {
  const lvl = Math.max(0, Math.floor(barrierLevel));
  return Math.round(35 * Math.pow(1.45, lvl));
}

export function getThermalBarrierBonusPct(barrierLevel: number): number {
  return Math.max(0, Math.floor(barrierLevel)) * 18;
}

export function getFrostResonancePct(bestFloor: number): number {
  return Math.floor(Math.max(0, bestFloor) / 25) * 4;
}

export function getFrostbladeCost(level = 0): number {
  const lvl = Math.max(0, Math.floor(level));
  return Math.round(90 * Math.pow(1.52, lvl));
}

export function getFrostbladeBonus(level = 0): { dmgPct: number; critPct: number } {
  const lvl = Math.max(0, Math.floor(level));
  return {
    dmgPct: lvl * 22,
    critPct: Math.min(60, lvl * 6),
  };
}

export function getEmberHeartCost(level = 0): number {
  const lvl = Math.max(0, Math.floor(level));
  return Math.round(135 * Math.pow(1.58, lvl));
}

export function getEmberHeartMeteorMult(level = 0): number {
  const lvl = Math.max(0, Math.floor(level));
  return lvl <= 0 ? 0 : 2.2 + (lvl - 1) * 0.7;
}

export function getIceChaliceCost(level = 0): number {
  const lvl = Math.max(0, Math.floor(level));
  return Math.round(115 * Math.pow(1.56, lvl));
}

export function getIceChaliceIcePct(level = 0): number {
  const lvl = Math.max(0, Math.floor(level));
  return lvl * 18;
}

export function getIceTowerFloorEnemy(floor: number): Enemy {
  const f = Math.max(1, Math.min(ICE_TOWER_MAX_FLOORS, Math.floor(floor)));
  const isMilestoneBoss = f % 50 === 0;
  const isGrandBoss = f % 10 === 0;
  const isMiniBoss = f % 5 === 0 && !isGrandBoss;
  const scale =
    f <= 50
      ? Math.pow(1.11, f - 1)
      : Math.pow(1.11, 49) * Math.pow(1.012, f - 50);
  const baseHp = isMilestoneBoss ? 920 : isGrandBoss ? 680 : isMiniBoss ? 440 : 195;
  const baseAtk = isMilestoneBoss ? 40 : isGrandBoss ? 34 : isMiniBoss ? 24 : 14;

  const spritePool: Array<{ name: string; key: Enemy['spriteKey'] }> = [
    { name: 'Ледяной Голем', key: 'golem' },
    { name: 'Ледяной Змей', key: 'frost_serpent' },
    { name: 'Кристальный Арахнид', key: 'crystal_arachnid' },
    { name: 'Ледяной Дрейк', key: 'ice_drake' },
    { name: 'Вендиго Бездны', key: 'void_wendigo' },
    { name: 'Грозовая Гарпия', key: 'storm_harpy' },
  ];
  const pick = spritePool[(f - 1) % spritePool.length];

  const bossKey: Enemy['spriteKey'] = isMilestoneBoss
    ? 'void_monarch'
    : isGrandBoss
    ? f > 150
      ? 'frost_titan'
      : 'rift_behemoth'
    : 'blizzard_lord';

  return {
    id: `tower_floor_${f}`,
    name: isMilestoneBoss
      ? `Архивладыка Престола (${f} эт.)`
      : isGrandBoss
      ? `Страж Вечной Мерзлоты (${f} эт.)`
      : isMiniBoss
      ? `Повелитель Метели (${f} эт.)`
      : `${pick.name} (${f} эт.)`,
    level: f,
    hp: Math.round(baseHp * scale),
    maxHp: Math.round(baseHp * scale),
    atk: Math.round(baseAtk * scale),
    spriteKey: isMilestoneBoss || isGrandBoss || isMiniBoss ? bossKey : pick.key,
    isBoss: isMiniBoss || isGrandBoss || isMilestoneBoss,
  };
}

export function getIceTowerFloorReward(
  floor: number,
  icePctBonus = 0,
  chestAlreadyClaimed = false
): {
  ice: number;
  chestIce: number;
  snowflakes: number;
  diamonds: number;
  isChestFloor: boolean;
  isGrandChest: boolean;
  isMilestoneChest: boolean;
} {
  const f = Math.max(1, Math.min(ICE_TOWER_MAX_FLOORS, Math.floor(floor)));
  const isMilestoneChest = f % 50 === 0;
  const isGrandChest = f % 10 === 0;
  const isChestFloor = f % 5 === 0;
  const mult = 1 + Math.max(0, icePctBonus) / 100;
  const killIce = Math.round((8 + f * 3.8 + Math.floor(f / 50) * 65) * mult);
  const chestIce =
    isChestFloor && !chestAlreadyClaimed
      ? Math.round((isMilestoneChest ? 2200 + f * 35 : isGrandChest ? 140 + f * 12 : 55 + f * 4.5) * mult)
      : 0;
  return {
    ice: killIce,
    chestIce,
    snowflakes:
      isChestFloor && !chestAlreadyClaimed
        ? isMilestoneChest
          ? 850 + f * 4
          : isGrandChest
          ? 65 + Math.floor(f * 0.4)
          : 22 + Math.floor(f * 0.2)
        : 4 + Math.floor(f * 0.35),
    diamonds:
      isMilestoneChest && !chestAlreadyClaimed
        ? 180
        : isGrandChest && !chestAlreadyClaimed
        ? 35
        : isChestFloor && !chestAlreadyClaimed
        ? 12
        : 0,
    isChestFloor,
    isGrandChest,
    isMilestoneChest,
  };
}

/* =====================================================================
   DAILY QUEST RESET HELPERS
   ===================================================================== */
export function getCurrentQuestDayKey(nowMs = Date.now()): string {
  const d = new Date(nowMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getNextQuestResetMs(nowMs = Date.now()): number {
  const d = new Date(nowMs);
  const nextMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, nextMidnight.getTime() - nowMs);
}

export function shouldResetDailyQuests(savedDayKey: string | undefined, nowMs = Date.now()): boolean {
  if (!savedDayKey) return false;
  return savedDayKey !== getCurrentQuestDayKey(nowMs);
}

/* =====================================================================
   PERMANENT MILESTONE ACHIEVEMENTS («ДОСТИЖЕНИЯ»)
   ===================================================================== */
export const ACHIEVEMENTS_POOL: AchievementDef[] = [
  {
    id: 'ach_wave_15',
    title: 'Покоритель Мороза I',
    description: 'Дойдите до 15-й волны приключений.',
    metric: 'bestWave',
    target: 15,
    rewardDiamonds: 750,
    rewardRubies: 2,
    rewardGold: 15000,
  },
  {
    id: 'ach_wave_50',
    title: 'Легенда Зимних Врат',
    description: 'Дойдите до 50-й волны приключений.',
    metric: 'bestWave',
    target: 50,
    rewardDiamonds: 2500,
    rewardRubies: 6,
    rewardGold: 75000,
  },
  {
    id: 'ach_wave_100',
    title: 'Владыка Вечной Зимы',
    description: 'Дойдите до 100-й волны приключений.',
    metric: 'bestWave',
    target: 100,
    rewardDiamonds: 7500,
    rewardRubies: 15,
    rewardGold: 250000,
  },
  {
    id: 'ach_heroes_8',
    title: 'Сбор Ордена',
    description: 'Откройте 8 разных героев в коллекции.',
    metric: 'unlockedHeroes',
    target: 8,
    rewardDiamonds: 1200,
    rewardRubies: 3,
    rewardGold: 25000,
  },
  {
    id: 'ach_heroes_18',
    title: 'Великая Армия',
    description: 'Откройте 18 героев в коллекции.',
    metric: 'unlockedHeroes',
    target: 18,
    rewardDiamonds: 4500,
    rewardRubies: 10,
    rewardGold: 120000,
  },
  {
    id: 'ach_pets_3',
    title: 'Хранитель Зверей',
    description: 'Откройте 3 боевых питомцев.',
    metric: 'unlockedPets',
    target: 3,
    rewardDiamonds: 1800,
    rewardRubies: 5,
    rewardGold: 40000,
  },
  {
    id: 'ach_tower_25',
    title: 'Восходитель Башни',
    description: 'Покорите 25-й этаж Ледяной Башни.',
    metric: 'towerBestFloor',
    target: 25,
    rewardDiamonds: 3500,
    rewardRubies: 8,
    rewardGold: 90000,
  },
  {
    id: 'ach_bosses_25',
    title: 'Сокрушитель Боссов',
    description: 'Победите 25 волн с боссами.',
    metric: 'bossesCleared',
    target: 25,
    rewardDiamonds: 2200,
    rewardRubies: 6,
    rewardGold: 60000,
  },
];

export function getAchievementProgressValue(
  def: AchievementDef,
  stats: {
    bestWave: number;
    unlockedHeroes: number;
    unlockedPets: number;
    bossesCleared: number;
    towerBestFloor: number;
    summonsDone: number;
    guildLevel: number;
  }
): number {
  return Math.max(0, stats[def.metric] ?? 0);
}

/* =====================================================================
   WAVE VICTORY & LILY CRIMSON ICE PURE COMBAT HELPERS
   ===================================================================== */
export function areWaveEnemiesDefeated(wave: number, enemies: Enemy[]): boolean {
  if (!Array.isArray(enemies) || enemies.length === 0) return false;
  const prefix = `wave_${wave}_`;
  return enemies.every((e) => e.id.startsWith(prefix) && e.hp <= 0);
}

export function shouldLilySkipHealing(spriteKey: string): boolean {
  return spriteKey === 'xmas_crimson_valkyrie';
}

export function crystallizeLilyDamage(
  currentCrystals: number,
  gain = 2
): { nextCrystals: number; triggeredTimeFreeze: boolean } {
  const cur = Math.max(0, Math.min(10, Math.floor(currentCrystals)));
  const nextCrystals = Math.min(10, cur + Math.max(0, Math.floor(gain)));
  return {
    nextCrystals,
    triggeredTimeFreeze: nextCrystals >= 10,
  };
}

export function shatterLilyCrystals(currentCrystals: number): {
  shatteredCount: number;
  didFreezeTime: boolean;
  fragileApplied: boolean;
  damageMultiplier: number;
} {
  const shatteredCount = Math.max(0, Math.min(10, Math.floor(currentCrystals)));
  if (shatteredCount <= 0) {
    return {
      shatteredCount: 0,
      didFreezeTime: false,
      fragileApplied: false,
      damageMultiplier: 1,
    };
  }
  return {
    shatteredCount,
    didFreezeTime: shatteredCount >= 10,
    fragileApplied: true,
    damageMultiplier: 1 + shatteredCount * 0.14,
  };
}

export function stripEnemyElementOnHit(turns = 2): number {
  return Math.max(1, Math.floor(turns));
}

export function consumeStrippedElementTurn(turns: number): {
  remainingTurns: number;
  atkMultiplier: number;
} {
  const active = Math.max(0, Math.floor(turns));
  if (active <= 0) {
    return { remainingTurns: 0, atkMultiplier: 1 };
  }
  return {
    remainingTurns: active - 1,
    atkMultiplier: 0.78,
  };
}


