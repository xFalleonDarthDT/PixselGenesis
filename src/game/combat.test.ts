import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ascendHero,
  buildWaveEnemies,
  calculateAttackDamage,
  calculateSquadPower,
  computeEquipmentBonuses,
  computePetBonuses,
  computeWaveReward,
  getAscendShardCost,
  getBossDistance,
  getHeroUpgradeCost,
  getSummonCost,
  rollRarity,
  upgradeHeroStats,
} from './combat';
import {
  ACCESSORY_CHEST_RATES,
  GOLD_PACKS,
  HERO_CHEST_RATES,
  MYTHIC_CHEST_RATES,
  PET_CHEST_RATES,
  RARITY_ORDER,
} from './rarity';
import {
  ACCESSORY_POOL,
  INITIAL_HEROES,
  INITIAL_ITEMS,
  INITIAL_PETS,
  WINTER_CALENDAR,
} from '../data/heroesData';
import { Hero, Item } from '../types';

const sampleHero: Hero = INITIAL_HEROES[0];

test('INITIAL_HEROES has 15 heroes covering all 5 rarities', () => {
  assert.equal(INITIAL_HEROES.length, 15);
  for (const r of RARITY_ORDER) {
    assert.ok(INITIAL_HEROES.some((h) => h.rarity === r), `Missing rarity: ${r}`);
  }
});

test('all gacha drop tables sum to exactly 100%', () => {
  for (const table of [HERO_CHEST_RATES, MYTHIC_CHEST_RATES, PET_CHEST_RATES, ACCESSORY_CHEST_RATES]) {
    const sum = RARITY_ORDER.reduce((acc, r) => acc + table[r], 0);
    assert.equal(Math.round(sum * 100) / 100, 100);
  }
});

test('rollRarity follows realistic weights and enforces pity guarantees', () => {
  // mythic is 1% -> roll < 0.01
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.005), 'mythic');
  // legendary is next 5% -> 0.01..0.06
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.03), 'legendary');
  // epic is next 14% -> 0.06..0.20
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.12), 'epic');
  // rare is next 30% -> 0.20..0.50
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.35), 'rare');
  // common is remaining 50% -> 0.50..1.0
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.75), 'common');

  // Pity guarantees
  const epicGuarantee = rollRarity(HERO_CHEST_RATES, 0.99, 9, 0);
  assert.ok(['epic', 'legendary', 'mythic'].includes(epicGuarantee));
  const legGuarantee = rollRarity(HERO_CHEST_RATES, 0.9, 0, 49);
  assert.ok(['legendary', 'mythic'].includes(legGuarantee));
});

test('per-rarity upgrade costs differ sharply and scale with level', () => {
  const cCost = getHeroUpgradeCost(1, 'common', 1);
  const rCost = getHeroUpgradeCost(1, 'rare', 1);
  const eCost = getHeroUpgradeCost(1, 'epic', 1);
  const lCost = getHeroUpgradeCost(1, 'legendary', 1);
  const mCost = getHeroUpgradeCost(1, 'mythic', 1);
  assert.ok(cCost < rCost && rCost < eCost && eCost < lCost && lCost < mCost);
  assert.ok(getHeroUpgradeCost(2, 'legendary', 1) > lCost);
  assert.ok(getHeroUpgradeCost(1, 'epic', 1.15) > eCost);
});

test('upgradeHeroStats, ascendHero, and computeEquipmentBonuses work accurately', () => {
  const upgraded = upgradeHeroStats(sampleHero);
  assert.equal(upgraded.level, sampleHero.level + 1);
  assert.ok(upgraded.atk > sampleHero.atk);
  assert.ok(upgraded.maxHp > sampleHero.maxHp);

  const shardCost = getAscendShardCost(sampleHero.stars);
  const withShards: Hero = { ...sampleHero, shards: shardCost + 5 };
  const ascended = ascendHero(withShards);
  assert.equal(ascended.stars, sampleHero.stars + 1);
  assert.equal(ascended.shards, 5);
  assert.ok(ascended.atk > sampleHero.atk);

  const items: Item[] = [
    {
      id: 'i1',
      name: 'Test Blade',
      type: 'weapon',
      rarity: 'rare',
      stats: { atk: 50 },
      spriteKey: 'flame_sword',
      count: 1,
      equipped: true,
      description: '',
    },
    {
      id: 'i2',
      name: 'Unequipped Coat',
      type: 'armor',
      rarity: 'epic',
      stats: { def: 80, hp: 200 },
      spriteKey: 'winter_coat',
      count: 1,
      equipped: false,
      description: '',
    },
  ];
  const bonus = computeEquipmentBonuses(items);
  assert.deepEqual(bonus, { atk: 50, def: 0, hp: 0, critPct: 0, atkPct: 0 });
  assert.ok(calculateSquadPower([sampleHero], bonus) > calculateSquadPower([sampleHero]));
});

test('calculateAttackDamage, getBossDistance, buildWaveEnemies, and rewards', () => {
  const crit = calculateAttackDamage(100, 0, 0.5, 0.1, 0.5);
  const normal = calculateAttackDamage(100, 0, 0.5, 0.9, 0.5);
  assert.equal(crit.isCrit, true);
  assert.equal(normal.isCrit, false);
  assert.ok(crit.damage > normal.damage);

  assert.equal(getBossDistance(1), 4);
  assert.equal(getBossDistance(5), 0);

  const w5 = buildWaveEnemies(5);
  assert.equal(w5[0].spriteKey, 'blizzard_lord');
  assert.equal(w5[0].isBoss, true);

  assert.equal(getSummonCost(1), 350);
  assert.equal(getSummonCost(10), 3150);
  assert.equal(computeWaveReward(1).diamonds, 3);
  assert.equal(computeWaveReward(1).snowflakes, 3);
  assert.ok(computeWaveReward(5).rubies > 0);
  assert.equal(computeWaveReward(5).diamonds, 15);
  assert.equal(computeWaveReward(5).snowflakes, 12);
});

test('V1.0 start state, rarity stat jumps, gold packs, and winter calendar', () => {
  const starters = INITIAL_HEROES.filter((h) => h.unlocked);
  assert.equal(starters.length, 3);
  assert.ok(starters.every((h) => h.rarity === 'common' && h.inSquad));
  assert.equal(INITIAL_ITEMS.length, 0);
  assert.ok(INITIAL_PETS.every((p) => !p.unlocked));

  const avgAtk = (r: string) => {
    const list = INITIAL_HEROES.filter((h) => h.rarity === r);
    return list.reduce((s, h) => s + h.atk, 0) / list.length;
  };
  const avgHp = (r: string) => {
    const list = INITIAL_HEROES.filter((h) => h.rarity === r);
    return list.reduce((s, h) => s + h.maxHp, 0) / list.length;
  };
  for (let i = 0; i < RARITY_ORDER.length - 1; i++) {
    const lo = RARITY_ORDER[i];
    const hi = RARITY_ORDER[i + 1];
    assert.ok(avgAtk(lo) < avgAtk(hi), `${lo} atk should be < ${hi} atk`);
    assert.ok(avgHp(lo) < avgHp(hi), `${lo} hp should be < ${hi} hp`);
  }

  assert.equal(GOLD_PACKS[0].diamondsCost, 100);
  assert.equal(GOLD_PACKS[GOLD_PACKS.length - 1].diamondsCost, 10000);
  assert.equal(WINTER_CALENDAR.length, 7);
});

test('V1.1 unique models, multi-stat pets/accessories, and mythic power scaling', () => {
  const heroSprites = new Set(INITIAL_HEROES.map((h) => h.spriteKey));
  assert.equal(heroSprites.size, INITIAL_HEROES.length, 'Every hero must have a unique spriteKey');

  const petSprites = new Set(INITIAL_PETS.map((p) => p.spriteKey));
  assert.equal(petSprites.size, INITIAL_PETS.length, 'Every pet must have a unique spriteKey');

  const accSprites = new Set(ACCESSORY_POOL.map((a) => a.spriteKey));
  assert.equal(accSprites.size, ACCESSORY_POOL.length, 'Every accessory must have a unique spriteKey');

  const unlockedPets = INITIAL_PETS.map((p) => ({ ...p, unlocked: p.rarity === 'mythic' }));
  const pb = computePetBonuses(unlockedPets);
  assert.equal(pb.atkPct, 160);
  assert.equal(pb.hpPct, 120);
  assert.equal(pb.critPct, 22);
  assert.equal(pb.goldPct, 45);

  const baseGold = computeWaveReward(1, 0).gold;
  const boostedGold = computeWaveReward(1, 50).gold;
  assert.ok(boostedGold > baseGold);

  const commonAvgAtk =
    INITIAL_HEROES.filter((h) => h.rarity === 'common').reduce((s, h) => s + h.atk, 0) / 3;
  const mythicAvgAtk =
    INITIAL_HEROES.filter((h) => h.rarity === 'mythic').reduce((s, h) => s + h.atk, 0) / 2;
  assert.ok(mythicAvgAtk >= commonAvgAtk * 25, 'Mythic ATK should dwarf Common ATK');
});
