import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider, testFirestoreConnection } from './firebase';
import {
  ChestPullResult,
  Enemy,
  GameSettings,
  Hero,
  Item,
  Pet,
  Quest,
  Rarity,
  TabType,
} from './types';
import {
  ACCESSORY_POOL,
  INITIAL_ENEMIES,
  INITIAL_HEROES,
  INITIAL_ITEMS,
  INITIAL_PETS,
  INITIAL_QUESTS,
  WINTER_CALENDAR,
} from './data/heroesData';
import {
  ascendHero,
  buildWaveEnemies,
  calculateSquadPower,
  computeEquipmentBonuses,
  computePetBonuses,
  computeWaveReward,
  getBossDistance,
  getHeroUpgradeCost,
  getSummonCost,
  pickFromPoolByRarity,
  rollRarity,
  upgradeHeroStats,
} from './game/combat';
import {
  ACCESSORY_CHEST_RATES,
  getHighestRarity,
  GOLD_PACKS,
  HERO_CHEST_RATES,
  MYTHIC_CHEST_RATES,
  PET_CHEST_RATES,
  RARITY_META,
} from './game/rarity';
import { soundManager } from './utils/audio';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BattleArena } from './components/BattleArena';
import { ShaderOverlay } from './components/ShaderOverlay';

const HeroesModal = lazy(() =>
  import('./components/HeroesModal').then((m) => ({ default: m.HeroesModal }))
);
const InventoryModal = lazy(() =>
  import('./components/InventoryModal').then((m) => ({ default: m.InventoryModal }))
);
const PetsModal = lazy(() =>
  import('./components/PetsModal').then((m) => ({ default: m.PetsModal }))
);
const GuildModal = lazy(() =>
  import('./components/GuildModal').then((m) => ({ default: m.GuildModal }))
);
const QuestsModal = lazy(() =>
  import('./components/QuestsModal').then((m) => ({ default: m.QuestsModal }))
);
const ShopModal = lazy(() =>
  import('./components/ShopModal').then((m) => ({ default: m.ShopModal }))
);
const RanksModal = lazy(() =>
  import('./components/RanksModal').then((m) => ({ default: m.RanksModal }))
);
const EventModal = lazy(() =>
  import('./components/EventModal').then((m) => ({ default: m.EventModal }))
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);

const DAY_MS = 24 * 60 * 60 * 1000;

const SETTINGS_STORAGE_KEY = 'pac_winter_settings_v2';
const CALENDAR_STORAGE_KEY = 'pac_winter_calendar_v1';
const GUILD_STORAGE_KEY = 'pac_winter_guild_v1';

interface GuildState {
  level: number;
  xp: number;
}

function loadGuildState(): GuildState {
  try {
    const raw = window.localStorage.getItem(GUILD_STORAGE_KEY);
    if (!raw) return { level: 1, xp: 0 };
    const parsed = JSON.parse(raw) as Partial<GuildState>;
    const level =
      typeof parsed.level === 'number' && Number.isFinite(parsed.level) && parsed.level >= 1
        ? Math.floor(parsed.level)
        : 1;
    const xp =
      typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) && parsed.xp >= 0
        ? Math.floor(parsed.xp)
        : 0;
    return { level, xp };
  } catch {
    return { level: 1, xp: 0 };
  }
}

interface CalendarState {
  claimedDay: number;
  nextClaimAt: number;
}

function loadCalendarState(): CalendarState {
  try {
    const raw = window.localStorage.getItem(CALENDAR_STORAGE_KEY);
    if (!raw) return { claimedDay: 0, nextClaimAt: 0 };
    const parsed = JSON.parse(raw) as Partial<CalendarState>;
    const claimedDay =
      typeof parsed.claimedDay === 'number' && parsed.claimedDay >= 0 && parsed.claimedDay <= WINTER_CALENDAR.length
        ? Math.floor(parsed.claimedDay)
        : 0;
    const nextClaimAt =
      typeof parsed.nextClaimAt === 'number' && Number.isFinite(parsed.nextClaimAt)
        ? parsed.nextClaimAt
        : 0;
    return { claimedDay, nextClaimAt };
  } catch {
    return { claimedDay: 0, nextClaimAt: 0 };
  }
}

const DEFAULT_SETTINGS: GameSettings = {
  playerName: 'Странник',
  shaderEnabled: true,
  shaderIntensity: 0.78,
  snowDensity: 'medium',
  arenaTheme: 'winter',
  screenShake: true,
  soundEnabled: true,
  sfxVolume: 0.7,
};

function loadSettings(): GameSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      playerName:
        typeof parsed.playerName === 'string' && parsed.playerName.trim().length >= 2
          ? parsed.playerName.trim().slice(0, 24)
          : DEFAULT_SETTINGS.playerName,
      shaderEnabled:
        typeof parsed.shaderEnabled === 'boolean'
          ? parsed.shaderEnabled
          : DEFAULT_SETTINGS.shaderEnabled,
      shaderIntensity:
        typeof parsed.shaderIntensity === 'number' &&
        parsed.shaderIntensity >= 0.2 &&
        parsed.shaderIntensity <= 1
          ? parsed.shaderIntensity
          : DEFAULT_SETTINGS.shaderIntensity,
      snowDensity:
        parsed.snowDensity === 'off' ||
        parsed.snowDensity === 'light' ||
        parsed.snowDensity === 'medium' ||
        parsed.snowDensity === 'blizzard'
          ? parsed.snowDensity
          : DEFAULT_SETTINGS.snowDensity,
      arenaTheme:
        parsed.arenaTheme === 'winter' || parsed.arenaTheme === 'shrine'
          ? parsed.arenaTheme
          : DEFAULT_SETTINGS.arenaTheme,
      screenShake:
        typeof parsed.screenShake === 'boolean' ? parsed.screenShake : DEFAULT_SETTINGS.screenShake,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_SETTINGS.soundEnabled,
      sfxVolume:
        typeof parsed.sfxVolume === 'number' && parsed.sfxVolume >= 0 && parsed.sfxVolume <= 1
          ? parsed.sfxVolume
          : DEFAULT_SETTINGS.sfxVolume,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('battle');
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [showSettings, setShowSettings] = useState(false);

  const [user, setUser] = useState<User | null>(null);

  const [playerLevel, setPlayerLevel] = useState(1);
  const [playerXp, setPlayerXp] = useState(0);
  const [rubies, setRubies] = useState(0);
  const [diamonds, setDiamonds] = useState(0);
  const [gold, setGold] = useState(0);
  const [snowflakes, setSnowflakes] = useState(0);
  const [wave, setWave] = useState(1);
  const [bestWave, setBestWave] = useState(0);
  const [calendar, setCalendar] = useState<CalendarState>(() => loadCalendarState());
  const [guild, setGuild] = useState<GuildState>(() => loadGuildState());

  const [pityEpic, setPityEpic] = useState(0);
  const [pityLegendary, setPityLegendary] = useState(0);

  const [heroes, setHeroes] = useState<Hero[]>(INITIAL_HEROES);
  const [enemies, setEnemies] = useState<Enemy[]>(INITIAL_ENEMIES);
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS);
  const [pets, setPets] = useState<Pet[]>(INITIAL_PETS);
  const [quests, setQuests] = useState<Quest[]>(INITIAL_QUESTS);

  const [questProgress, setQuestProgress] = useState<Record<Quest['progressKey'], number>>({
    wavesCleared: 0,
    heroesUpgraded: 0,
    summonsDone: 0,
    eventClaimed: 0,
    shaderUsed: 0,
    treesClicked: 0,
  });

  useEffect(() => {
    soundManager.soundEnabled = settings.soundEnabled;
    soundManager.volume = settings.sfxVolume;
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(calendar));
    } catch {
      // Ignore storage quota errors
    }
  }, [calendar]);

  useEffect(() => {
    try {
      window.localStorage.setItem(GUILD_STORAGE_KEY, JSON.stringify(guild));
    } catch {
      // Ignore storage quota errors
    }
  }, [guild]);

  useEffect(() => {
    testFirestoreConnection().catch(() => {});
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser?.displayName && settings.playerName === DEFAULT_SETTINGS.playerName) {
        setSettings((prev) => ({
          ...prev,
          playerName: currentUser.displayName!.trim().slice(0, 24),
        }));
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdateSettings = (patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    if (patch.shaderEnabled !== undefined && patch.shaderEnabled !== settings.shaderEnabled) {
      setQuestProgress((prev) => ({ ...prev, shaderUsed: prev.shaderUsed + 1 }));
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      soundManager.playBell();
    } catch {
      // Popup closed or blocked
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      soundManager.playClick();
    } catch {
      // Ignore errors
    }
  };

  const bossIn = getBossDistance(wave);
  const activeSquad = useMemo(() => heroes.filter((h) => h.unlocked && h.inSquad), [heroes]);
  const eqBonus = useMemo(() => computeEquipmentBonuses(items), [items]);
  const petBonus = useMemo(() => computePetBonuses(pets), [pets]);
  const guildAtkPct = guild.level * 5;
  const totalGoldPct = petBonus.goldPct + guild.level * 5;
  const squadPower = useMemo(
    () => calculateSquadPower(heroes, eqBonus, petBonus, guild.level),
    [heroes, eqBonus, petBonus, guild.level]
  );
  const featuredHeroKey = activeSquad[0]?.spriteKey ?? 'aurora_ronin';

  const hasUpgradeAlert = heroes.some(
    (h) => h.unlocked && gold >= getHeroUpgradeCost(h.level, h.rarity, h.upgradeMultiplier)
  );
  const hasQuestAlert = quests.some(
    (q) => !q.claimed && (questProgress[q.progressKey] ?? 0) >= q.target
  );

  const handleVictory = () => {
    const reward = computeWaveReward(wave, totalGoldPct, petBonus.snowPct);
    setGold((prev) => prev + reward.gold);
    setDiamonds((prev) => prev + reward.diamonds);
    if (reward.rubies > 0) setRubies((prev) => prev + reward.rubies);
    if (reward.snowflakes > 0) setSnowflakes((prev) => prev + reward.snowflakes);

    setPlayerXp((prev) => {
      const next = prev + reward.xp;
      if (next >= 100) {
        setPlayerLevel((lvl) => lvl + 1);
        return next - 100;
      }
      return next;
    });

    setQuestProgress((prev) => ({ ...prev, wavesCleared: prev.wavesCleared + 1 }));

    const nextWave = wave + 1;
    setWave(nextWave);
    setBestWave((prev) => Math.max(prev, nextWave));
    setEnemies(buildWaveEnemies(nextWave));
  };

  const handleUpgradeHero = (heroId: string): boolean => {
    const target = heroes.find((h) => h.id === heroId);
    if (!target || !target.unlocked) return false;
    const cost = getHeroUpgradeCost(target.level, target.rarity, target.upgradeMultiplier);
    if (gold < cost) return false;

    setGold((prev) => prev - cost);
    setHeroes((prev) => prev.map((h) => (h.id === heroId ? upgradeHeroStats(h) : h)));
    setQuestProgress((prev) => ({ ...prev, heroesUpgraded: prev.heroesUpgraded + 1 }));
    return true;
  };

  const handleAscendHero = (heroId: string): boolean => {
    const target = heroes.find((h) => h.id === heroId);
    if (!target || !target.unlocked) return false;
    const nextHero = ascendHero(target);
    if (nextHero === target) return false;
    setHeroes((prev) => prev.map((h) => (h.id === heroId ? nextHero : h)));
    return true;
  };

  const handleToggleSquad = (heroId: string) => {
    setHeroes((prev) => {
      const target = prev.find((h) => h.id === heroId);
      if (!target || !target.unlocked) return prev;
      const currentInSquad = prev.filter((h) => h.unlocked && h.inSquad).length;
      if (target.inSquad && currentInSquad <= 1) return prev;
      if (!target.inSquad && currentInSquad >= 4) return prev;
      return prev.map((h) => (h.id === heroId ? { ...h, inSquad: !h.inSquad } : h));
    });
  };

  const handleToggleEquip = (itemId: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, equipped: !it.equipped } : it))
    );
  };

  const handleOpenHeroChest = (
    count: 1 | 10,
    kind: 'normal' | 'mythic'
  ): ChestPullResult | null => {
    if (kind === 'mythic') {
      if (rubies < 5) return null;
      setRubies((prev) => prev - 5);
    } else {
      const cost = getSummonCost(count);
      if (diamonds < cost) return null;
      setDiamonds((prev) => prev - cost);
    }

    const table = kind === 'mythic' ? MYTHIC_CHEST_RATES : HERO_CHEST_RATES;
    let nextPityEpic = pityEpic;
    let nextPityLeg = pityLegendary;
    const unlockedMap = new Map(heroes.map((h) => [h.id, h.unlocked]));
    const pulledMeta: ChestPullResult['items'] = [];
    const pulledRarities: Rarity[] = [];
    const unlockSet = new Set<string>();
    const shardsAdd: Record<string, number> = {};

    for (let i = 0; i < count; i++) {
      const rarity = rollRarity(table, Math.random(), nextPityEpic, nextPityLeg);
      pulledRarities.push(rarity);

      if (rarity === 'divine' || rarity === 'mythic' || rarity === 'legendary') {
        nextPityLeg = 0;
        nextPityEpic = 0;
      } else if (rarity === 'epic') {
        nextPityEpic = 0;
        nextPityLeg += 1;
      } else {
        nextPityEpic += 1;
        nextPityLeg += 1;
      }

      const hero = pickFromPoolByRarity(heroes, rarity, Math.random());
      const alreadyOwned = unlockedMap.get(hero.id) === true;

      if (!alreadyOwned) {
        unlockedMap.set(hero.id, true);
        unlockSet.add(hero.id);
        pulledMeta.push({
          id: hero.id,
          name: hero.name,
          rarity: hero.rarity,
          isNew: true,
          heroSpriteKey: hero.spriteKey,
        });
      } else {
        const gain = RARITY_META[hero.rarity].dupShards;
        shardsAdd[hero.id] = (shardsAdd[hero.id] ?? 0) + gain;
        pulledMeta.push({
          id: hero.id,
          name: hero.name,
          rarity: hero.rarity,
          isNew: false,
          shardsGained: gain,
          heroSpriteKey: hero.spriteKey,
        });
      }
    }

    setPityEpic(nextPityEpic);
    setPityLegendary(nextPityLeg);
    setHeroes((prev) =>
      prev.map((h) => ({
        ...h,
        unlocked: h.unlocked || unlockSet.has(h.id),
        shards: h.shards + (shardsAdd[h.id] ?? 0),
      }))
    );
    setQuestProgress((prev) => ({ ...prev, summonsDone: prev.summonsDone + count }));

    return {
      category: 'heroes',
      highestRarity: getHighestRarity(pulledRarities),
      items: pulledMeta,
    };
  };

  const handleOpenPetChest = (count: 1 | 5): ChestPullResult | null => {
    const cost = count === 1 ? 400 : 1800;
    if (diamonds < cost) return null;
    setDiamonds((prev) => prev - cost);

    const ownedMap = new Map(pets.map((p) => [p.id, p.unlocked]));
    const unlockSet = new Set<string>();
    const shardsAdd: Record<string, number> = {};
    const out: ChestPullResult['items'] = [];
    const rarities: Rarity[] = [];

    for (let i = 0; i < count; i++) {
      const rarity = rollRarity(PET_CHEST_RATES, Math.random());
      rarities.push(rarity);
      const pet = pickFromPoolByRarity(pets, rarity, Math.random());
      if (!ownedMap.get(pet.id)) {
        ownedMap.set(pet.id, true);
        unlockSet.add(pet.id);
        out.push({
          id: pet.id,
          name: pet.name,
          rarity: pet.rarity,
          isNew: true,
          petSpriteKey: pet.spriteKey,
          subtitle: `+${pet.atkPctBonus}% АТК`,
        });
      } else {
        const gain = RARITY_META[pet.rarity].dupShards;
        shardsAdd[pet.id] = (shardsAdd[pet.id] ?? 0) + gain;
        out.push({
          id: pet.id,
          name: pet.name,
          rarity: pet.rarity,
          isNew: false,
          shardsGained: gain,
          petSpriteKey: pet.spriteKey,
        });
      }
    }

    setPets((prev) =>
      prev.map((p) => ({
        ...p,
        unlocked: p.unlocked || unlockSet.has(p.id),
        shards: p.shards + (shardsAdd[p.id] ?? 0),
      }))
    );
    setQuestProgress((prev) => ({ ...prev, summonsDone: prev.summonsDone + count }));

    return {
      category: 'pets',
      highestRarity: getHighestRarity(rarities),
      items: out,
    };
  };

  const handleOpenAccessoryChest = (count: 1 | 5): ChestPullResult | null => {
    const cost = count === 1 ? 280 : 1250;
    if (diamonds < cost) return null;
    setDiamonds((prev) => prev - cost);

    const out: ChestPullResult['items'] = [];
    const rarities: Rarity[] = [];
    const additions = new Map<string, { item: Omit<Item, 'count' | 'equipped'>; qty: number }>();

    for (let i = 0; i < count; i++) {
      const rarity = rollRarity(ACCESSORY_CHEST_RATES, Math.random());
      rarities.push(rarity);
      const picked = pickFromPoolByRarity(ACCESSORY_POOL, rarity, Math.random());
      const cur = additions.get(picked.id);
      if (cur) cur.qty += 1;
      else additions.set(picked.id, { item: picked, qty: 1 });
      out.push({
        id: picked.id,
        name: picked.name,
        rarity: picked.rarity,
        isNew: true,
        itemSpriteKey: picked.spriteKey,
        subtitle: picked.stats.atk ? `+${picked.stats.atk} АТК` : picked.stats.def ? `+${picked.stats.def} ЗАЩ` : `+${picked.stats.hp} ОЗ`,
      });
    }

    setItems((prev) => {
      const next = [...prev];
      additions.forEach(({ item, qty }) => {
        const idx = next.findIndex((x) => x.id === item.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], count: next[idx].count + qty };
        } else {
          next.push({ ...item, count: qty, equipped: false });
        }
      });
      return next;
    });
    setQuestProgress((prev) => ({ ...prev, summonsDone: prev.summonsDone + count }));

    return {
      category: 'accessories',
      highestRarity: getHighestRarity(rarities),
      items: out,
    };
  };

  const handleBuyGoldPack = (packId: string): boolean => {
    const pack = GOLD_PACKS.find((p) => p.id === packId);
    if (!pack || diamonds < pack.diamondsCost) return false;
    setDiamonds((prev) => prev - pack.diamondsCost);
    setGold((prev) => prev + pack.goldAmount);
    return true;
  };

  const handleDonate = (amount: number): boolean => {
    if (gold < amount) return false;
    setGold((prev) => prev - amount);
    setGuild((prev) => {
      const nextXp = prev.xp + 500;
      if (nextXp >= 5000) {
        return { level: prev.level + 1, xp: nextXp - 5000 };
      }
      return { ...prev, xp: nextXp };
    });
    return true;
  };

  const handleClaimDailyGift = (): boolean => {
    if (calendar.claimedDay >= WINTER_CALENDAR.length) return false;
    if (Date.now() < calendar.nextClaimAt) return false;
    const gift = WINTER_CALENDAR[calendar.claimedDay];
    if (!gift) return false;
    setDiamonds((prev) => prev + gift.diamonds);
    setGold((prev) => prev + gift.gold);
    if (gift.rubies > 0) setRubies((prev) => prev + gift.rubies);
    setCalendar({
      claimedDay: calendar.claimedDay + 1,
      nextClaimAt: Date.now() + DAY_MS,
    });
    setQuestProgress((prev) => ({ ...prev, eventClaimed: prev.eventClaimed + 1 }));
    return true;
  };

  const handleBuySnowflakeOffer = (offerId: 'gold' | 'diamonds' | 'ruby'): boolean => {
    if (offerId === 'gold') {
      if (snowflakes < 20) return false;
      setSnowflakes((prev) => prev - 20);
      setGold((prev) => prev + 1500);
      return true;
    }
    if (offerId === 'diamonds') {
      if (snowflakes < 35) return false;
      setSnowflakes((prev) => prev - 35);
      setDiamonds((prev) => prev + 25);
      return true;
    }
    if (offerId === 'ruby') {
      if (snowflakes < 90) return false;
      setSnowflakes((prev) => prev - 90);
      setRubies((prev) => prev + 1);
      return true;
    }
    return false;
  };

  const handleClaimQuest = (questId: string) => {
    const target = quests.find((q) => q.id === questId);
    if (!target || target.claimed) return;
    if ((questProgress[target.progressKey] ?? 0) < target.target) return;
    setDiamonds((prev) => prev + target.rewardDiamonds);
    setGold((prev) => prev + target.rewardGold);
    setQuests((prev) => prev.map((q) => (q.id === questId ? { ...q, claimed: true } : q)));
  };

  const handleTreeClick = () => {
    setGold((prev) => prev + 15);
    setSnowflakes((prev) => prev + 1);
    setQuestProgress((prev) => ({ ...prev, treesClicked: prev.treesClicked + 1 }));
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#0b1320] text-slate-100">
      <Header
        playerName={settings.playerName}
        playerLevel={playerLevel}
        playerXp={playerXp}
        diamonds={diamonds}
        rubies={rubies}
        gold={gold}
        wave={wave}
        bestWave={bestWave}
        bossIn={bossIn}
        soundEnabled={settings.soundEnabled}
        onToggleSound={() => handleUpdateSettings({ soundEnabled: !settings.soundEnabled })}
        setActiveTab={setActiveTab}
        onOpenSettings={() => setShowSettings(true)}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          hasUpgradeAlert={hasUpgradeAlert}
          hasQuestAlert={hasQuestAlert}
        />

        {activeTab === 'battle' && (
          <BattleArena
            heroes={activeSquad}
            enemies={enemies}
            wave={wave}
            arenaTheme={settings.arenaTheme}
            snowDensity={settings.snowDensity}
            screenShake={settings.screenShake}
            eqBonus={eqBonus}
            petBonus={petBonus}
            guildAtkPct={guildAtkPct}
            onVictory={handleVictory}
            onOpenShop={() => setActiveTab('shop')}
            onOpenEvent={() => setActiveTab('event')}
            onTreeClick={handleTreeClick}
          />
        )}

        <Suspense fallback={<div className="flex-1 bg-[#0e1929]" />}>
          {activeTab === 'heroes' && (
            <HeroesModal
              heroes={heroes}
              gold={gold}
              onUpgradeHero={handleUpgradeHero}
              onAscendHero={handleAscendHero}
              onToggleSquad={handleToggleSquad}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryModal
              items={items}
              onToggleEquip={handleToggleEquip}
              onOpenShopAccessories={() => setActiveTab('shop')}
            />
          )}

          {activeTab === 'pets' && (
            <PetsModal pets={pets} onOpenShopPets={() => setActiveTab('shop')} />
          )}

          {activeTab === 'guild' && (
            <GuildModal
              gold={gold}
              guildLevel={guild.level}
              guildXp={guild.xp}
              onDonate={handleDonate}
            />
          )}

          {activeTab === 'quests' && (
            <QuestsModal
              quests={quests}
              progress={questProgress}
              onClaimQuest={handleClaimQuest}
            />
          )}

          {activeTab === 'shop' && (
            <ShopModal
              diamonds={diamonds}
              rubies={rubies}
              pityEpic={pityEpic}
              pityLegendary={pityLegendary}
              onOpenHeroChest={handleOpenHeroChest}
              onOpenPetChest={handleOpenPetChest}
              onOpenAccessoryChest={handleOpenAccessoryChest}
              onBuyGoldPack={handleBuyGoldPack}
            />
          )}

          {activeTab === 'ranks' && (
            <RanksModal
              user={user}
              playerName={settings.playerName}
              playerLevel={playerLevel}
              bestWave={bestWave}
              squadPower={squadPower}
              featuredHeroKey={featuredHeroKey}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
            />
          )}

          {activeTab === 'event' && (
            <EventModal
              claimedDay={calendar.claimedDay}
              nextClaimAt={calendar.nextClaimAt}
              snowflakes={snowflakes}
              onClaimDailyGift={handleClaimDailyGift}
              onBuySnowflakeOffer={handleBuySnowflakeOffer}
            />
          )}
        </Suspense>
      </div>

      {/* Unified single ultra-vanilla shader */}
      <ShaderOverlay
        enabled={settings.shaderEnabled}
        intensity={settings.shaderIntensity}
      />

      {showSettings && (
        <Suspense fallback={null}>
          <SettingsModal
            settings={settings}
            onChange={handleUpdateSettings}
            onClose={() => setShowSettings(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
