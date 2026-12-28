import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAttackDamage,
  calculateSquadPower,
  getHeroUpgradeCost,
  upgradeHeroStats,
  getBossDistance,
  buildWaveEnemies,
  getSummonCost,
  computeWaveReward,
} from './combat';
import { Hero } from '../types';

const sampleHero: Hero = {
  id: 'hero_test',
  name: 'Тест',
  title: 'Клинок',
  element: 'water',
  stars: 5,
  level: 1,
  maxLevel: 100,
  hp: 600,
  maxHp: 600,
  atk: 120,
  def: 50,
  speed: 100,
  energy: 0,
  maxEnergy: 100,
  spriteKey: 'aurora_ronin',
  attackStyle: 'frost_slash',
  skillName: 'Ледяной разрез',
  skillDescription: 'Тест',
  unlocked: true,
  inSquad: true,
  role: 'warrior',
};

test('calculateAttackDamage handles crit and non-crit properly', () => {
  const normal = calculateAttackDamage(100, 0, 0.25, 0.8, 0.5);
  assert.equal(normal.isCrit, false);
  assert.equal(normal.damage, 100);

  const crit = calculateAttackDamage(100, 0, 0.25, 0.1, 0.5);
  assert.equal(crit.isCrit, true);
  assert.equal(crit.damage, 165);

  const mitigated = calculateAttackDamage(100, 100, 0, 0.9, 0.5);
  assert.ok(mitigated.damage < 100 && mitigated.damage > 0);
});

test('getHeroUpgradeCost, upgradeHeroStats, and calculateSquadPower scale', () => {
  assert.equal(getHeroUpgradeCost(1), 250);
  const up = upgradeHeroStats(sampleHero);
  assert.equal(up.level, 2);
  assert.equal(up.maxHp, 660);
  assert.equal(up.atk, 138);
  assert.ok(calculateSquadPower([up]) > calculateSquadPower([sampleHero]));
});

test('getBossDistance matches every-5th-wave cadence', () => {
  assert.equal(getBossDistance(1), 4);
  assert.equal(getBossDistance(3), 2);
  assert.equal(getBossDistance(5), 0);
});

test('buildWaveEnemies spawns blizzard lord boss on wave 5 and winter squad otherwise', () => {
  const normal = buildWaveEnemies(1);
  assert.equal(normal.length, 3);
  assert.equal(normal.some((e) => e.spriteKey === 'golem'), true);
  assert.equal(normal.some((e) => e.isBoss), false);

  const bossWave = buildWaveEnemies(5);
  assert.equal(bossWave.some((e) => e.isBoss && e.spriteKey === 'blizzard_lord'), true);
});

test('summon cost and wave rewards', () => {
  assert.equal(getSummonCost(1), 300);
  assert.equal(getSummonCost(10), 2700);
  const r3 = computeWaveReward(3);
  const r5 = computeWaveReward(5);
  assert.ok(r5.gold > r3.gold);
  assert.ok(r5.diamonds > r3.diamonds);
});
