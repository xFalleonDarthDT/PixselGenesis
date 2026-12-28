import { Enemy, Hero } from '../types';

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

export function getHeroUpgradeCost(level: number): number {
  return Math.max(1, Math.floor(level)) * 250;
}

export function upgradeHeroStats(hero: Hero): Hero {
  const nextLevel = hero.level + 1;
  const nextMaxHp = hero.maxHp + 60;
  return {
    ...hero,
    level: nextLevel,
    maxHp: nextMaxHp,
    hp: nextMaxHp,
    atk: hero.atk + 18,
    def: hero.def + 7,
  };
}

export function calculateSquadPower(heroes: Hero[]): number {
  return Math.round(
    heroes
      .filter((h) => h.unlocked && h.inSquad)
      .reduce((sum, h) => sum + h.maxHp * 0.9 + h.atk * 5.2 + h.def * 3.1 + h.stars * 180 + h.level * 120, 0)
  );
}

export function getBossDistance(wave: number): number {
  const rem = wave % 5;
  return rem === 0 ? 0 : 5 - rem;
}

export function buildWaveEnemies(wave: number): Enemy[] {
  const scale = 1 + (wave - 1) * 0.24;
  const isBossWave = wave % 5 === 0;

  if (isBossWave) {
    return [
      {
        id: `wave_${wave}_boss`,
        name: 'Повелитель Метели',
        level: wave + 2,
        hp: Math.round(2800 * scale),
        maxHp: Math.round(2800 * scale),
        atk: Math.round(82 * scale),
        spriteKey: 'blizzard_lord',
        isBoss: true,
      },
      {
        id: `wave_${wave}_guard`,
        name: 'Ледяной Голем',
        level: wave,
        hp: Math.round(960 * scale),
        maxHp: Math.round(960 * scale),
        atk: Math.round(46 * scale),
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
      hp: Math.round(920 * scale),
      maxHp: Math.round(920 * scale),
      atk: Math.round(42 * scale),
      spriteKey: 'golem',
      isBoss: false,
    },
    {
      id: `wave_${wave}_e2`,
      name: 'Теневой Самурай',
      level: wave,
      hp: Math.round(780 * scale),
      maxHp: Math.round(780 * scale),
      atk: Math.round(38 * scale),
      spriteKey: 'samurai',
      isBoss: false,
    },
    {
      id: `wave_${wave}_e3`,
      name: 'Багровый Они',
      level: wave + 1,
      hp: Math.round(820 * scale),
      maxHp: Math.round(820 * scale),
      atk: Math.round(40 * scale),
      spriteKey: 'oni',
      isBoss: false,
    },
  ];
}

export function getSummonCost(count: number): number {
  return count === 1 ? 300 : 2700;
}

export function computeWaveReward(wave: number): { gold: number; xp: number; diamonds: number } {
  const isBossWave = wave % 5 === 0;
  return {
    gold: Math.round(450 * wave * (isBossWave ? 2 : 1)),
    xp: isBossWave ? 60 : 28,
    diamonds: isBossWave ? 150 : 25,
  };
}
