import { Enemy, Hero, Item, Pet, Rarity } from '../types';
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

export function getHeroUpgradeCost(
  level: number,
  rarity: Rarity = 'common',
  multiplier = 1
): number {
  const lvl = Math.max(1, Math.floor(level));
  const base = RARITY_META[rarity].upgradeBaseCost;
  const scaling = 1 + (lvl - 1) * 0.055;
  return Math.max(30, Math.round(base * lvl * scaling * multiplier));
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

export function computeEquipmentBonuses(items: Item[]): EquipmentBonuses {
  return items
    .filter((it) => it.equipped)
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
  guildLevel = 0
): number {
  const guildAtkPct = guildLevel * 5;
  const atkMult = 1 + (eqBonus.atkPct + petBonus.atkPct + guildAtkPct) / 100;
  const hpMult = 1 + petBonus.hpPct / 100;
  const critMult = 1 + ((eqBonus.critPct + petBonus.critPct) / 100) * (1 + petBonus.critDmgPct / 100);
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
    if (rollVal < table.divine) return 'divine';
    if (rollVal < table.divine + table.mythic) return 'mythic';
    return 'legendary';
  }
  if (pityEpic >= 9) {
    if (rollVal < table.divine) return 'divine';
    if (rollVal < table.divine + table.mythic) return 'mythic';
    if (rollVal < table.divine + table.mythic + table.legendary) return 'legendary';
    return 'epic';
  }

  let cursor = rollVal;
  const orderDesc: Rarity[] = ['divine', 'mythic', 'legendary', 'epic', 'rare', 'common'];
  for (const r of orderDesc) {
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
 * Balanced wave scaling with smoother HP curve and 8 total enemies
 * (keeping all 4 original enemies + rotating in the 4 new 64x64 monsters).
 */
export function buildWaveEnemies(wave: number): Enemy[] {
  const scale = Math.pow(1.06, Math.max(0, wave - 1));
  const isBossWave = wave % 5 === 0;

  if (isBossWave) {
    const useRiftBoss = wave % 10 === 0;
    if (useRiftBoss) {
      return [
        {
          id: `wave_${wave}_boss`,
          name: 'Исполин Разлома',
          level: wave + 2,
          hp: Math.round(380 * scale),
          maxHp: Math.round(380 * scale),
          atk: Math.round(32 * scale),
          spriteKey: 'rift_behemoth',
          isBoss: true,
        },
        {
          id: `wave_${wave}_guard`,
          name: 'Кристальный Бес',
          level: wave,
          hp: Math.round(150 * scale),
          maxHp: Math.round(150 * scale),
          atk: Math.round(20 * scale),
          spriteKey: 'crystal_fiend',
          isBoss: false,
        },
      ];
    }

    return [
      {
        id: `wave_${wave}_boss`,
        name: 'Повелитель Метели',
        level: wave + 2,
        hp: Math.round(360 * scale),
        maxHp: Math.round(360 * scale),
        atk: Math.round(30 * scale),
        spriteKey: 'blizzard_lord',
        isBoss: true,
      },
      {
        id: `wave_${wave}_guard`,
        name: 'Теневой Призрак',
        level: wave,
        hp: Math.round(145 * scale),
        maxHp: Math.round(145 * scale),
        atk: Math.round(19 * scale),
        spriteKey: 'shadow_wraith',
        isBoss: false,
      },
    ];
  }

  const tier = (wave - 1) % 4;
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
        name: 'Адский Гончий',
        level: wave,
        hp: Math.round(125 * scale),
        maxHp: Math.round(125 * scale),
        atk: Math.round(17 * scale),
        spriteKey: 'infernal_hound',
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
  return count >= 10 ? 135 : 15;
}

/** Tougher, fairer diamond economy: +3 per wave, +15 & 1 ruby per boss wave */
export function computeWaveReward(
  wave: number,
  goldPctBonus = 0,
  snowPctBonus = 0
): {
  gold: number;
  xp: number;
  diamonds: number;
  rubies: number;
  snowflakes: number;
  ice: number;
} {
  const isBossWave = wave % 5 === 0;
  const baseGold = 150 * wave * (isBossWave ? 2.6 : 1);
  const baseSnow = isBossWave ? 12 : 3;
  const baseIce = isBossWave ? 8 : 2;
  return {
    gold: Math.round(baseGold * (1 + Math.max(0, goldPctBonus) / 100)),
    xp: isBossWave ? 45 : 18,
    diamonds: isBossWave ? 15 : 3,
    rubies: isBossWave ? 1 : 0,
    snowflakes: Math.round(baseSnow * (1 + Math.max(0, snowPctBonus) / 100)),
    ice: baseIce,
  };
}
