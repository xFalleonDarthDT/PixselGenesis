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
  evaluateDivineDragonStrike,
  getAscendShardCost,
  getBossDistance,
  getHeroUpgradeCost,
  getIceSummonCost,
  getRubySummonCost,
  getSummonCost,
  rollRarity,
  upgradeHeroStats,
} from './combat';
import {
  buildSaveSnapshot,
  decodeSaveCode,
  encodeSaveCode,
  restoreHeroesFromSave,
} from './saveSystem';
import {
  ACCESSORY_CHEST_RATES,
  BASE_RARITY_ORDER,
  GEM_PACKS,
  GOLD_PACKS,
  HERO_CHEST_RATES,
  MYTHIC_CHEST_RATES,
  PET_CHEST_RATES,
  RARITY_ORDER,
  SPEED_UNLOCK_COSTS,
  XMAS_CHEST_RATES,
} from './rarity';
import {
  ACCESSORY_POOL,
  INITIAL_HEROES,
  INITIAL_ITEMS,
  INITIAL_PETS,
  INITIAL_QUESTS,
  WINTER_CALENDAR,
} from '../data/heroesData';
import {
  LEADERBOARD_CYCLE_MS,
  LEADERBOARD_MAX_RANK,
  getLeaderboardCycleId,
  getNextLeaderboardResetAt,
  sortLeaderboardEntries,
} from '../services/leaderboard';
import { Hero, Item } from '../types';

const sampleHero: Hero = INITIAL_HEROES[0];

test('INITIAL_HEROES has 26 heroes (18 regular + 8 Christmas event) covering all 5 base rarities', () => {
  assert.equal(INITIAL_HEROES.length, 26);
  assert.equal(INITIAL_HEROES.filter((h) => h.eventOnly === 'xmas').length, 8);
  assert.equal(INITIAL_HEROES.filter((h) => !h.eventOnly).length, 18);
  const vixen = INITIAL_HEROES.find((h) => h.id === 'hero_xmas_snow_vixen');
  assert.ok(vixen, 'Missing xmas mythic hero');
  assert.equal(vixen.rarity, 'mythic');
  assert.equal(vixen.eventOnly, 'xmas');
  for (const r of BASE_RARITY_ORDER) {
    assert.ok(INITIAL_HEROES.some((h) => h.rarity === r), `Missing rarity: ${r}`);
  }
});

test('all gacha drop tables sum to exactly 100%', () => {
  for (const table of [HERO_CHEST_RATES, MYTHIC_CHEST_RATES, XMAS_CHEST_RATES, PET_CHEST_RATES, ACCESSORY_CHEST_RATES]) {
    const sum = RARITY_ORDER.reduce((acc, r) => acc + table[r], 0);
    assert.equal(Math.round(sum * 100) / 100, 100);
  }
  assert.equal(PET_CHEST_RATES.divine, 0.1);
});

test('rollRarity follows realistic weights and enforces pity guarantees', () => {
  // mythic is 0.2% -> roll < 0.002
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.001), 'mythic');
  // legendary is next 2% -> 0.002..0.022
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.015), 'legendary');
  // epic is next 9% -> 0.022..0.112
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.07), 'epic');
  // rare is next 27% -> 0.112..0.382
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.25), 'rare');
  // common is remaining 61.8% -> 0.382..1.0
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.75), 'common');

  // Divine pet roll (0.1%)
  assert.equal(rollRarity(PET_CHEST_RATES, 0.0005), 'divine');
  assert.equal(rollRarity(PET_CHEST_RATES, 0.003), 'mythic');

  // Pity guarantees
  const epicGuarantee = rollRarity(HERO_CHEST_RATES, 0.99, 9, 0);
  assert.ok(['epic', 'legendary', 'mythic', 'divine'].includes(epicGuarantee));
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.9, 0, 79), 'legendary');
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.02, 0, 79), 'mythic');
});

test('per-rarity upgrade costs differ sharply and scale with level', () => {
  const cCost = getHeroUpgradeCost(1, 'common', 1);
  const rCost = getHeroUpgradeCost(1, 'rare', 1);
  const eCost = getHeroUpgradeCost(1, 'epic', 1);
  const lCost = getHeroUpgradeCost(1, 'legendary', 1);
  const mCost = getHeroUpgradeCost(1, 'mythic', 1);
  const dCost = getHeroUpgradeCost(1, 'divine', 1);
  assert.ok(cCost < rCost && rCost < eCost && eCost < lCost && lCost < mCost && mCost < dCost);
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
  const boostedCrit = calculateAttackDamage(100, 0, 0.5, 0.1, 0.5, 2.0);
  const normal = calculateAttackDamage(100, 0, 0.5, 0.9, 0.5);
  assert.equal(crit.isCrit, true);
  assert.equal(normal.isCrit, false);
  assert.ok(crit.damage > normal.damage);
  assert.ok(boostedCrit.damage > crit.damage);

  assert.equal(getBossDistance(1), 4);
  assert.equal(getBossDistance(5), 0);

  const w5 = buildWaveEnemies(5);
  assert.equal(w5[0].spriteKey, 'blizzard_lord');
  assert.equal(w5[0].isBoss, true);

  assert.equal(getSummonCost(1), 350);
  assert.equal(getSummonCost(10), 3150);
  assert.equal(computeWaveReward(1).diamonds, 3);
  assert.equal(computeWaveReward(1).snowflakes, 3);
  assert.ok(computeWaveReward(1, 0, 25).snowflakes > computeWaveReward(1, 0, 0).snowflakes);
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
  for (let i = 0; i < BASE_RARITY_ORDER.length - 1; i++) {
    const lo = BASE_RARITY_ORDER[i];
    const hi = BASE_RARITY_ORDER[i + 1];
    assert.ok(avgAtk(lo) < avgAtk(hi), `${lo} atk should be < ${hi} atk`);
    assert.ok(avgHp(lo) < avgHp(hi), `${lo} hp should be < ${hi} hp`);
  }

  assert.equal(GOLD_PACKS[0].diamondsCost, 100);
  assert.equal(GOLD_PACKS[0].goldAmount, 12000);
  assert.equal(GOLD_PACKS[GOLD_PACKS.length - 1].diamondsCost, 10000);
  assert.equal(GOLD_PACKS[GOLD_PACKS.length - 1].originalDiamondsCost, 20000);
  assert.equal(GOLD_PACKS[GOLD_PACKS.length - 1].goldAmount, 2100000);
  assert.equal(GEM_PACKS.length, 4);
  assert.equal(GEM_PACKS[0].rubyCost, 0);
  assert.equal(GEM_PACKS[1].rubyCost, 3);
  assert.equal(GEM_PACKS[1].gemsAmount, 120);
  assert.ok(SPEED_UNLOCK_COSTS.speed2x > 0 && SPEED_UNLOCK_COSTS.speed4x > SPEED_UNLOCK_COSTS.speed2x);
  assert.equal(WINTER_CALENDAR.length, 7);
  assert.ok(WINTER_CALENDAR.every((d) => d.ice > 0 && d.diamonds >= 350 && d.gold >= 15000));
  assert.equal(WINTER_CALENDAR[6].ice, 135);
  assert.equal(WINTER_CALENDAR[6].rubies, 10);
});

test('V1.2 unique models, Divine Dragon pet bonuses, and elite Mythic heroes', () => {
  const heroSprites = new Set(INITIAL_HEROES.map((h) => h.spriteKey));
  assert.equal(heroSprites.size, 26, 'Every hero must have a unique spriteKey');

  const petSprites = new Set(INITIAL_PETS.map((p) => p.spriteKey));
  assert.equal(petSprites.size, 7, 'Every pet must have a unique spriteKey');

  const accSprites = new Set(ACCESSORY_POOL.map((a) => a.spriteKey));
  assert.equal(accSprites.size, 9, 'Every accessory must have a unique spriteKey');

  const divinePets = INITIAL_PETS.filter((p) => p.rarity === 'divine');
  assert.equal(divinePets.length, 1);
  assert.equal(divinePets[0].id, 'pet_divine_dragon');
  assert.equal(divinePets[0].unlocked, false);

  const pb = computePetBonuses(INITIAL_PETS.map((p) => ({ ...p, unlocked: p.rarity === 'divine' })));
  assert.deepEqual(pb, {
    atkPct: 240,
    hpPct: 200,
    critPct: 25,
    goldPct: 0,
    critDmgPct: 55,
    snowPct: 0,
    hasDivineDragon: true,
  });

  const normalHit = evaluateDivineDragonStrike({
    hasDragon: true,
    hitNumber: 1,
    lowestHeroHpRatio: 0.85,
    targetMaxHp: 10000,
    stunRoll: 0.1,
  });
  assert.equal(normalHit.isThirdStrike, false);
  assert.equal(normalHit.armorIgnorePct, 0);
  assert.equal(normalHit.lightningBonus, 0);
  assert.equal(normalHit.isEnraged, false);

  const thirdHitEnraged = evaluateDivineDragonStrike({
    hasDragon: true,
    hitNumber: 3,
    lowestHeroHpRatio: 0.25,
    targetMaxHp: 10000,
    stunRoll: 0.2,
  });
  assert.equal(thirdHitEnraged.isThirdStrike, true);
  assert.equal(thirdHitEnraged.armorIgnorePct, 0.5);
  assert.equal(thirdHitEnraged.lightningBonus, 1000);
  assert.equal(thirdHitEnraged.isEnraged, true);
  assert.equal(thirdHitEnraged.isAoe, true);
  assert.equal(thirdHitEnraged.didStun, true);

  const fullDefDmg = calculateAttackDamage(1000, 100, 0, 0.9, 0.5, 1.65, 0).damage;
  const piercedDefDmg = calculateAttackDamage(1000, 100, 0, 0.9, 0.5, 1.65, 0.5).damage;
  assert.ok(piercedDefDmg > fullDefDmg, '50% armor ignore should deal more damage');

  const baseGold = computeWaveReward(1, 0).gold;
  const boostedGold = computeWaveReward(1, 100).gold;
  assert.ok(boostedGold > baseGold);

  const reaper = INITIAL_HEROES.find((h) => h.id === 'hero_reaper')!;
  const kunoichi = INITIAL_HEROES.find((h) => h.id === 'hero_kunoichi')!;
  const maxOldHp = Math.max(reaper.maxHp, kunoichi.maxHp);
  const maxOldAtk = Math.max(reaper.atk, kunoichi.atk);

  for (const id of ['hero_archon', 'hero_empress', 'hero_seraph']) {
    const hero = INITIAL_HEROES.find((h) => h.id === id)!;
    assert.ok(hero, `Missing hero ${id}`);
    assert.equal(hero.unlocked, false);
    assert.ok(hero.maxHp > maxOldHp, `${id} HP should exceed older Mythics`);
    assert.ok(hero.atk > maxOldAtk, `${id} ATK should exceed older Mythics`);
  }

  const commonAvgAtk =
    INITIAL_HEROES.filter((h) => h.rarity === 'common').reduce((s, h) => s + h.atk, 0) / 3;
  const mythicHeroes = INITIAL_HEROES.filter((h) => h.rarity === 'mythic');
  const mythicAvgAtk = mythicHeroes.reduce((s, h) => s + h.atk, 0) / mythicHeroes.length;
  assert.ok(mythicAvgAtk >= commonAvgAtk * 25, 'Mythic ATK should dwarf Common ATK');
});

test('V1.5 x100 summon costs, cheaper ruby summon, and full saveSystem round-trip', () => {
  assert.equal(getSummonCost(1), 350);
  assert.equal(getSummonCost(10), 3150);
  assert.equal(getSummonCost(100), 29000);
  assert.equal(getRubySummonCost(1), 4);
  assert.equal(getRubySummonCost(10), 36);
  assert.equal(getIceSummonCost(1), 15);
  assert.equal(getIceSummonCost(10), 135);

  const moddedHeroes = INITIAL_HEROES.map((h) =>
    h.id === 'hero_archon'
      ? { ...h, unlocked: true, inSquad: true, level: 12, stars: 6, shards: 45 }
      : h
  );
  const snapshot = buildSaveSnapshot({
    playerLevel: 14,
    playerXp: 65,
    rubies: 12,
    diamonds: 35000,
    gold: 125000,
    snowflakes: 88,
    ice: 145,
    wave: 27,
    bestWave: 29,
    pityEpic: 4,
    pityLegendary: 31,
    speed2xUnlocked: true,
    speed4xUnlocked: true,
    freeGemNextAt: 1700001800000,
    guildLevel: 3,
    guildXp: 1500,
    claimedDay: 2,
    nextClaimAt: 1700000000000,
    heroes: moddedHeroes,
    pets: INITIAL_PETS,
    items: [],
    quests: INITIAL_QUESTS,
    questProgress: {
      wavesCleared: 26,
      heroesUpgraded: 15,
      summonsDone: 100,
      eventClaimed: 2,
      shaderUsed: 1,
      treesClicked: 5,
    },
  });

  const code = encodeSaveCode(snapshot);
  assert.ok(code.startsWith('PAC1:'));
  const decoded = decodeSaveCode(code);
  assert.ok(decoded);
  assert.equal(decoded!.wave, 27);
  assert.equal(decoded!.bestWave, 29);
  assert.equal(decoded!.rubies, 12);
  assert.equal(decoded!.diamonds, 35000);
  assert.equal(decoded!.gold, 125000);
  assert.equal(decoded!.ice, 145);
  assert.equal(decoded!.speed2xUnlocked, true);
  assert.equal(decoded!.speed4xUnlocked, true);
  assert.equal(decoded!.freeGemNextAt, 1700001800000);
  assert.equal(decoded!.guildLevel, 3);

  const restoredHeroes = restoreHeroesFromSave(decoded!.heroes, INITIAL_HEROES);
  const restoredArchon = restoredHeroes.find((h) => h.id === 'hero_archon')!;
  assert.equal(restoredArchon.unlocked, true);
  assert.equal(restoredArchon.inSquad, true);
  assert.equal(restoredArchon.level, 12);
  assert.equal(restoredArchon.shards, 45);
  assert.ok(restoredArchon.atk > INITIAL_HEROES.find((h) => h.id === 'hero_archon')!.atk);
});

test('V5.0 leaderboard 2-hour cycle helpers and TOP-300 tie-breaking', () => {
  assert.equal(LEADERBOARD_MAX_RANK, 300);
  assert.equal(LEADERBOARD_CYCLE_MS, 2 * 60 * 60 * 1000);
  const sampleTs = LEADERBOARD_CYCLE_MS * 10 + 1500;
  assert.equal(getLeaderboardCycleId(sampleTs), 10);
  assert.equal(getNextLeaderboardResetAt(sampleTs), LEADERBOARD_CYCLE_MS * 11);

  const sorted = sortLeaderboardEntries([
    { uid: 'a', displayName: 'A', bestWave: 12, playerLevel: 5, power: 5000, avatarHeroKey: 'captain' },
    { uid: 'b', displayName: 'B', bestWave: 15, playerLevel: 6, power: 4000, avatarHeroKey: 'captain' },
    { uid: 'c', displayName: 'C', bestWave: 12, playerLevel: 5, power: 9000, avatarHeroKey: 'captain' },
  ]);
  assert.deepEqual(sorted.map((e) => e.uid), ['b', 'c', 'a']);
});

