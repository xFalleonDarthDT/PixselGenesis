import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { auth, googleProvider, testFirestoreConnection } from './firebase';
import {
  ChestPullResult,
  Enemy,
  FrameId,
  GameSaveSnapshot,
  GameSettings,
  GuildBlessings,
  Hero,
  HeroSpriteKey,
  IceTowerState,
  Item,
  Pet,
  PlayerProfile,
  ProfileCardId,
  Quest,
  Rarity,
  StoreBuffs,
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
  ACHIEVEMENTS_POOL,
  EVENT_SHOP_OFFERS,
  EVENT_SHOP_VALKYRIE_COST,
  EventShopOffer,
  GUILD_EXPEDITIONS,
  GUILD_XP_PER_LEVEL,
  GUILD_XP_PER_PERCENT,
  ICE_TOWER_MAX_FLOORS,
  ascendHero,
  buildWaveEnemies,
  calculateSquadPower,
  computeEquipmentBonuses,
  computePetBonuses,
  computeWaveReward,
  getAchievementProgressValue,
  getBonfireCost,
  getBossDistance,
  getCurrentQuestDayKey,
  getEmberHeartCost,
  getExpeditionScaledReward,
  getFrostbladeCost,
  getFrostResonancePct,
  getGuildBlessingCost,
  getGuildBlessingsTotals,
  getGuildBonusPct,
  getHeroUpgradeCost,
  getIceChaliceCost,
  getIceChaliceIcePct,
  getIceSummonCost,
  getIceTowerFloorReward,
  getPlayerXpRequired,
  getRubySummonCost,
  getSummonCost,
  getThermalBarrierCost,
  pickFromPoolByRarity,
  rollRarity,
  shouldResetDailyQuests,
  upgradeHeroStats,
} from './game/combat';
import {
  ACCESSORY_CHEST_RATES,
  FREE_GEM_COOLDOWN_MS,
  GEM_PACKS,
  getHighestRarity,
  GOLD_PACKS,
  HERO_CHEST_RATES,
  MYTHIC_CHEST_RATES,
  PET_CHEST_RATES,
  RARITY_META,
  SPECIAL_STORE_OFFERS,
  SPEED_UNLOCK_COSTS,
  SpecialStoreOffer,
  XMAS_CHEST_RATES,
} from './game/rarity';
import {
  buildSaveSnapshot,
  clearAllLocalSaves,
  decodeSaveCode,
  DEFAULT_GUILD_BLESSINGS,
  DEFAULT_ICE_TOWER,
  DEFAULT_QUEST_PROGRESS,
  DEFAULT_STORE_BUFFS,
  encodeSaveCode,
  loadLocalSave,
  mergeSaveSnapshots,
  restoreHeroesFromSave,
  restoreItemsFromSave,
  restorePetsFromSave,
  restoreQuestsFromSave,
  saveLocalSave,
} from './game/saveSystem';
import {
  createDefaultProfile,
  getCardMeta,
  getFrameMeta,
  sanitizeBio,
} from './data/cosmeticsData';
import { deleteCloudSave, loadCloudSave, saveCloudSave } from './services/cloudSave';
import { deleteLeaderboardEntry, getLeaderboardCycleId, publishPlayerScore } from './services/leaderboard';
import { soundManager } from './utils/audio';
import { formatCompactNumber } from './utils/formatNumber';
import { Header } from './components/Header';
import { BottomDock } from './components/BottomDock';
import { BattleArena } from './components/BattleArena';
import { ShaderOverlay } from './components/ShaderOverlay';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandscapeGate } from './components/LandscapeGate';
import { PixelPreloader } from './components/PixelPreloader';
const HeroesModal = lazy(() => import('./components/HeroesModal').then((m) => ({ default: m.HeroesModal })));
const InventoryModal = lazy(() => import('./components/InventoryModal').then((m) => ({ default: m.InventoryModal })));
const PetsModal = lazy(() => import('./components/PetsModal').then((m) => ({ default: m.PetsModal })));
const GuildModal = lazy(() => import('./components/GuildModal').then((m) => ({ default: m.GuildModal })));
const QuestsModal = lazy(() => import('./components/QuestsModal').then((m) => ({ default: m.QuestsModal })));
const ShopModal = lazy(() => import('./components/ShopModal').then((m) => ({ default: m.ShopModal })));
const GemStoreModal = lazy(() => import('./components/GemStoreModal').then((m) => ({ default: m.GemStoreModal })));
const RanksModal = lazy(() => import('./components/RanksModal').then((m) => ({ default: m.RanksModal })));
const EventModal = lazy(() => import('./components/EventModal').then((m) => ({ default: m.EventModal })));
const SettingsModal = lazy(() => import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal })));
const ProfileModal = lazy(() => import('./components/ProfileModal').then((m) => ({ default: m.ProfileModal })));


const DAY_MS = 24 * 60 * 60 * 1000;

const SETTINGS_STORAGE_KEY = 'pac_winter_settings_v2';
const CALENDAR_STORAGE_KEY = 'pac_winter_calendar_v1';
const GUILD_STORAGE_KEY = 'pac_winter_guild_v1';

interface GuildState {
  level: number;
  xp: number;
}

function loadLegacyGuildState(): GuildState {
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

function loadLegacyCalendarState(): CalendarState {
  try {
    const raw = window.localStorage.getItem(CALENDAR_STORAGE_KEY);
    if (!raw) return { claimedDay: 0, nextClaimAt: 0 };
    const parsed = JSON.parse(raw) as Partial<CalendarState>;
    const claimedDay =
      typeof parsed.claimedDay === 'number' &&
      parsed.claimedDay >= 0 &&
      parsed.claimedDay <= WINTER_CALENDAR.length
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
  shaderPreset: 'bsl',
  shaderIntensity: 0.78,
  graphicsQuality: 'high',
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
      shaderPreset:
        parsed.shaderPreset === 'bsl' ||
        parsed.shaderPreset === 'aurora' ||
        parsed.shaderPreset === 'vanilla'
          ? parsed.shaderPreset
          : DEFAULT_SETTINGS.shaderPreset,
      shaderIntensity:
        typeof parsed.shaderIntensity === 'number' &&
        parsed.shaderIntensity >= 0.2 &&
        parsed.shaderIntensity <= 1
          ? parsed.shaderIntensity
          : DEFAULT_SETTINGS.shaderIntensity,
      graphicsQuality:
        parsed.graphicsQuality === 'standard' ||
        parsed.graphicsQuality === 'high' ||
        parsed.graphicsQuality === 'ultra'
          ? parsed.graphicsQuality
          : DEFAULT_SETTINGS.graphicsQuality,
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
  const initialSaveRef = useRef<GameSaveSnapshot | null | undefined>(undefined);
  if (initialSaveRef.current === undefined) {
    initialSaveRef.current = loadLocalSave();
  }
  const initialSave = initialSaveRef.current;

  const [activeTab, setActiveTab] = useState<TabType>('battle');
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [profile, setProfile] = useState<PlayerProfile>(
    () => initialSave?.profile ?? createDefaultProfile()
  );

  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number>(() => initialSave?.updatedAt ?? Date.now());
  const [cloudStatus, setCloudStatus] = useState<string | null>(null);

  const [playerLevel, setPlayerLevel] = useState(() => initialSave?.playerLevel ?? 1);
  const [playerXp, setPlayerXp] = useState(() => initialSave?.playerXp ?? 0);
  const [rubies, setRubies] = useState(() => initialSave?.rubies ?? 0);
  const [diamonds, setDiamonds] = useState(() => initialSave?.diamonds ?? 0);
  const [gold, setGold] = useState(() => initialSave?.gold ?? 0);
  const [snowflakes, setSnowflakes] = useState(() => initialSave?.snowflakes ?? 0);
  const [ice, setIce] = useState(() => initialSave?.ice ?? 0);
  const [wave, setWave] = useState(() => initialSave?.wave ?? 1);
  const [bestWave, setBestWave] = useState(() => initialSave?.bestWave ?? 0);

  const [calendar, setCalendar] = useState<CalendarState>(() =>
    initialSave
      ? { claimedDay: initialSave.claimedDay, nextClaimAt: initialSave.nextClaimAt }
      : loadLegacyCalendarState()
  );
  const [guild, setGuild] = useState<GuildState>(() =>
    initialSave
      ? { level: initialSave.guildLevel, xp: initialSave.guildXp }
      : loadLegacyGuildState()
  );
  const [guildBlessings, setGuildBlessings] = useState<GuildBlessings>(() =>
    initialSave?.guildBlessings ? { ...DEFAULT_GUILD_BLESSINGS, ...initialSave.guildBlessings } : { ...DEFAULT_GUILD_BLESSINGS }
  );

  const [pityEpic, setPityEpic] = useState(() => initialSave?.pityEpic ?? 0);
  const [pityLegendary, setPityLegendary] = useState(() => initialSave?.pityLegendary ?? 0);
  const [speed2xUnlocked, setSpeed2xUnlocked] = useState(() => initialSave?.speed2xUnlocked ?? false);
  const [speed4xUnlocked, setSpeed4xUnlocked] = useState(() => initialSave?.speed4xUnlocked ?? false);
  const [freeGemNextAt, setFreeGemNextAt] = useState(() => initialSave?.freeGemNextAt ?? 0);

  const [heroes, setHeroes] = useState<Hero[]>(() =>
    initialSave ? restoreHeroesFromSave(initialSave.heroes, INITIAL_HEROES) : INITIAL_HEROES
  );
  const [enemies, setEnemies] = useState<Enemy[]>(() => {
    const startWave = initialSave?.wave ?? 1;
    return startWave > 1 ? buildWaveEnemies(startWave) : INITIAL_ENEMIES;
  });
  const [items, setItems] = useState<Item[]>(() =>
    initialSave ? restoreItemsFromSave(initialSave.items, ACCESSORY_POOL) : INITIAL_ITEMS
  );
  const [pets, setPets] = useState<Pet[]>(() =>
    initialSave ? restorePetsFromSave(initialSave.pets, INITIAL_PETS) : INITIAL_PETS
  );
  const [quests, setQuests] = useState<Quest[]>(() =>
    initialSave ? restoreQuestsFromSave(initialSave.questsClaimed, INITIAL_QUESTS) : INITIAL_QUESTS
  );

  const [questProgress, setQuestProgress] = useState<Record<Quest['progressKey'], number>>(() =>
    initialSave
      ? { ...DEFAULT_QUEST_PROGRESS, ...initialSave.questProgress }
      : { ...DEFAULT_QUEST_PROGRESS }
  );
  const [iceTower, setIceTower] = useState<IceTowerState>(() =>
    initialSave?.iceTower
      ? { ...DEFAULT_ICE_TOWER, ...initialSave.iceTower, claimedChests: [...initialSave.iceTower.claimedChests] }
      : { ...DEFAULT_ICE_TOWER, claimedChests: [] }
  );
  const [storeBuffs, setStoreBuffs] = useState<StoreBuffs>(() =>
    initialSave?.storeBuffs ? { ...DEFAULT_STORE_BUFFS, ...initialSave.storeBuffs } : { ...DEFAULT_STORE_BUFFS }
  );
  const [isPreloaded, setIsPreloaded] = useState(false);
  const [questsResetDate, setQuestsResetDate] = useState<string>(
    () => initialSave?.questsResetDate ?? getCurrentQuestDayKey()
  );
  const [achievementsClaimed, setAchievementsClaimed] = useState<Record<string, boolean>>(
    () => initialSave?.achievementsClaimed ?? {}
  );
  const [guildExpeditions, setGuildExpeditions] = useState<Record<string, number>>(
    () => initialSave?.guildExpeditions ?? {}
  );

  const applySaveSnapshot = useCallback((snap: GameSaveSnapshot) => {
    setPlayerLevel(snap.playerLevel);
    setPlayerXp(snap.playerXp);
    setRubies(snap.rubies);
    setDiamonds(snap.diamonds);
    setGold(snap.gold);
    setSnowflakes(snap.snowflakes);
    setIce(snap.ice);
    setWave(snap.wave);
    setBestWave(snap.bestWave);
    setCalendar({ claimedDay: snap.claimedDay, nextClaimAt: snap.nextClaimAt });
    setGuild({ level: snap.guildLevel, xp: snap.guildXp });
    setGuildBlessings(
      snap.guildBlessings ? { ...DEFAULT_GUILD_BLESSINGS, ...snap.guildBlessings } : { ...DEFAULT_GUILD_BLESSINGS }
    );
    setGuildExpeditions(snap.guildExpeditions ?? {});
    setPityEpic(snap.pityEpic);
    setPityLegendary(snap.pityLegendary);
    setSpeed2xUnlocked(snap.speed2xUnlocked);
    setSpeed4xUnlocked(snap.speed4xUnlocked);
    setFreeGemNextAt(snap.freeGemNextAt);
    setHeroes(restoreHeroesFromSave(snap.heroes, INITIAL_HEROES));
    setEnemies(snap.wave > 1 ? buildWaveEnemies(snap.wave) : INITIAL_ENEMIES);
    setItems(restoreItemsFromSave(snap.items, ACCESSORY_POOL));
    setPets(restorePetsFromSave(snap.pets, INITIAL_PETS));
    setQuests(restoreQuestsFromSave(snap.questsClaimed, INITIAL_QUESTS));
    setQuestProgress({ ...DEFAULT_QUEST_PROGRESS, ...snap.questProgress });
    setIceTower(
      snap.iceTower
        ? { ...DEFAULT_ICE_TOWER, ...snap.iceTower, claimedChests: [...snap.iceTower.claimedChests] }
        : { ...DEFAULT_ICE_TOWER, claimedChests: [] }
    );
    setStoreBuffs(
      snap.storeBuffs ? { ...DEFAULT_STORE_BUFFS, ...snap.storeBuffs } : { ...DEFAULT_STORE_BUFFS }
    );
    setQuestsResetDate(snap.questsResetDate ?? getCurrentQuestDayKey());
    setAchievementsClaimed(snap.achievementsClaimed ?? {});
    setProfile(snap.profile ?? createDefaultProfile());
    saveLocalSave(snap);
    setLastSavedAt(Date.now());
  }, []);

  const currentSnapshot = useMemo(
    () =>
      buildSaveSnapshot({
        playerLevel,
        playerXp,
        rubies,
        diamonds,
        gold,
        snowflakes,
        ice,
        wave,
        bestWave,
        pityEpic,
        pityLegendary,
        speed2xUnlocked,
        speed4xUnlocked,
        freeGemNextAt,
        guildLevel: guild.level,
        guildXp: guild.xp,
        guildBlessings,
        guildExpeditions,
        claimedDay: calendar.claimedDay,
        nextClaimAt: calendar.nextClaimAt,
        heroes,
        pets,
        items,
        quests,
        questProgress,
        profile,
        iceTower,
        storeBuffs,
        questsResetDate,
        achievementsClaimed,
      }),
    [
      playerLevel,
      playerXp,
      rubies,
      diamonds,
      gold,
      snowflakes,
      ice,
      wave,
      bestWave,
      pityEpic,
      pityLegendary,
      speed2xUnlocked,
      speed4xUnlocked,
      freeGemNextAt,
      guild.level,
      guild.xp,
      guildBlessings,
      guildExpeditions,
      calendar.claimedDay,
      calendar.nextClaimAt,
      heroes,
      pets,
      items,
      quests,
      questProgress,
      profile,
      iceTower,
      storeBuffs,
      questsResetDate,
      achievementsClaimed,
    ]
  );

  const latestSnapshotRef = useRef<GameSaveSnapshot>(currentSnapshot);
  latestSnapshotRef.current = currentSnapshot;
  const didHydrateRef = useRef(false);
  const localEditedInSessionRef = useRef(false);
  const applyingExternalSaveRef = useRef(false);

  // Persist settings locally
  useEffect(() => {
    soundManager.soundEnabled = settings.soundEnabled;
    soundManager.volume = settings.sfxVolume;
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  // Persist legacy mirror keys for backwards compatibility
  useEffect(() => {
    try {
      window.localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(calendar));
      window.localStorage.setItem(GUILD_STORAGE_KEY, JSON.stringify(guild));
    } catch {
      // Ignore storage quota errors
    }
  }, [calendar, guild]);

  // Synchronous local save on every state change so rapid refresh/tab close never drops items or heroes
  useEffect(() => {
    if (!didHydrateRef.current) {
      didHydrateRef.current = true;
      return;
    }
    if (applyingExternalSaveRef.current) {
      applyingExternalSaveRef.current = false;
    } else {
      localEditedInSessionRef.current = true;
    }
    saveLocalSave(currentSnapshot);
    setLastSavedAt(Date.now());
  }, [currentSnapshot]);

  useEffect(() => {
    const flushNow = () => saveLocalSave(latestSnapshotRef.current);
    const onVisChange = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    window.addEventListener('beforeunload', flushNow);
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      window.removeEventListener('beforeunload', flushNow);
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, []);

  // Reset daily quests automatically every day at local midnight
  useEffect(() => {
    const checkReset = () => {
      if (shouldResetDailyQuests(questsResetDate)) {
        setQuests(INITIAL_QUESTS.map((q) => ({ ...q, claimed: false })));
        setQuestProgress({ ...DEFAULT_QUEST_PROGRESS });
        setQuestsResetDate(getCurrentQuestDayKey());
      }
    };
    checkReset();
    const id = window.setInterval(checkReset, 60_000);
    return () => window.clearInterval(id);
  }, [questsResetDate]);

  // Auth listener & monotonic cloud merge (never overwrites newer/unlocked local progress)
  useEffect(() => {
    testFirestoreConnection().catch(() => {});
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setEmailVerified(Boolean(currentUser?.emailVerified));
      if (currentUser?.displayName && settings.playerName === DEFAULT_SETTINGS.playerName) {
        setSettings((prev) => ({
          ...prev,
          playerName: currentUser.displayName!.trim().slice(0, 24),
        }));
      }
      if (currentUser && currentUser.emailVerified) {
        try {
          const cloud = await loadCloudSave(currentUser.uid);
          if (cloud) {
            const local = latestSnapshotRef.current;
            const merged = mergeSaveSnapshots(local, cloud, localEditedInSessionRef.current);
            applyingExternalSaveRef.current = true;
            applySaveSnapshot(merged);
            setCloudStatus('Облачное сохранение синхронизировано.');
          }
        } catch {
          // Offline or temporary network failure — keep local save intact
        }
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Periodic background cloud sync for verified users (tracks full inventory/heroes/pets/profile)
  const lastCloudDigestRef = useRef<string>('');
  useEffect(() => {
    if (!user || !user.emailVerified) return;
    const heroPowerDigest = heroes
      .filter((h) => h.unlocked)
      .map((h) => `${h.id}:${h.level}:${h.stars}:${h.shards}:${h.inSquad ? 1 : 0}`)
      .join(',');
    const petDigest = pets
      .filter((p) => p.unlocked)
      .map((p) => `${p.id}:${p.level}:${p.shards}`)
      .join(',');
    const itemDigest = items
      .map((it) => `${it.id}:${it.count}:${it.equipped ? 1 : 0}`)
      .join(',');
    const questsDigest = quests.filter((q) => q.claimed).map((q) => q.id).join(',');
    const achDigest = Object.keys(achievementsClaimed).filter((k) => achievementsClaimed[k]).sort().join(',');
    const expDigest = Object.keys(guildExpeditions)
      .sort()
      .map((k) => `${k}:${guildExpeditions[k]}`)
      .join(',');
    const digest = `${wave}|${bestWave}|${diamonds}|${gold}|${rubies}|${snowflakes}|${ice}|${speed2xUnlocked ? 1 : 0}${speed4xUnlocked ? 1 : 0}|${playerLevel}|${playerXp}|${guild.level}:${guild.xp}|${guildBlessings.atkLv}:${guildBlessings.goldLv}:${guildBlessings.critLv}|${expDigest}|${calendar.claimedDay}|${heroPowerDigest}|${petDigest}|${itemDigest}|${questsDigest}|${achDigest}|${questsResetDate}|${iceTower.bestFloor}:${iceTower.bonfireLevel}:${iceTower.thermalBarrierLevel}:${iceTower.frostbladeLevel ?? 0}:${iceTower.emberHeartLevel ?? 0}:${iceTower.iceChaliceLevel ?? 0}:${iceTower.claimedChests.join(',')}|${storeBuffs.goldBoostOwned ? 1 : 0}${storeBuffs.iceBoostOwned ? 1 : 0}${storeBuffs.atkBoostOwned ? 1 : 0}|${profile.equippedFrameId}|${profile.equippedCardId}|${profile.unlockedFrames.join(',')}|${profile.unlockedCards.join(',')}|${profile.avatarType}|${profile.avatarHeroKey}|${profile.bio}`;
    if (digest === lastCloudDigestRef.current) return;

    const timer = window.setTimeout(() => {
      lastCloudDigestRef.current = digest;
      saveCloudSave(user.uid, latestSnapshotRef.current)
        .then(() => setCloudStatus('Облачное сохранение актуально.'))
        .catch(() => {});
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [
    user,
    wave,
    bestWave,
    diamonds,
    gold,
    rubies,
    snowflakes,
    ice,
    speed2xUnlocked,
    speed4xUnlocked,
    heroes,
    pets,
    items,
    quests,
    achievementsClaimed,
    questsResetDate,
    iceTower,
    storeBuffs,
    guild.level,
    guild.xp,
    guildBlessings,
    guildExpeditions,
    calendar.claimedDay,
    playerLevel,
    playerXp,
    profile,
  ]);

  const handleSyncCloudNow = async () => {
    if (!user || !user.emailVerified) return;
    saveLocalSave(latestSnapshotRef.current);
    await saveCloudSave(user.uid, latestSnapshotRef.current);
    setCloudStatus('Сохранено в облако Firebase.');
  };

  const handleLoadCloudNow = async () => {
    if (!user || !user.emailVerified) return;
    const cloud = await loadCloudSave(user.uid);
    if (cloud) {
      applySaveSnapshot(cloud);
      setCloudStatus('Загружено из облака Firebase.');
    } else {
      setCloudStatus('Облачное сохранение пока пусто — сначала нажмите «Сохранить в облако».');
    }
  };

  const handleExportSaveCode = () => {
    const snap = latestSnapshotRef.current;
    saveLocalSave(snap);
    return encodeSaveCode(snap);
  };

  const handleImportSaveCode = (code: string): boolean => {
    const decoded = decodeSaveCode(code);
    if (!decoded) return false;
    applySaveSnapshot(decoded);
    return true;
  };

  const handleUpdateSettings = (patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    if (patch.shaderEnabled !== undefined && patch.shaderEnabled !== settings.shaderEnabled) {
      setQuestProgress((prev) => ({ ...prev, shaderUsed: prev.shaderUsed + 1 }));
    }
  };

  const mapAuthError = (err: unknown): string => {
    const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: unknown }).code) : '';
    switch (code) {
      case 'auth/operation-not-allowed':
        return 'Вход по почте ещё не включён в Firebase Console (Authentication -> Sign-in method -> Email/Password).';
      case 'auth/email-already-in-use':
        return 'Эта почта уже зарегистрирована. Переключитесь на «Вход».';
      case 'auth/invalid-email':
        return 'Некорректный адрес электронной почты.';
      case 'auth/weak-password':
        return 'Пароль слишком короткий (минимум 6 символов).';
      case 'auth/wrong-password':
      case 'auth/user-not-found':
      case 'auth/invalid-credential':
        return 'Неверная почта или пароль.';
      case 'auth/too-many-requests':
        return 'Слишком много попыток. Подождите немного и повторите.';
      case 'auth/popup-closed-by-user':
        return 'Окно входа Google было закрыто.';
      case 'auth/popup-blocked':
        return 'Браузер заблокировал всплывающее окно Google.';
      case 'auth/network-request-failed':
        return 'Ошибка сети. Проверьте интернет-соединение.';
      default:
        return 'Ошибка входа. Проверьте данные и попробуйте снова.';
    }
  };

  const handleSignIn = async (): Promise<string | null> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setUser(cred.user);
      setEmailVerified(Boolean(cred.user.emailVerified));
      soundManager.playBell();
      return null;
    } catch (err) {
      return mapAuthError(err);
    }
  };

  const handleEmailSignIn = async (email: string, password: string): Promise<string | null> => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      setUser(cred.user);
      setEmailVerified(Boolean(cred.user.emailVerified));
      soundManager.playBell();
      return null;
    } catch (err) {
      return mapAuthError(err);
    }
  };

  const handleEmailSignUp = async (
    email: string,
    password: string,
    displayName: string
  ): Promise<string | null> => {
    try {
      const cleanName = displayName.trim().slice(0, 24);
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (cleanName.length >= 2) {
        await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
        setSettings((prev) => ({ ...prev, playerName: cleanName }));
      }
      await sendEmailVerification(cred.user).catch(() => {});
      setUser(cred.user);
      setEmailVerified(Boolean(cred.user.emailVerified));
      soundManager.playBell();
      return null;
    } catch (err) {
      return mapAuthError(err);
    }
  };

  const handleResendVerification = async (): Promise<string | null> => {
    if (!auth.currentUser) return 'Сначала войдите в аккаунт.';
    try {
      await sendEmailVerification(auth.currentUser);
      return null;
    } catch (err) {
      return mapAuthError(err);
    }
  };

  const handleRefreshAuthUser = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      const verified = Boolean(auth.currentUser.emailVerified);
      setUser(auth.currentUser);
      setEmailVerified(verified);
      return verified;
    } catch {
      return false;
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setEmailVerified(false);
      soundManager.playClick();
    } catch {
      // Ignore errors
    }
  };

  const bossIn = getBossDistance(wave);
  const activeSquad = useMemo(() => heroes.filter((h) => h.unlocked && h.inSquad), [heroes]);
  const eqBonus = useMemo(() => computeEquipmentBonuses(items), [items]);
  const petBonus = useMemo(() => computePetBonuses(pets), [pets]);
  const guildAtkPct = getGuildBonusPct(guild.level, guild.xp);
  const guildBlessingBonuses = getGuildBlessingsTotals(guildBlessings);
  const totalGoldPct = petBonus.goldPct + guildAtkPct + guildBlessingBonuses.goldPct + (storeBuffs.goldBoostOwned ? 25 : 0);
  const totalIcePct = storeBuffs.iceBoostOwned ? 30 : 0;
  const permAtkPct = storeBuffs.atkBoostOwned ? 15 : 0;
  const frostResonanceAtkPct = getFrostResonancePct(iceTower.bestFloor);
  const totalGuildCombatAtkPct = guildAtkPct + guildBlessingBonuses.atkPct;
  const squadPower = useMemo(
    () =>
      calculateSquadPower(
        heroes,
        eqBonus,
        petBonus,
        guild.level,
        totalGuildCombatAtkPct,
        permAtkPct + frostResonanceAtkPct
      ),
    [heroes, eqBonus, petBonus, guild.level, totalGuildCombatAtkPct, permAtkPct, frostResonanceAtkPct]
  );
  const featuredHeroKey = activeSquad[0]?.spriteKey ?? 'aurora_ronin';
  const valkyrieUnlocked = useMemo(
    () => heroes.some((h) => h.id === 'hero_xmas_crimson_valkyrie' && h.unlocked),
    [heroes]
  );
  const unlockedHeroesCount = useMemo(() => heroes.filter((h) => h.unlocked).length, [heroes]);
  const unlockedPetsCount = useMemo(() => pets.filter((p) => p.unlocked).length, [pets]);
  const achievementStats = useMemo(
    () => ({
      bestWave: Math.max(1, bestWave),
      unlockedHeroes: unlockedHeroesCount,
      unlockedPets: unlockedPetsCount,
      bossesCleared: questProgress.bossesCleared,
      towerBestFloor: iceTower.bestFloor,
      summonsDone: questProgress.summonsDone,
      guildLevel: guild.level,
    }),
    [bestWave, unlockedHeroesCount, unlockedPetsCount, questProgress.bossesCleared, iceTower.bestFloor, questProgress.summonsDone, guild.level]
  );
  const playerXpRequired = getPlayerXpRequired(playerLevel);

  const waveRef = useRef(wave);
  waveRef.current = wave;
  const playerLevelRef = useRef(playerLevel);
  playerLevelRef.current = playerLevel;
  const playerXpRef = useRef(playerXp);
  playerXpRef.current = playerXp;
  const totalGoldPctRef = useRef(totalGoldPct);
  totalGoldPctRef.current = totalGoldPct;
  const snowPctRef = useRef(petBonus.snowPct);
  snowPctRef.current = petBonus.snowPct;
  const totalIcePctRef = useRef(totalIcePct);
  totalIcePctRef.current = totalIcePct;

  // Automatic silent leaderboard score sync (updates on new best wave, profile changes, or new 2-hour cycle)
  const lastLbSyncKeyRef = useRef<string>('');
  useEffect(() => {
    if (!user || !user.emailVerified) return;
    const safeWave = Math.max(1, bestWave);
    const cycleId = getLeaderboardCycleId();
    const avatarHero = profile.avatarHeroKey || featuredHeroKey;
    const syncKey = `${user.uid}|${cycleId}|${safeWave}|${Math.floor(squadPower / 100)}|${settings.playerName}|${profile.bio}|${profile.avatarType}|${avatarHero}|${profile.avatarCustomDataUrl.length}|${profile.equippedFrameId}|${profile.equippedCardId}`;
    if (syncKey === lastLbSyncKeyRef.current) return;

    const timer = window.setTimeout(() => {
      lastLbSyncKeyRef.current = syncKey;
      publishPlayerScore({
        displayName: settings.playerName,
        bestWave: safeWave,
        playerLevel,
        power: squadPower,
        avatarHeroKey: avatarHero,
        bio: profile.bio,
        avatarType: profile.avatarType,
        avatarCustomDataUrl: profile.avatarCustomDataUrl,
        frameId: profile.equippedFrameId,
        cardId: profile.equippedCardId,
      }).catch(() => {
        // Silent retry on next cycle or progress change
      });
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [user, bestWave, playerLevel, squadPower, settings.playerName, featuredHeroKey, profile]);

  const hasUpgradeAlert = heroes.some(
    (h) => h.unlocked && gold >= getHeroUpgradeCost(h.level, h.rarity, h.upgradeMultiplier)
  );
  const hasQuestAlert =
    quests.some((q) => !q.claimed && (questProgress[q.progressKey] ?? 0) >= q.target) ||
    ACHIEVEMENTS_POOL.some(
      (a) => !achievementsClaimed[a.id] && getAchievementProgressValue(a, achievementStats) >= a.target
    );

  const handleVictory = useCallback(() => {
    const curWave = waveRef.current;
    const reward = computeWaveReward(
      curWave,
      totalGoldPctRef.current,
      snowPctRef.current,
      Math.random(),
      totalIcePctRef.current
    );
    setGold((prev) => prev + reward.gold);
    setDiamonds((prev) => prev + reward.diamonds);
    if (reward.rubies > 0) setRubies((prev) => prev + reward.rubies);
    if (reward.snowflakes > 0) setSnowflakes((prev) => prev + reward.snowflakes);
    if (reward.ice > 0) setIce((prev) => prev + reward.ice);

    let nextXp = playerXpRef.current + reward.xp;
    let nextLvl = playerLevelRef.current;
    while (nextXp >= getPlayerXpRequired(nextLvl)) {
      nextXp -= getPlayerXpRequired(nextLvl);
      nextLvl += 1;
    }
    playerXpRef.current = nextXp;
    playerLevelRef.current = nextLvl;
    setPlayerXp(nextXp);
    setPlayerLevel(nextLvl);

    setQuestProgress((prev) => ({
      ...prev,
      wavesCleared: prev.wavesCleared + 1,
      bossesCleared: curWave % 5 === 0 ? prev.bossesCleared + 1 : prev.bossesCleared,
    }));

    const nextWave = curWave + 1;
    waveRef.current = nextWave;
    setWave(nextWave);
    setBestWave((prev) => Math.max(prev, nextWave));
    setEnemies(buildWaveEnemies(nextWave));
  }, []);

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
    count: 1 | 10 | 100,
    kind: 'normal' | 'mythic'
  ): ChestPullResult | null => {
    if (kind === 'mythic') {
      const rubyCost = getRubySummonCost(count);
      if (rubies < rubyCost) return null;
      setRubies((prev) => prev - rubyCost);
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

      const regularPool = heroes.filter((h) => !h.eventOnly);
      const hero = pickFromPoolByRarity(regularPool.length > 0 ? regularPool : heroes, rarity, Math.random());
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

  const handleOpenXmasChest = (count: 1 | 10): ChestPullResult | null => {
    const cost = getIceSummonCost(count);
    if (ice < cost) return null;
    const xmasPool = heroes.filter((h) => h.eventOnly === 'xmas' && !h.shopExclusive);
    if (xmasPool.length === 0) return null;
    setIce((prev) => prev - cost);

    const unlockedMap = new Map(heroes.map((h) => [h.id, h.unlocked]));
    const pulledMeta: ChestPullResult['items'] = [];
    const pulledRarities: Rarity[] = [];
    const unlockSet = new Set<string>();
    const shardsAdd: Record<string, number> = {};

    for (let i = 0; i < count; i++) {
      const rarity = rollRarity(XMAS_CHEST_RATES, Math.random());
      pulledRarities.push(rarity);
      const hero = pickFromPoolByRarity(xmasPool, rarity, Math.random());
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

  const handleUpgradeBonfire = useCallback((): boolean => {
    const cost = getBonfireCost(iceTower.bonfireLevel);
    if (ice < cost) return false;
    setIce((prev) => prev - cost);
    setIceTower((prev) => ({ ...prev, bonfireLevel: prev.bonfireLevel + 1 }));
    return true;
  }, [ice, iceTower.bonfireLevel]);

  const handleUpgradeThermalBarrier = useCallback((): boolean => {
    const cost = getThermalBarrierCost(iceTower.thermalBarrierLevel);
    if (ice < cost) return false;
    setIce((prev) => prev - cost);
    setIceTower((prev) => ({ ...prev, thermalBarrierLevel: prev.thermalBarrierLevel + 1 }));
    return true;
  }, [ice, iceTower.thermalBarrierLevel]);

  const handleUpgradeTowerRelic = useCallback(
    (relic: 'frostblade' | 'emberHeart' | 'iceChalice'): boolean => {
      if (relic === 'frostblade') {
        const cur = iceTower.frostbladeLevel ?? 0;
        const cost = getFrostbladeCost(cur);
        if (ice < cost) return false;
        setIce((prev) => prev - cost);
        setIceTower((prev) => ({ ...prev, frostbladeLevel: (prev.frostbladeLevel ?? 0) + 1 }));
        return true;
      }
      if (relic === 'emberHeart') {
        const cur = iceTower.emberHeartLevel ?? 0;
        const cost = getEmberHeartCost(cur);
        if (ice < cost) return false;
        setIce((prev) => prev - cost);
        setIceTower((prev) => ({ ...prev, emberHeartLevel: (prev.emberHeartLevel ?? 0) + 1 }));
        return true;
      }
      const cur = iceTower.iceChaliceLevel ?? 0;
      const cost = getIceChaliceCost(cur);
      if (ice < cost) return false;
      setIce((prev) => prev - cost);
      setIceTower((prev) => ({ ...prev, iceChaliceLevel: (prev.iceChaliceLevel ?? 0) + 1 }));
      return true;
    },
    [ice, iceTower.frostbladeLevel, iceTower.emberHeartLevel, iceTower.iceChaliceLevel]
  );

  const handleSelectTowerFloor = useCallback((floor: number) => {
    setIceTower((prev) => ({
      ...prev,
      currentFloor: Math.max(
        1,
        Math.min(ICE_TOWER_MAX_FLOORS, Math.min(prev.bestFloor, Math.floor(floor)))
      ),
    }));
  }, []);

  const handleTowerFloorCleared = useCallback(
    (floor: number) => {
      const clampedFloor = Math.max(1, Math.min(ICE_TOWER_MAX_FLOORS, Math.floor(floor)));
      const alreadyClaimed = iceTower.claimedChests.includes(clampedFloor);
      const chaliceBonus = getIceChaliceIcePct(iceTower.iceChaliceLevel ?? 0);
      const reward = getIceTowerFloorReward(clampedFloor, totalIcePct + chaliceBonus, alreadyClaimed);
      const totalIceGain = reward.ice + reward.chestIce;
      if (totalIceGain > 0) setIce((prev) => prev + totalIceGain);
      if (reward.snowflakes > 0) setSnowflakes((prev) => prev + reward.snowflakes);
      if (reward.diamonds > 0) setDiamonds((prev) => prev + reward.diamonds);
      setIceTower((prev) => ({
        ...prev,
        bestFloor: Math.max(prev.bestFloor, Math.min(ICE_TOWER_MAX_FLOORS, clampedFloor + 1)),
        claimedChests:
          reward.isChestFloor && !prev.claimedChests.includes(clampedFloor)
            ? [...prev.claimedChests, clampedFloor]
            : prev.claimedChests,
      }));
      return reward;
    },
    [iceTower.claimedChests, totalIcePct]
  );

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
    setQuestProgress((prev) => ({
      ...prev,
      summonsDone: prev.summonsDone + count,
      petsUnlocked: unlockSet.size > 0 ? prev.petsUnlocked + unlockSet.size : prev.petsUnlocked,
    }));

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
        subtitle: picked.stats.atk
          ? `+${picked.stats.atk} АТК`
          : picked.stats.def
          ? `+${picked.stats.def} ЗАЩ`
          : `+${picked.stats.hp} ХП`,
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

  const handleClaimGemPack = (packId: string): boolean => {
    const pack = GEM_PACKS.find((p) => p.id === packId);
    if (!pack) return false;
    if (pack.rubyCost === 0) {
      if (Date.now() < freeGemNextAt) return false;
      setFreeGemNextAt(Date.now() + FREE_GEM_COOLDOWN_MS);
    } else {
      if (rubies < pack.rubyCost) return false;
      setRubies((prev) => prev - pack.rubyCost);
    }
    setDiamonds((prev) => prev + pack.gemsAmount);
    return true;
  };

  const handleBuySpeedUnlock = (tier: '2x' | '4x'): boolean => {
    if (tier === '2x') {
      if (speed2xUnlocked || diamonds < SPEED_UNLOCK_COSTS.speed2x) return false;
      setDiamonds((prev) => prev - SPEED_UNLOCK_COSTS.speed2x);
      setSpeed2xUnlocked(true);
      return true;
    }
    if (speed4xUnlocked || diamonds < SPEED_UNLOCK_COSTS.speed4x) return false;
    setDiamonds((prev) => prev - SPEED_UNLOCK_COSTS.speed4x);
    setSpeed4xUnlocked(true);
    return true;
  };

  const handleBuySpecialOffer = (offerId: SpecialStoreOffer['id']): boolean => {
    const offer = SPECIAL_STORE_OFFERS.find((o) => o.id === offerId);
    if (!offer) return false;
    if (offer.permanentBuffKey && storeBuffs[offer.permanentBuffKey]) return false;
    if (diamonds < offer.diamondsCost) return false;
    setDiamonds((prev) => prev - offer.diamondsCost);
    if (offer.permanentBuffKey) {
      setStoreBuffs((prev) => ({ ...prev, [offer.permanentBuffKey!]: true }));
    }
    if (offer.rewards) {
      if (offer.rewards.ice) setIce((prev) => prev + offer.rewards!.ice!);
      if (offer.rewards.snowflakes) setSnowflakes((prev) => prev + offer.rewards!.snowflakes!);
      if (offer.rewards.gold) setGold((prev) => prev + offer.rewards!.gold!);
      if (offer.rewards.rubies) setRubies((prev) => prev + offer.rewards!.rubies!);
    }
    return true;
  };

  const handleDonate = (amount: number): boolean => {
    if (gold < amount) return false;
    setGold((prev) => prev - amount);
    setGuild((prev) => {
      const nextXp = prev.xp + GUILD_XP_PER_PERCENT;
      if (nextXp >= GUILD_XP_PER_LEVEL) {
        return { level: prev.level + 1, xp: nextXp - GUILD_XP_PER_LEVEL };
      }
      return { ...prev, xp: nextXp };
    });
    setQuestProgress((prev) => ({ ...prev, guildDonated: prev.guildDonated + 1 }));
    return true;
  };

  const handleUpgradeGuildBlessing = (kind: 'atk' | 'gold' | 'crit'): boolean => {
    const lv =
      kind === 'atk' ? guildBlessings.atkLv : kind === 'gold' ? guildBlessings.goldLv : guildBlessings.critLv;
    const cost = getGuildBlessingCost(lv, kind);
    if (gold < cost) return false;
    setGold((prev) => prev - cost);
    setGuildBlessings((prev) => ({
      ...prev,
      atkLv: kind === 'atk' ? prev.atkLv + 1 : prev.atkLv,
      goldLv: kind === 'gold' ? prev.goldLv + 1 : prev.goldLv,
      critLv: kind === 'crit' ? prev.critLv + 1 : prev.critLv,
    }));
    setQuestProgress((prev) => ({ ...prev, guildDonated: prev.guildDonated + 1 }));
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
    if (gift.ice > 0) setIce((prev) => prev + gift.ice);
    setCalendar({
      claimedDay: calendar.claimedDay + 1,
      nextClaimAt: Date.now() + DAY_MS,
    });
    setQuestProgress((prev) => ({ ...prev, eventClaimed: prev.eventClaimed + 1 }));
    return true;
  };

  const handleBuySnowflakeOffer = (offerId: 'gold' | 'diamonds' | 'ruby' | 'ice'): boolean => {
    if (offerId === 'ice') {
      if (snowflakes < 20) return false;
      setSnowflakes((prev) => prev - 20);
      setIce((prev) => prev + 12);
      return true;
    }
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
      if (snowflakes < 1000) return false;
      setSnowflakes((prev) => prev - 1000);
      setRubies((prev) => prev + 1);
      return true;
    }
    return true;
  };

  const handleClaimExpedition = (
    expId: string
  ): { gold: number; diamonds: number; ice: number; guildXp: number } | null => {
    const exp = GUILD_EXPEDITIONS.find((e) => e.id === expId);
    if (!exp || guild.level < exp.minGuildLevel) return null;
    const now = Date.now();
    const nextReady = guildExpeditions[expId] ?? 0;
    if (nextReady > now) return null;
    const reward = getExpeditionScaledReward(exp, guild.level);
    setGold((prev) => prev + reward.gold);
    setDiamonds((prev) => prev + reward.diamonds);
    setIce((prev) => prev + reward.ice);
    setGuild((prev) => {
      let nextLv = prev.level;
      let nextXp = prev.xp + reward.guildXp;
      while (nextXp >= GUILD_XP_PER_LEVEL) {
        nextXp -= GUILD_XP_PER_LEVEL;
        nextLv += 1;
      }
      return { level: nextLv, xp: nextXp };
    });
    setGuildExpeditions((prev) => ({ ...prev, [expId]: now + exp.cooldownMs }));
    setQuestProgress((prev) => ({ ...prev, guildDonated: prev.guildDonated + 1 }));
    return reward;
  };

  const handleBuyCrimsonValkyrie = (): { ok: boolean; error?: string } => {
    if (valkyrieUnlocked) {
      return { ok: false, error: 'Лилия Багрового Льда уже открыта.' };
    }
    if (ice < EVENT_SHOP_VALKYRIE_COST.ice || snowflakes < EVENT_SHOP_VALKYRIE_COST.snowflakes) {
      return { ok: false, error: 'Нужно 500K Льда и 100K Снежинок.' };
    }
    setIce((prev) => prev - EVENT_SHOP_VALKYRIE_COST.ice);
    setSnowflakes((prev) => prev - EVENT_SHOP_VALKYRIE_COST.snowflakes);
    setHeroes((prev) =>
      prev.map((h) => (h.id === 'hero_xmas_crimson_valkyrie' ? { ...h, unlocked: true } : h))
    );
    return { ok: true };
  };

  const handleBuyEventShopOffer = (
    offerId: EventShopOffer['id']
  ): { ok: boolean; error?: string } => {
    const offer = EVENT_SHOP_OFFERS.find((o) => o.id === offerId);
    if (!offer) return { ok: false, error: 'Предложение не найдено.' };
    if (ice < offer.iceCost || snowflakes < offer.snowCost) {
      return { ok: false, error: 'Недостаточно Льда или Снежинок.' };
    }
    setIce((prev) => prev - offer.iceCost);
    setSnowflakes((prev) => prev - offer.snowCost);
    if (offer.bonfireLevels) {
      setIceTower((prev) => ({
        ...prev,
        bonfireLevel: prev.bonfireLevel + offer.bonfireLevels!,
      }));
    }
    if (offer.barrierLevels) {
      setIceTower((prev) => ({
        ...prev,
        thermalBarrierLevel: prev.thermalBarrierLevel + offer.barrierLevels!,
      }));
    }
    if (offer.diamondsGain) setDiamonds((prev) => prev + offer.diamondsGain!);
    if (offer.goldGain) setGold((prev) => prev + offer.goldGain!);
    if (offer.rubiesGain) setRubies((prev) => prev + offer.rubiesGain!);
    return { ok: true };
  };

  const handleClaimQuest = (questId: string) => {
    const target = quests.find((q) => q.id === questId);
    if (!target || target.claimed) return;
    if ((questProgress[target.progressKey] ?? 0) < target.target) return;
    setDiamonds((prev) => prev + target.rewardDiamonds);
    setGold((prev) => prev + target.rewardGold);
    setQuests((prev) => prev.map((q) => (q.id === questId ? { ...q, claimed: true } : q)));
  };

  const handleClaimAchievement = (achId: string) => {
    if (achievementsClaimed[achId]) return;
    const def = ACHIEVEMENTS_POOL.find((a) => a.id === achId);
    if (!def) return;
    if (getAchievementProgressValue(def, achievementStats) < def.target) return;
    setDiamonds((prev) => prev + def.rewardDiamonds);
    if (def.rewardRubies > 0) setRubies((prev) => prev + def.rewardRubies);
    if (def.rewardGold > 0) setGold((prev) => prev + def.rewardGold);
    setAchievementsClaimed((prev) => ({ ...prev, [achId]: true }));
  };

  const handleTreeClick = () => {
    setGold((prev) => prev + 15);
    setSnowflakes((prev) => prev + 1);
    setIce((prev) => prev + 1);
    setQuestProgress((prev) => ({ ...prev, treesClicked: prev.treesClicked + 1 }));
  };

  const handleUpdatePlayerName = (name: string) => {
    const clean = name.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (clean.length < 2) return;
    setSettings((prev) => ({ ...prev, playerName: clean }));
  };

  const handleUpdateBio = (bio: string) => {
    setProfile((prev) => ({ ...prev, bio: sanitizeBio(bio) }));
  };

  const handleSelectHeroAvatar = (heroKey: HeroSpriteKey) => {
    setProfile((prev) => ({ ...prev, avatarType: 'hero', avatarHeroKey: heroKey }));
  };

  const handleApplyCustomAvatar = (blocked: boolean, dataUrl: string) => {
    setProfile((prev) => ({
      ...prev,
      avatarType: blocked ? 'blocked' : 'custom',
      avatarCustomDataUrl: blocked ? '' : dataUrl,
    }));
  };

  const handleUnlockOrEquipFrame = (frameId: FrameId): string | null => {
    if (profile.unlockedFrames.includes(frameId)) {
      setProfile((prev) => ({ ...prev, equippedFrameId: frameId }));
      return null;
    }
    const meta = getFrameMeta(frameId);
    const needDiamonds = meta.diamondsCost || 0;
    const needRubies = meta.rubiesCost || 0;
    if (diamonds < needDiamonds || rubies < needRubies) {
      return `Недостаточно ресурсов! Требуется: ${formatCompactNumber(needDiamonds)} кристаллов и ${formatCompactNumber(needRubies)} рубинов.`;
    }
    setDiamonds((prev) => prev - needDiamonds);
    setRubies((prev) => prev - needRubies);
    setProfile((prev) => ({
      ...prev,
      unlockedFrames: Array.from(new Set([...prev.unlockedFrames, frameId])),
      equippedFrameId: frameId,
    }));
    return null;
  };

  const handleUnlockOrEquipCard = (cardId: ProfileCardId): string | null => {
    if (profile.unlockedCards.includes(cardId)) {
      setProfile((prev) => ({ ...prev, equippedCardId: cardId }));
      return null;
    }
    const meta = getCardMeta(cardId);
    if (meta.unlockWave && bestWave < meta.unlockWave) {
      return `Карточка открывается только с ${meta.unlockWave}-й волны! Ваша лучшая волна: ${bestWave}.`;
    }
    const needDiamonds = meta.diamondsCost || 0;
    const needRubies = meta.rubiesCost || 0;
    if (diamonds < needDiamonds || rubies < needRubies) {
      return `Недостаточно ресурсов! Требуется: ${formatCompactNumber(needDiamonds)} кристаллов и ${formatCompactNumber(needRubies)} рубинов.`;
    }
    if (needDiamonds > 0) setDiamonds((prev) => prev - needDiamonds);
    if (needRubies > 0) setRubies((prev) => prev - needRubies);
    setProfile((prev) => ({
      ...prev,
      unlockedCards: Array.from(new Set([...prev.unlockedCards, cardId])),
      equippedCardId: cardId,
    }));
    return null;
  };

  const OWNER_ADMIN_EMAIL = 'xdarthwaider@gmail.com';
  const isAdmin = Boolean(user?.email && user.email.toLowerCase() === OWNER_ADMIN_EMAIL);

  const handleAdminGrantResources = (patch: {
    diamondsDelta?: number;
    rubiesDelta?: number;
    setDiamonds?: number;
    setRubies?: number;
  }) => {
    if (!isAdmin) return;
    if (patch.setDiamonds !== undefined) {
      setDiamonds(Math.max(0, Math.min(1_000_000_000, Math.floor(patch.setDiamonds))));
    } else if (patch.diamondsDelta) {
      setDiamonds((prev) => Math.max(0, Math.min(1_000_000_000, prev + Math.floor(patch.diamondsDelta!))));
    }
    if (patch.setRubies !== undefined) {
      setRubies(Math.max(0, Math.min(100_000_000, Math.floor(patch.setRubies))));
    } else if (patch.rubiesDelta) {
      setRubies((prev) => Math.max(0, Math.min(100_000_000, prev + Math.floor(patch.rubiesDelta!))));
    }
  };

  const handleAdminResetProgress = async () => {
    if (!isAdmin) return;
    clearAllLocalSaves();
    const freshSnap = buildSaveSnapshot({
      playerLevel: 1,
      playerXp: 0,
      rubies: 0,
      diamonds: 0,
      gold: 0,
      snowflakes: 0,
      ice: 0,
      wave: 1,
      bestWave: 0,
      pityEpic: 0,
      pityLegendary: 0,
      speed2xUnlocked: false,
      speed4xUnlocked: false,
      freeGemNextAt: 0,
      guildLevel: 1,
      guildXp: 0,
      guildBlessings: { ...DEFAULT_GUILD_BLESSINGS },
      guildExpeditions: {},
      claimedDay: 0,
      nextClaimAt: 0,
      heroes: INITIAL_HEROES,
      pets: INITIAL_PETS,
      items: INITIAL_ITEMS,
      quests: INITIAL_QUESTS.map((q) => ({ ...q, claimed: false })),
      questProgress: { ...DEFAULT_QUEST_PROGRESS },
      profile: createDefaultProfile(),
      iceTower: { ...DEFAULT_ICE_TOWER, claimedChests: [] },
      storeBuffs: { ...DEFAULT_STORE_BUFFS },
      questsResetDate: getCurrentQuestDayKey(),
      achievementsClaimed: {},
    });
    applyingExternalSaveRef.current = true;
    applySaveSnapshot(freshSnap);
    localEditedInSessionRef.current = false;
    lastCloudDigestRef.current = '';
    waveRef.current = 1;
    playerLevelRef.current = 1;
    playerXpRef.current = 0;
    if (user && user.emailVerified) {
      await Promise.allSettled([
        deleteCloudSave(user.uid),
        deleteLeaderboardEntry(user.uid),
      ]);
      setCloudStatus('Прогресс полностью сброшен.');
    }
  };

  return (
    <div className="flex flex-col h-dvh w-screen overflow-hidden bg-[#11131a] text-slate-100">
      {!isPreloaded && <PixelPreloader onLoaded={() => setIsPreloaded(true)} />}
      <LandscapeGate />

      <Header
        playerName={settings.playerName}
        playerLevel={playerLevel}
        playerXp={playerXp}
        playerXpRequired={playerXpRequired}
        profile={profile}
        diamonds={diamonds}
        rubies={rubies}
        gold={gold}
        ice={ice}
        soundEnabled={settings.soundEnabled}
        isAdmin={isAdmin}
        onToggleSound={() => handleUpdateSettings({ soundEnabled: !settings.soundEnabled })}
        setActiveTab={setActiveTab}
        onOpenProfile={() => setShowProfile(true)}
        onOpenSettings={() => setShowSettings(true)}
      />

      {/* Full-width workspace with bottom navigation dock */}
      <div className="flex flex-col flex-1 overflow-hidden min-h-0 relative">
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">

        {/* Continuous BattleArena mount so battle loop and x2/x4 speed never pause or reset while visiting other tabs */}
        <div className={activeTab === 'battle' ? 'flex-1 flex flex-col overflow-hidden min-h-0' : 'hidden'}>
          <BattleArena
            heroes={activeSquad}
            enemies={enemies}
            wave={wave}
            arenaTheme={settings.arenaTheme}
            snowDensity={settings.snowDensity}
            screenShake={settings.screenShake}
            eqBonus={eqBonus}
            petBonus={petBonus}
            guildAtkPct={totalGuildCombatAtkPct + permAtkPct + frostResonanceAtkPct}
            guildCritPct={guildBlessingBonuses.critPct}
            isBattleVisible={activeTab === 'battle'}
            speed2xUnlocked={speed2xUnlocked}
            speed4xUnlocked={speed4xUnlocked}
            profile={profile}
            playerName={settings.playerName}
            playerLevel={playerLevel}
            squadPower={squadPower}
            bestWave={bestWave}
            onVictory={handleVictory}
            onOpenShop={() => setActiveTab('shop')}
            onOpenStore={() => setActiveTab('store')}
            onOpenEvent={() => setActiveTab('event')}
            onTreeClick={handleTreeClick}
            onOpenProfile={() => setShowProfile(true)}
          />
        </div>

        <div className={activeTab === 'battle' ? 'hidden' : 'mobile-tab-zoom flex-1 flex flex-col overflow-hidden min-h-0'}>
        <ErrorBoundary key={activeTab} onReset={() => setActiveTab('battle')}>
          <Suspense fallback={<div className="flex-1 bg-[#0b1020]" />}>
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
              guildBlessings={guildBlessings}
              guildExpeditions={guildExpeditions}
              onDonate={handleDonate}
              onUpgradeBlessing={handleUpgradeGuildBlessing}
              onClaimExpedition={handleClaimExpedition}
            />
          )}

          {activeTab === 'quests' && (
            <QuestsModal
              quests={quests}
              progress={questProgress}
              onClaimQuest={handleClaimQuest}
              achievementsClaimed={achievementsClaimed}
              onClaimAchievement={handleClaimAchievement}
              achievementStats={achievementStats}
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
            />
          )}

          {activeTab === 'store' && (
            <GemStoreModal
              diamonds={diamonds}
              rubies={rubies}
              gold={gold}
              speed2xUnlocked={speed2xUnlocked}
              speed4xUnlocked={speed4xUnlocked}
              freeGemNextAt={freeGemNextAt}
              storeBuffs={storeBuffs}
              onClaimGemPack={handleClaimGemPack}
              onBuyGoldPack={handleBuyGoldPack}
              onBuySpeedUnlock={handleBuySpeedUnlock}
              onBuySpecialOffer={handleBuySpecialOffer}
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
              profile={profile}
              onOpenProfile={() => setShowProfile(true)}
            />
          )}

          {activeTab === 'event' && (
            <EventModal
              claimedDay={calendar.claimedDay}
              nextClaimAt={calendar.nextClaimAt}
              snowflakes={snowflakes}
              ice={ice}
              squadPower={squadPower}
              icePctBonus={totalIcePct}
              featuredHeroKey={featuredHeroKey}
              towerState={iceTower}
              valkyrieUnlocked={valkyrieUnlocked}
              onClaimDailyGift={handleClaimDailyGift}
              onBuySnowflakeOffer={handleBuySnowflakeOffer}
              onBuyCrimsonValkyrie={handleBuyCrimsonValkyrie}
              onBuyEventShopOffer={handleBuyEventShopOffer}
              onOpenXmasChest={handleOpenXmasChest}
              onUpgradeBonfire={handleUpgradeBonfire}
              onUpgradeThermalBarrier={handleUpgradeThermalBarrier}
              onUpgradeTowerRelic={handleUpgradeTowerRelic}
              onSelectTowerFloor={handleSelectTowerFloor}
              onTowerFloorCleared={handleTowerFloorCleared}
            />
          )}
          </Suspense>
        </ErrorBoundary>
        </div>
        </div>
        <BottomDock
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          hasUpgradeAlert={hasUpgradeAlert}
          hasQuestAlert={hasQuestAlert}
        />
      </div>

      {/* Atmospheric shader overlay */}
      <ShaderOverlay
        enabled={settings.shaderEnabled}
        preset={settings.shaderPreset}
        intensity={settings.shaderIntensity}
        graphicsQuality={settings.graphicsQuality}
      />

      {showProfile && (
        <ErrorBoundary onReset={() => setShowProfile(false)}>
          <Suspense fallback={null}>
          <ProfileModal
            playerName={settings.playerName}
            playerLevel={playerLevel}
            bestWave={bestWave}
            squadPower={squadPower}
            diamonds={diamonds}
            rubies={rubies}
            heroes={heroes}
            profile={profile}
            onUpdatePlayerName={handleUpdatePlayerName}
            onUpdateBio={handleUpdateBio}
            onSelectHeroAvatar={handleSelectHeroAvatar}
            onApplyCustomAvatar={handleApplyCustomAvatar}
            onUnlockOrEquipFrame={handleUnlockOrEquipFrame}
            onUnlockOrEquipCard={handleUnlockOrEquipCard}
            onClose={() => setShowProfile(false)}
          />
          </Suspense>
        </ErrorBoundary>
      )}

      {showSettings && (
        <ErrorBoundary onReset={() => setShowSettings(false)}>
          <Suspense fallback={null}>
          <SettingsModal
            settings={settings}
            user={user}
            emailVerified={emailVerified}
            saveSummary={{
              wave,
              bestWave,
              unlockedHeroes: unlockedHeroesCount,
              totalHeroes: heroes.length,
              lastSavedAt,
              cloudStatus,
            }}
            onChange={handleUpdateSettings}
            onExportSaveCode={handleExportSaveCode}
            onImportSaveCode={handleImportSaveCode}
            onSignIn={handleSignIn}
            onEmailSignIn={handleEmailSignIn}
            onEmailSignUp={handleEmailSignUp}
            onResendVerification={handleResendVerification}
            onRefreshAuthUser={handleRefreshAuthUser}
            onSyncCloudNow={handleSyncCloudNow}
            onLoadCloudNow={handleLoadCloudNow}
            onSignOut={handleSignOut}
            isAdmin={isAdmin}
            diamonds={diamonds}
            rubies={rubies}
            onAdminGrantResources={handleAdminGrantResources}
            onAdminResetProgress={handleAdminResetProgress}
            onClose={() => setShowSettings(false)}
          />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
