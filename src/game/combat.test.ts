import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAttackDamage,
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
  element: 'fire',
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
  spriteKey: 'captain',
  skillName: 'Удар',
  skillDescription: 'Тест',
  unlocked: true,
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

test('getHeroUpgradeCost and upgradeHeroStats scale monotonically', () => {
  assert.equal(getHeroUpgradeCost(1), 250);
  assert.equal(getHeroUpgradeCost(4), 1000);
  const up = upgradeHeroStats(sampleHero);
  assert.equal(up.level, 2);
  assert.equal(up.maxHp, 655);
  assert.equal(up.atk, 136);
  assert.equal(up.def, 56);
});

test('getBossDistance matches every-5th-wave cadence', () => {
  assert.equal(getBossDistance(1), 4);
  assert.equal(getBossDistance(3), 2);
  assert.equal(getBossDistance(5), 0);
  assert.equal(getBossDistance(6), 4);
});

test('buildWaveEnemies spawns boss on wave 5 and regular squad otherwise', () => {
  const normal = buildWaveEnemies(3);
  assert.equal(normal.length, 3);
  assert.equal(normal.some((e) => e.isBoss), false);

  const bossWave = buildWaveEnemies(5);
  assert.equal(bossWave.some((e) => e.isBoss), true);
  assert.ok(bossWave[0].maxHp > normal[0].maxHp * 2);
});

test('summon cost and wave rewards', () => {
  assert.equal(getSummonCost(1), 300);
  assert.equal(getSummonCost(10), 2700);
  const r3 = computeWaveReward(3);
  const r5 = computeWaveReward(5);
  assert.ok(r5.gold > r3.gold);
  assert.ok(r5.diamonds > r3.diamonds);
});
