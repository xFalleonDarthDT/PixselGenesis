import { Enemy, Hero, Item, Rarity } from '../types';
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
  varianceRoll: number
): DamageResult {
  const variance = 0.85 + Math.max(0, Math.min(1, varianceRoll)) * 0.3;
  const mitigation = 100 / (100 + Math.max(0, targetDef) * 0.6);
  const base = Math.max(1, Math.round(atk * variance * mitigation));
  const isCrit = rngRoll < critChance;
  return {
    damage: isCrit ? Math.round(base * 1.65) : base,
    isCrit,
  };
}

export function getHeroUpgradeCost(
  level: number,
  rarity: Rarity = 'common',
  multiplier = 1
): number {
  const lvl = Math.max(1, Math.floor(level));
  const base = RARITY_META[rarity].upgradeBaseCost;
  const scaling = 1 + (lvl - 1) * 0.16;
  return Math.max(80, Math.round(base * lvl * scaling * multiplier));
}

export function getAscendShardCost(currentStars: number): number {
  return Math.max(20, currentStars * 20);
}

export function upgradeHeroStats(hero: Hero): Hero {
  const meta = RARITY_META[hero.rarity];
  const nextLevel = hero.level + 1;
  const hpInc = Math.round(meta.hpGain * hero.upgradeMultiplier);
  const atkInc = Math.round(meta.atkGain * hero.upgradeMultiplier);
  const defInc = Math.round(meta.defGain * hero.upgradeMultiplier);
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

export function computeEquipmentBonuses(items: Item[]): {
  atk: number;
  def: number;
  hp: number;
} {
  return items
    .filter((it) => it.equipped)
    .reduce(
      (acc, it) => ({
        atk: acc.atk + (it.stats.atk ?? 0),
        def: acc.def + (it.stats.def ?? 0),
        hp: acc.hp + (it.stats.hp ?? 0),
      }),
      { atk: 0, def: 0, hp: 0 }
    );
}

export function calculateSquadPower(heroes: Hero[], eqBonus = { atk: 0, def: 0, hp: 0 }): number {
  const squad = heroes.filter((h) => h.unlocked && h.inSquad);
  const heroPower = squad.reduce(
    (sum, h) =>
      sum +
      (h.maxHp + eqBonus.hp) * 0.9 +
      (h.atk + eqBonus.atk) * 5.2 +
      (h.def + eqBonus.def) * 3.1 +
      h.stars * 200 +
      h.level * 120 +
      RARITY_META[h.rarity].order * 180,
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
  if (pityLegendary >= 49) {
    return rngRoll < 0.2 ? 'mythic' : 'legendary';
  }
  if (pityEpic >= 9) {
    const epicPool = table.epic + table.legendary + table.mythic;
    const x = Math.max(0, Math.min(0.9999, rngRoll)) * epicPool;
    if (x < table.mythic) return 'mythic';
    if (x < table.mythic + table.legendary) return 'legendary';
    return 'epic';
  }

  const total = RARITY_ORDER.reduce((sum, r) => sum + table[r], 0);
  let cursor = Math.max(0, Math.min(0.9999, rngRoll)) * total;
  const orderDesc: Rarity[] = ['mythic', 'legendary', 'epic', 'rare', 'common'];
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
 * Balanced wave scaling so 3 Common starters comfortably beat Wave 1
 * and steadily hit walls that reward upgrades, chests, pets, and gear.
 */
export function buildWaveEnemies(wave: number): Enemy[] {
  const scale = Math.pow(1.22, Math.max(0, wave - 1));
  const isBossWave = wave % 5 === 0;

  if (isBossWave) {
    return [
      {
        id: `wave_${wave}_boss`,
        name: 'Повелитель Метели',
        level: wave + 2,
        hp: Math.round(740 * scale),
        maxHp: Math.round(740 * scale),
        atk: Math.round(42 * scale),
        spriteKey: 'blizzard_lord',
        isBoss: true,
      },
      {
        id: `wave_${wave}_guard`,
        name: 'Ледяной Голем',
        level: wave,
        hp: Math.round(280 * scale),
        maxHp: Math.round(280 * scale),
        atk: Math.round(24 * scale),
        spriteKey: 'golem',
        isBoss: false,
      },
    ];
  }

  return [
    {
      id: `wave_${wave}_e1`,
      name: 'Ледяной Голем',
      level: wave,
      hp: Math.round(220 * scale),
      maxHp: Math.round(220 * scale),
      atk: Math.round(20 * scale),
      spriteKey: 'golem',
      isBoss: false,
    },
    {
      id: `wave_${wave}_e2`,
      name: 'Теневой Самурай',
      level: wave,
      hp: Math.round(175 * scale),
      maxHp: Math.round(175 * scale),
      atk: Math.round(18 * scale),
      spriteKey: 'samurai',
      isBoss: false,
    },
    {
      id: `wave_${wave}_e3`,
      name: 'Багровый Они',
      level: wave + 1,
      hp: Math.round(190 * scale),
      maxHp: Math.round(190 * scale),
      atk: Math.round(19 * scale),
      spriteKey: 'oni',
      isBoss: false,
    },
  ];
}

export function getSummonCost(count: number): number {
  return count === 1 ? 350 : 3150;
}

/** Tougher, fairer diamond economy: +3 per wave, +15 & 1 ruby per boss wave */
export function computeWaveReward(wave: number): {
  gold: number;
  xp: number;
  diamonds: number;
  rubies: number;
  snowflakes: number;
} {
  const isBossWave = wave % 5 === 0;
  return {
    gold: Math.round(95 * wave * (isBossWave ? 2.4 : 1)),
    xp: isBossWave ? 45 : 18,
    diamonds: isBossWave ? 15 : 3,
    rubies: isBossWave ? 1 : 0,
    snowflakes: isBossWave ? 12 : 3,
  };
}
