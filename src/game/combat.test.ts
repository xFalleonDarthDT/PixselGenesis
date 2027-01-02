import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { HERO_SKILL_CONFIGS } from './heroSkills.ts';
import {
  ACHIEVEMENTS_POOL,
  areWaveEnemiesDefeated,
  ascendHero,
  buildWaveEnemies,
  calculateAttackDamage,
  calculateSquadPower,
  computeEquipmentBonuses,
  computePetBonuses,
  computeWaveReward,
  consumeStrippedElementTurn,
  crystallizeLilyDamage,
  evaluateDivineDragonStrike,
  getAchievementProgressValue,
  getAscendShardCost,
  getBonfireCost,
  getBossDistance,
  getCurrentQuestDayKey,
  getFrostbiteSlowPct,
  getGuildBlessingCost,
  getGuildBlessingsTotals,
  getGuildBonusPct,
  getGuildDonateCost,
  getGuildRankTitle,
  getHeroUpgradeCost,
  getIceSummonCost,
  getIceTowerFloorEnemy,
  getIceTowerFloorReward,
  getPlayerXpRequired,
  getRubySummonCost,
  getSummonCost,
  getThermalBarrierBonusPct,
  getThermalBarrierCost,
  rollRarity,
  shatterLilyCrystals,
  shouldLilySkipHealing,
  shouldResetDailyQuests,
  stripEnemyElementOnHit,
  toggleEquipItemWithLimit,
  MAX_EQUIPPED_ACCESSORIES,
  upgradeHeroStats,
} from './combat';
import {
  buildSaveSnapshot,
  decodeSaveCode,
  encodeSaveCode,
  mergeSaveSnapshots,
  restoreHeroesFromSave,
  restoreItemsFromSave,
  sanitizeSnapshot,
} from './saveSystem';
import { detectDefaultLocale } from '../i18n';
import { formatCompactNumber } from '../utils/formatNumber';
import {
  ACCESSORY_CHEST_RATES,
  BASE_RARITY_ORDER,
  GEM_PACKS,
  GOLD_PACKS,
  HERO_CHEST_RATES,
  MYTHIC_CHEST_RATES,
  PET_CHEST_RATES,
  RARITY_ORDER,
  SPECIAL_STORE_OFFERS,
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
import {
  PROFILE_CARDS,
  PROFILE_FRAMES,
  createDefaultProfile,
  sanitizeBio,
} from '../data/cosmeticsData';
import { evaluatePixelsFallback } from '../utils/avatarGuard';
import { Hero, Item } from '../types';

const sampleHero: Hero = INITIAL_HEROES[0];

test('INITIAL_HEROES has 27 heroes (18 regular + 9 Christmas event) covering all 5 base rarities', () => {
  assert.equal(INITIAL_HEROES.length, 27);
  assert.equal(INITIAL_HEROES.filter((h) => h.eventOnly === 'xmas').length, 9);
  assert.equal(INITIAL_HEROES.filter((h) => !h.eventOnly).length, 18);
  const vixen = INITIAL_HEROES.find((h) => h.id === 'hero_xmas_snow_vixen');
  assert.ok(vixen, 'Missing xmas mythic hero');
  assert.equal(vixen.rarity, 'mythic');
  assert.equal(vixen.eventOnly, 'xmas');
  const valkyrie = INITIAL_HEROES.find((h) => h.id === 'hero_xmas_crimson_valkyrie');
  assert.ok(valkyrie, 'Missing crimson valkyrie');
  assert.equal(valkyrie.shopExclusive, true);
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
  // HERO_CHEST_RATES: mythic=0.05%, legendary=0.85%, epic=8.4%, rare=27%, common=63.7%, divine=0%
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.0002), 'mythic');
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.005), 'legendary');
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.05), 'epic');
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.25), 'rare');
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.75), 'common');

  // Zero-weight rarities must never drop on roll === 0
  assert.equal(
    rollRarity({ common: 100, rare: 0, epic: 0, legendary: 0, mythic: 0, divine: 0 }, 0),
    'common'
  );

  // Divine pet roll (0.1%)
  assert.equal(rollRarity(PET_CHEST_RATES, 0.0005), 'divine');
  assert.equal(rollRarity(PET_CHEST_RATES, 0.002), 'mythic');

  // Pity guarantees preserve exact top rarity percentages (no artificial spike)
  const epicGuarantee = rollRarity(HERO_CHEST_RATES, 0.99, 9, 0);
  assert.ok(['epic', 'legendary', 'mythic', 'divine'].includes(epicGuarantee));
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.9, 0, 79), 'legendary');
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.008, 0, 79), 'legendary');
  assert.equal(rollRarity(HERO_CHEST_RATES, 0.0002, 0, 79), 'mythic');

  // Empirical Monte Carlo check over 10,000 deterministic uniform rolls with active pity
  let mythicHits = 0;
  let epicHits = 0;
  let pityE = 0;
  let pityL = 0;
  for (let i = 0; i < 10000; i++) {
    const u = ((i * 7919 + 104729) % 10000) / 10000;
    const r = rollRarity(HERO_CHEST_RATES, u, pityE, pityL);
    if (r === 'mythic') {
      mythicHits++;
      pityE = 0;
      pityL = 0;
    } else if (r === 'legendary') {
      pityE = 0;
      pityL = 0;
    } else if (r === 'epic') {
      epicHits++;
      pityE = 0;
      pityL++;
    } else {
      pityE++;
      pityL++;
    }
  }
  assert.ok(mythicHits >= 1 && mythicHits <= 15, `Expected ~5 mythics in 10k pulls (0.05%), got ${mythicHits}`);
  assert.ok(epicHits > 700, `Expected epic drops + 10-pull guarantee, got ${epicHits}`);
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
  assert.equal(w5[0].spriteKey, 'eclipse_overlord');
  assert.equal(w5[0].isBoss, true);
  assert.equal(buildWaveEnemies(10)[0].spriteKey, 'frost_titan');
  assert.equal(buildWaveEnemies(15)[0].spriteKey, 'abyss_seraph');
  assert.equal(buildWaveEnemies(20)[0].spriteKey, 'inferno_shogun');
  assert.equal(buildWaveEnemies(25)[0].spriteKey, 'void_monarch');

  const w240 = buildWaveEnemies(240);
  assert.ok(w240[0].maxHp < 10_000_000, `Expected playable wave 240 boss HP < 10M, got ${w240[0].maxHp}`);

  assert.equal(getSummonCost(1), 350);
  assert.equal(getSummonCost(10), 3150);
  assert.equal(computeWaveReward(1).diamonds, 8);
  assert.equal(computeWaveReward(1).snowflakes, 5);
  assert.ok(computeWaveReward(1).ice > 0);
  assert.ok(computeWaveReward(1, 0, 0, 0.5, 50).ice > computeWaveReward(1, 0, 0, 0.5, 0).ice);
  assert.ok(computeWaveReward(1, 0, 25).snowflakes > computeWaveReward(1, 0, 0).snowflakes);
  assert.equal(computeWaveReward(5, 0, 0, 0.05).rubies, 1);
  assert.equal(computeWaveReward(5, 0, 0, 0.5).rubies, 0);
  assert.equal(computeWaveReward(5).diamonds, 30);
  assert.equal(computeWaveReward(5).snowflakes, 18);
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
  assert.equal(GOLD_PACKS[0].goldAmount, 8000);
  assert.equal(GOLD_PACKS[GOLD_PACKS.length - 1].diamondsCost, 10000);
  assert.equal(GOLD_PACKS[GOLD_PACKS.length - 1].originalDiamondsCost, 20000);
  assert.equal(GOLD_PACKS[GOLD_PACKS.length - 1].goldAmount, 1200000);
  assert.equal(GEM_PACKS.length, 4);
  assert.equal(GEM_PACKS[0].rubyCost, 0);
  assert.equal(GEM_PACKS[1].rubyCost, 8);
  assert.equal(GEM_PACKS[1].gemsAmount, 250);
  assert.ok(SPEED_UNLOCK_COSTS.speed2x > 0 && SPEED_UNLOCK_COSTS.speed4x > SPEED_UNLOCK_COSTS.speed2x);
  assert.equal(WINTER_CALENDAR.length, 7);
  assert.ok(WINTER_CALENDAR.every((d) => d.ice > 0 && d.diamonds >= 350 && d.gold >= 15000));
  assert.equal(WINTER_CALENDAR[6].ice, 135);
  assert.equal(WINTER_CALENDAR[6].rubies, 2);
});

test('V1.2 unique models, Divine Dragon pet bonuses, and elite Mythic heroes', () => {
  const heroSprites = new Set(INITIAL_HEROES.map((h) => h.spriteKey));
  assert.equal(heroSprites.size, 27, 'Every hero must have a unique spriteKey');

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
  assert.equal(getIceSummonCost(1), 100);
  assert.equal(getIceSummonCost(10), 950);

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
      bossesCleared: 5,
      petsUnlocked: 2,
      guildDonated: 3,
    },
    profile: {
      bio: 'Покоритель алого разлома\nи охотник бурь!',
      avatarType: 'hero',
      avatarHeroKey: 'ember_empress',
      avatarCustomDataUrl: '',
      equippedFrameId: 'frame_user_vip',
      equippedCardId: 'card_vip_emperor',
      unlockedFrames: ['frame_user_vip'],
      unlockedCards: ['card_vip_emperor'],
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
  assert.equal(decoded!.questProgress.bossesCleared, 5);
  assert.equal(decoded!.questProgress.petsUnlocked, 2);
  assert.equal(decoded!.questProgress.guildDonated, 3);
  assert.equal(decoded!.profile?.equippedFrameId, 'frame_user_vip');
  assert.equal(decoded!.profile?.equippedCardId, 'card_vip_emperor');
  assert.equal(decoded!.profile?.bio, 'Покоритель алого разлома и охотник бурь!');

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

test('V7.0 expanded quests, 4 new monsters alongside classic 4, and smoother HP scaling', () => {
  assert.ok(INITIAL_QUESTS.length >= 15, `Expected >= 15 quests, got ${INITIAL_QUESTS.length}`);
  const uniqueQuestIds = new Set(INITIAL_QUESTS.map((q) => q.id));
  assert.equal(uniqueQuestIds.size, INITIAL_QUESTS.length);

  // Verify all classic + new monsters and all 5 colossal bosses appear across waves 1..25
  const seenKeys = new Set<string>();
  for (let w = 1; w <= 25; w++) {
    for (const enemy of buildWaveEnemies(w)) {
      seenKeys.add(enemy.spriteKey);
    }
  }
  for (const expectedKey of [
    'golem',
    'samurai',
    'oni',
    'eclipse_overlord',
    'frost_titan',
    'abyss_seraph',
    'inferno_shogun',
    'void_monarch',
    'void_wendigo',
    'crystal_fiend',
    'blood_gargoyle',
    'rift_behemoth',
  ]) {
    assert.ok(seenKeys.has(expectedKey), `Missing enemy spriteKey in waves 1..25: ${expectedKey}`);
  }

  // Verify smoother HP scaling on wave 10
  const w10 = buildWaveEnemies(10);
  assert.equal(w10[0].spriteKey, 'frost_titan');
  assert.equal(w10[0].isBoss, true);
  assert.ok(w10[0].maxHp < 3000, `Expected rebalanced wave 10 boss HP < 3000, got ${w10[0].maxHp}`);
});

test('V7.0 profile cosmetics catalog, bio sanitization, and offline avatar guard heuristic', () => {
  assert.ok(PROFILE_FRAMES.length >= 2);
  assert.ok(PROFILE_CARDS.length >= 2);
  const def = createDefaultProfile();
  assert.equal(def.equippedFrameId, 'frame_none');
  assert.equal(def.equippedCardId, 'card_default');
  assert.deepEqual(def.unlockedFrames, ['frame_none']);
  assert.deepEqual(def.unlockedCards, ['card_default']);

  const vipFrame = PROFILE_FRAMES.find((f) => f.id === 'frame_user_vip')!;
  assert.equal(vipFrame.starter, false);
  assert.equal(vipFrame.diamondsCost, 250000);
  assert.equal(vipFrame.rubiesCost, 150);

  const vipCard = PROFILE_CARDS.find((c) => c.id === 'card_vip_emperor')!;
  assert.equal(vipCard.starter, false);
  assert.equal(vipCard.unlockWave, 1);
  assert.equal(vipCard.diamondsCost, 500000);
  assert.equal(vipCard.rubiesCost, 300);

  const celestialCard = PROFILE_CARDS.find((c) => c.id === 'card_celestial_monarch')!;
  assert.equal(celestialCard.starter, false);
  assert.equal(celestialCard.unlockWave, 1);
  assert.equal(celestialCard.diamondsCost, 1000000);
  assert.equal(celestialCard.rubiesCost, 100);

  // V1 polluted auto-granted cosmetics should migrate back to starter defaults
  const v1Migrated = sanitizeSnapshot({
    version: 1,
    profile: {
      bio: 'Тест',
      avatarType: 'hero',
      avatarHeroKey: 'ember_empress',
      avatarCustomDataUrl: '',
      equippedFrameId: 'frame_user_vip',
      equippedCardId: 'card_vip_emperor',
      unlockedFrames: ['frame_user_vip'],
      unlockedCards: ['card_vip_emperor'],
    },
  });
  assert.ok(v1Migrated);
  assert.equal(v1Migrated!.version, 2);
  assert.equal(v1Migrated!.profile?.equippedFrameId, 'frame_none');
  assert.equal(v1Migrated!.profile?.equippedCardId, 'card_default');
  assert.deepEqual(v1Migrated!.profile?.unlockedFrames, ['frame_none']);
  assert.deepEqual(v1Migrated!.profile?.unlockedCards, ['card_default']);

  assert.equal(sanitizeBio('  Привет\n  мир!  '), 'Привет мир!');
  assert.equal(sanitizeBio('a'.repeat(160)).length, 120);

  // Clean landscape buffer (blue/green) -> allowed
  const safeBuf = new Uint8ClampedArray(64 * 64 * 4);
  for (let i = 0; i < 64 * 64; i++) {
    safeBuf[i * 4] = 30;
    safeBuf[i * 4 + 1] = 140;
    safeBuf[i * 4 + 2] = 220;
    safeBuf[i * 4 + 3] = 255;
  }
  assert.equal(evaluatePixelsFallback(safeBuf, 64, 64), false);

  // Swimsuit/portrait buffer (~35% skin + colored suit & background) -> allowed
  const swimsuitBuf = new Uint8ClampedArray(64 * 64 * 4);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const idx = (y * 64 + x) * 4;
      const inSkin = x >= 22 && x < 42 && y >= 12 && y < 38;
      swimsuitBuf[idx] = inSkin ? 220 : 20;
      swimsuitBuf[idx + 1] = inSkin ? 160 : 120;
      swimsuitBuf[idx + 2] = inSkin ? 130 : 200;
      swimsuitBuf[idx + 3] = 255;
    }
  }
  assert.equal(evaluatePixelsFallback(swimsuitBuf, 64, 64), false);

  // Extreme un-clothed full-torso skin buffer (>80% center + >70% overall) -> blocked silently
  const bareBuf = new Uint8ClampedArray(64 * 64 * 4);
  for (let i = 0; i < 64 * 64; i++) {
    bareBuf[i * 4] = 225;
    bareBuf[i * 4 + 1] = 162;
    bareBuf[i * 4 + 2] = 126;
    bareBuf[i * 4 + 3] = 255;
  }
  assert.equal(evaluatePixelsFallback(bareBuf, 64, 64), true);
});

test('formatCompactNumber keeps <= 3 significant digits and clean suffixes', () => {
  assert.equal(formatCompactNumber(0), '0');
  assert.equal(formatCompactNumber(999), '999');
  assert.equal(formatCompactNumber(1500), '1.5K');
  assert.equal(formatCompactNumber(12345), '12.3K');
  assert.equal(formatCompactNumber(123456), '123K');
  assert.equal(formatCompactNumber(999999), '1M');
  assert.equal(formatCompactNumber(1234567), '1.23M');
  assert.equal(formatCompactNumber(5200000000), '5.2B');
  assert.equal(formatCompactNumber(5.5e57), '5.5e57');
  assert.ok(!formatCompactNumber(5.5e57).includes('Dc'));
});

test('mergeSaveSnapshots monotonically preserves unlocked heroes, cosmetics, and progress against stale cloud saves', () => {
  const localSnap = buildSaveSnapshot({
    playerLevel: 8,
    playerXp: 40,
    rubies: 12,
    diamonds: 18000,
    gold: 64000,
    snowflakes: 55,
    ice: 110,
    wave: 22,
    bestWave: 24,
    pityEpic: 2,
    pityLegendary: 15,
    guildLevel: 2,
    guildXp: 400,
    claimedDay: 1,
    nextClaimAt: 0,
    heroes: INITIAL_HEROES.map((h) =>
      h.id === 'hero_archon' ? { ...h, unlocked: true, inSquad: true, level: 9, stars: 3, shards: 12 } : h
    ),
    pets: INITIAL_PETS,
    items: [],
    quests: INITIAL_QUESTS,
    questProgress: {
      wavesCleared: 21,
      heroesUpgraded: 10,
      summonsDone: 18,
      eventClaimed: 1,
      shaderUsed: 0,
      treesClicked: 3,
      bossesCleared: 4,
      petsUnlocked: 0,
      guildDonated: 1,
    },
    profile: {
      bio: 'Локальный прогресс',
      avatarType: 'hero',
      avatarHeroKey: 'ember_empress',
      avatarCustomDataUrl: '',
      equippedFrameId: 'frame_user_vip',
      equippedCardId: 'card_default',
      unlockedFrames: ['frame_none', 'frame_user_vip'],
      unlockedCards: ['card_default'],
    },
  });

  const staleCloudSnap = buildSaveSnapshot({
    playerLevel: 4,
    playerXp: 10,
    rubies: 3,
    diamonds: 2500,
    gold: 9000,
    snowflakes: 10,
    ice: 0,
    wave: 9,
    bestWave: 11,
    pityEpic: 0,
    pityLegendary: 5,
    guildLevel: 1,
    guildXp: 100,
    claimedDay: 1,
    nextClaimAt: 0,
    heroes: INITIAL_HEROES,
    pets: INITIAL_PETS,
    items: [],
    quests: INITIAL_QUESTS,
    questProgress: {
      wavesCleared: 8,
      heroesUpgraded: 2,
      summonsDone: 5,
      eventClaimed: 0,
      shaderUsed: 0,
      treesClicked: 1,
      bossesCleared: 1,
      petsUnlocked: 0,
      guildDonated: 0,
    },
    profile: createDefaultProfile(),
  });
  staleCloudSnap.updatedAt = localSnap.updatedAt + 5000;

  const merged = mergeSaveSnapshots(localSnap, staleCloudSnap, true);
  assert.equal(merged.heroes['hero_archon'].unlocked, true);
  assert.equal(merged.heroes['hero_archon'].level, 9);
  assert.equal(merged.bestWave, 24);
  assert.equal(merged.diamonds, 18000);
  assert.ok(merged.profile?.unlockedFrames.includes('frame_user_vip'));
  assert.equal(merged.profile?.equippedFrameId, 'frame_user_vip');
});

test('guild scaling, Ice Tower helpers, daily quest reset, and new save fields round-trip', () => {
  assert.equal(getGuildBonusPct(1, 0), 5);
  assert.equal(getGuildBonusPct(1, 2000), 7);
  assert.ok(getGuildDonateCost(1, 2000) > getGuildDonateCost(1, 0));
  const highCost = getGuildDonateCost(152, 3500);
  assert.ok(Number.isFinite(highCost) && highCost > 0 && highCost < 1e9, `Expected playable level 152 cost, got ${highCost}`);
  assert.ok(getGuildDonateCost(152, 4500) > highCost);

  assert.ok(getFrostbiteSlowPct(10, 0) > getFrostbiteSlowPct(1, 0));
  assert.ok(getFrostbiteSlowPct(10, 2) < getFrostbiteSlowPct(10, 0));
  assert.ok(getBonfireCost(2) > getBonfireCost(0));
  assert.ok(getThermalBarrierCost(2) > getThermalBarrierCost(0));
  assert.equal(getThermalBarrierBonusPct(3), 54);
  assert.equal(getIceTowerFloorEnemy(10).isBoss, true);
  assert.equal(getIceTowerFloorReward(10, 0, false).isGrandChest, true);
  assert.equal(getIceTowerFloorReward(10, 0, true).chestIce, 0);

  const now = Date.UTC(2026, 11, 30, 12, 0, 0);
  const todayKey = getCurrentQuestDayKey(now);
  assert.equal(shouldResetDailyQuests(undefined, now), false);
  assert.equal(shouldResetDailyQuests(todayKey, now), false);
  assert.equal(shouldResetDailyQuests('2020-01-01', now), true);

  const snap = sanitizeSnapshot({
    version: 2,
    iceTower: {
      currentFloor: 6,
      bestFloor: 8,
      bonfireLevel: 2,
      thermalBarrierLevel: 1,
      claimedChests: [5],
    },
    storeBuffs: {
      goldBoostOwned: true,
      iceBoostOwned: false,
      atkBoostOwned: true,
    },
    questsResetDate: todayKey,
  });
  assert.ok(snap);
  assert.equal(snap!.iceTower?.currentFloor, 6);
  assert.equal(snap!.iceTower?.bonfireLevel, 2);
  assert.deepEqual(snap!.iceTower?.claimedChests, [5]);
  assert.equal(snap!.storeBuffs?.goldBoostOwned, true);
  assert.equal(snap!.storeBuffs?.atkBoostOwned, true);
  assert.equal(snap!.questsResetDate, todayKey);
});

test('10 new monsters preserved alongside classics, scaling player XP, guild blessings, store coffers, and achievements', () => {
  const seenSprites = new Set<string>();
  for (let w = 1; w <= 25; w++) {
    for (const enemy of buildWaveEnemies(w)) {
      seenSprites.add(enemy.spriteKey);
    }
  }
  for (const key of [
    'golem',
    'samurai',
    'oni',
    'frost_serpent',
    'magma_colossus',
    'plague_alchemist',
    'storm_harpy',
    'iron_berserker',
    'crystal_arachnid',
    'cursed_ronin',
    'void_mage',
    'ice_drake',
    'obsidian_reaper',
    'eclipse_overlord',
    'frost_titan',
    'abyss_seraph',
    'inferno_shogun',
    'void_monarch',
  ]) {
    assert.ok(seenSprites.has(key), `Missing enemy spriteKey in wave rotation: ${key}`);
  }

  // Slower, monotonically increasing profile XP thresholds
  assert.ok(getPlayerXpRequired(1) > 100);
  assert.ok(getPlayerXpRequired(2) > getPlayerXpRequired(1));
  assert.ok(getPlayerXpRequired(10) > getPlayerXpRequired(5));

  // Guild blessings & rank titles
  assert.ok(getGuildBlessingCost(1, 'atk') > getGuildBlessingCost(0, 'atk'));
  assert.ok(getGuildBlessingCost(1, 'gold') > getGuildBlessingCost(0, 'gold'));
  assert.ok(getGuildBlessingCost(1, 'crit') > getGuildBlessingCost(0, 'crit'));
  assert.deepEqual(getGuildBlessingsTotals({ atkLv: 2, goldLv: 3, critLv: 4 }), {
    atkPct: 16,
    goldPct: 30,
    critPct: 8,
  });
  assert.notEqual(getGuildRankTitle(1), getGuildRankTitle(25));

  // Buffed store coffers
  const explorer = SPECIAL_STORE_OFFERS.find((o) => o.id === 'bundle_explorer');
  const emperor = SPECIAL_STORE_OFFERS.find((o) => o.id === 'bundle_emperor');
  assert.equal(explorer?.rewards?.ice, 220);
  assert.equal(emperor?.rewards?.rubies, 15);
  assert.equal(emperor?.rewards?.gold, 1200000);

  // Achievements pool & progress reader
  assert.ok(ACHIEVEMENTS_POOL.length >= 8);
  const firstAch = ACHIEVEMENTS_POOL[0];
  const progress = getAchievementProgressValue(firstAch, {
    bestWave: 20,
    unlockedHeroes: 5,
    unlockedPets: 1,
    bossesCleared: 3,
    towerBestFloor: 4,
    summonsDone: 10,
    guildLevel: 2,
  });
  assert.equal(progress, 20);
});

test('areWaveEnemiesDefeated prevents cross-wave victory race and detects zero-hp wave completion', () => {
  const wave1Enemies = buildWaveEnemies(1);
  assert.equal(areWaveEnemiesDefeated(1, []), false);
  assert.equal(areWaveEnemiesDefeated(1, wave1Enemies), false);
  const partialDead = wave1Enemies.map((e, i) => (i === 0 ? { ...e, hp: 0 } : e));
  assert.equal(areWaveEnemiesDefeated(1, partialDead), false);
  const allDead = wave1Enemies.map((e) => ({ ...e, hp: 0 }));
  assert.equal(areWaveEnemiesDefeated(1, allDead), true);
  // Stale wave 1 enemies must never prematurely trigger wave 2 victory
  assert.equal(areWaveEnemiesDefeated(2, allDead), false);
});

test('Lily Crimson Ice zero self-heal, crystal cap at 10, shatter knockback/crit, and 2-turn element strip', () => {
  assert.equal(shouldLilySkipHealing('xmas_crimson_valkyrie'), true);
  assert.equal(shouldLilySkipHealing('sakura_healer'), false);

  let crystals = 0;
  for (let i = 0; i < 4; i++) {
    const res = crystallizeLilyDamage(crystals, 2);
    crystals = res.nextCrystals;
    assert.equal(res.triggeredTimeFreeze, false);
  }
  assert.equal(crystals, 8);
  const capRes = crystallizeLilyDamage(crystals, 5);
  assert.equal(capRes.nextCrystals, 10);
  assert.equal(capRes.triggeredTimeFreeze, true);

  const emptyShatter = shatterLilyCrystals(0);
  assert.equal(emptyShatter.fragileApplied, false);
  assert.equal(emptyShatter.damageMultiplier, 1);

  const fullShatter = shatterLilyCrystals(10);
  assert.equal(fullShatter.shatteredCount, 10);
  assert.equal(fullShatter.fragileApplied, true);
  assert.equal(fullShatter.didFreezeTime, true);
  assert.ok(fullShatter.damageMultiplier > 2);

  let turns = stripEnemyElementOnHit();
  assert.equal(turns, 2);
  const t1 = consumeStrippedElementTurn(turns);
  assert.equal(t1.remainingTurns, 1);
  assert.ok(t1.atkMultiplier < 1);
  const t2 = consumeStrippedElementTurn(t1.remainingTurns);
  assert.equal(t2.remainingTurns, 0);
  assert.ok(t2.atkMultiplier < 1);
  const t3 = consumeStrippedElementTurn(t2.remainingTurns);
  assert.equal(t3.remainingTurns, 0);
  assert.equal(t3.atkMultiplier, 1);
});

test('max 3 equipped accessories enforced in toggleEquipItemWithLimit, bonuses, and save restore', () => {
  assert.equal(MAX_EQUIPPED_ACCESSORIES, 3);

  const sampleItems: Item[] = ACCESSORY_POOL.slice(0, 5).map((acc) => ({
    ...acc,
    count: 1,
    equipped: false,
  }));

  let cur = sampleItems;
  for (let i = 0; i < 3; i++) {
    const res = toggleEquipItemWithLimit(cur, cur[i].id);
    assert.equal(res.blocked, false);
    cur = res.items;
  }
  assert.equal(cur.filter((x) => x.equipped).length, 3);

  // Attempting to equip a 4th item must be blocked cleanly
  const blockedRes = toggleEquipItemWithLimit(cur, cur[3].id);
  assert.equal(blockedRes.blocked, true);
  assert.equal(blockedRes.items.filter((x) => x.equipped).length, 3);

  // Unequipping one allows equipping the 4th item
  const unequipRes = toggleEquipItemWithLimit(cur, cur[0].id);
  assert.equal(unequipRes.blocked, false);
  const swapInRes = toggleEquipItemWithLimit(unequipRes.items, cur[3].id);
  assert.equal(swapInRes.blocked, false);
  assert.equal(swapInRes.items.filter((x) => x.equipped).length, 3);

  // computeEquipmentBonuses caps at 3 even if corrupted save had 5 equipped
  const allFiveEquipped = sampleItems.map((it) => ({ ...it, equipped: true }));
  const topThreeExpected = computeEquipmentBonuses(allFiveEquipped.slice(0, 3));
  assert.deepEqual(computeEquipmentBonuses(allFiveEquipped), topThreeExpected);

  // restoreItemsFromSave clamps 5 equipped items down to 3 highest-rarity ones
  const savedItems: Record<string, { count: number; equipped: boolean }> = {};
  for (const acc of ACCESSORY_POOL.slice(0, 5)) {
    savedItems[acc.id] = { count: 1, equipped: true };
  }
  const restored = restoreItemsFromSave(savedItems, ACCESSORY_POOL);
  const equippedRestored = restored.filter((it) => it.equipped);
  assert.equal(equippedRestored.length, 3);
  assert.ok(equippedRestored.every((it) => it.rarity !== 'common'), 'Lower rarity item should be unequipped first');
});

test('detectDefaultLocale maps Russia/CIS to ru, Americas/en to en, and honors saved override', () => {
  assert.equal(detectDefaultLocale({ timeZone: 'Europe/Moscow', languages: ['en-US'] }), 'ru');
  assert.equal(detectDefaultLocale({ timeZone: 'Asia/Vladivostok', languages: [] }), 'ru');
  assert.equal(detectDefaultLocale({ timeZone: 'America/New_York', languages: ['ru-RU'] }), 'en');
  assert.equal(detectDefaultLocale({ timeZone: 'America/Los_Angeles', languages: [] }), 'en');
  assert.equal(detectDefaultLocale({ timeZone: 'Europe/London', languages: ['en-GB'] }), 'en');
  assert.equal(detectDefaultLocale({ timeZone: 'Europe/London', languages: ['ru-RU'] }), 'ru');
  assert.equal(detectDefaultLocale({ saved: 'en', timeZone: 'Europe/Moscow', languages: ['ru-RU'] }), 'en');
  assert.equal(detectDefaultLocale({ saved: 'ru', timeZone: 'America/New_York', languages: ['en-US'] }), 'ru');
});

test('all 27 heroes have unique skill motion IDs and VFX signatures', () => {
  assert.equal(INITIAL_HEROES.length, 27);
  const motionIds = new Set<string>();
  const signatures = new Set<string>();
  for (const hero of INITIAL_HEROES) {
    const cfg = HERO_SKILL_CONFIGS[hero.spriteKey];
    assert.ok(cfg, `Missing skill VFX config for ${hero.spriteKey}`);
    assert.ok(!motionIds.has(cfg.id), `Duplicate skill motion id ${cfg.id} on ${hero.spriteKey}`);
    motionIds.add(cfg.id);
    const sig = `${cfg.vfxSprite}|${cfg.vfxAnimClass}|${cfg.primaryColor}|${cfg.strikeCount}`;
    assert.ok(!signatures.has(sig), `Duplicate VFX signature ${sig} on ${hero.spriteKey}`);
    signatures.add(sig);
  }
  assert.equal(motionIds.size, 27);
  assert.equal(signatures.size, 27);
});

test('all hero, Lily animation, pet, and accessory PNG models are strictly 416x416', () => {
  const spritesDir = path.resolve(process.cwd(), 'src/assets/sprites');
  const files = fs.readdirSync(spritesDir);
  const modelFiles = files.filter(
    (f) =>
      f.endsWith('.png') &&
      (f.startsWith('hero_') ||
        f.startsWith('lily_frame_') ||
        f === 'lily_scythe_weapon_256.png' ||
        f.startsWith('pet_') ||
        f.startsWith('acc_') ||
        f.startsWith('relic_'))
  );
  // 27 heroes + 5 lily frames + 1 lily weapon + 7 pets + 10 accessories + 3 shop relics = 53
  assert.equal(modelFiles.length, 53);
  for (const file of modelFiles) {
    const buf = fs.readFileSync(path.join(spritesDir, file));
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    assert.equal(width, 416, `${file} width must be 416, got ${width}`);
    assert.equal(height, 416, `${file} height must be 416, got ${height}`);
  }
});
