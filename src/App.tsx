import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider, testFirestoreConnection } from './firebase';
import { TabType, Hero, Enemy, Item, Pet, Quest, GameSettings } from './types';
import {
  INITIAL_HEROES,
  INITIAL_ENEMIES,
  INITIAL_ITEMS,
  INITIAL_PETS,
  INITIAL_QUESTS,
} from './data/heroesData';
import {
  buildWaveEnemies,
  calculateSquadPower,
  computeWaveReward,
  getBossDistance,
  getHeroUpgradeCost,
  getSummonCost,
  upgradeHeroStats,
} from './game/combat';
import { soundManager } from './utils/audio';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BattleArena } from './components/BattleArena';
import { HeroesModal } from './components/HeroesModal';
import { InventoryModal } from './components/InventoryModal';
import { PetsModal } from './components/PetsModal';
import { GuildModal } from './components/GuildModal';
import { QuestsModal } from './components/QuestsModal';
import { ShopModal } from './components/ShopModal';
import { RanksModal } from './components/RanksModal';
import { EventModal } from './components/EventModal';
import { SettingsModal } from './components/SettingsModal';
import { ShaderOverlay } from './components/ShaderOverlay';

const SETTINGS_STORAGE_KEY = 'pac_winter_settings_v1';

const DEFAULT_SETTINGS: GameSettings = {
  playerName: 'Странник',
  shaderMode: 'vanilla',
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
      shaderMode:
        parsed.shaderMode === 'off' ||
        parsed.shaderMode === 'vanilla' ||
        parsed.shaderMode === 'aurora' ||
        parsed.shaderMode === 'crt'
          ? parsed.shaderMode
          : DEFAULT_SETTINGS.shaderMode,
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
  const [playerXp, setPlayerXp] = useState(16);
  const [rubies, setRubies] = useState(12);
  const [diamonds, setDiamonds] = useState(3516);
  const [gold, setGold] = useState(42500);
  const [wave, setWave] = useState(1);
  const [bestWave, setBestWave] = useState(1);
  const [eventClaimed, setEventClaimed] = useState(false);

  const [heroes, setHeroes] = useState<Hero[]>(INITIAL_HEROES);
  const [enemies, setEnemies] = useState<Enemy[]>(INITIAL_ENEMIES);
  const [items] = useState<Item[]>(INITIAL_ITEMS);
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

  // Persist settings & sync audio manager
  useEffect(() => {
    soundManager.soundEnabled = settings.soundEnabled;
    soundManager.volume = settings.sfxVolume;
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  // Firebase Auth listener + initial connection check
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
    if (patch.shaderMode && patch.shaderMode !== settings.shaderMode) {
      setQuestProgress((prev) => ({ ...prev, shaderUsed: prev.shaderUsed + 1 }));
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      soundManager.playBell();
    } catch {
      // User closed popup or browser blocked it
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      soundManager.playClick();
    } catch {
      // Ignore sign-out errors
    }
  };

  const bossIn = getBossDistance(wave);
  const activeSquad = useMemo(() => heroes.filter((h) => h.unlocked && h.inSquad), [heroes]);
  const squadPower = useMemo(() => calculateSquadPower(heroes), [heroes]);
  const featuredHeroKey = activeSquad[0]?.spriteKey ?? 'aurora_ronin';

  const hasUpgradeAlert = heroes.some((h) => h.unlocked && gold >= getHeroUpgradeCost(h.level));
  const hasQuestAlert = quests.some(
    (q) => !q.claimed && (questProgress[q.progressKey] ?? 0) >= q.target
  );

  const handleVictory = () => {
    const reward = computeWaveReward(wave);
    setGold((prev) => prev + reward.gold);
    setDiamonds((prev) => prev + reward.diamonds);
    if (wave % 5 === 0) {
      setRubies((prev) => prev + 2);
    }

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
    const cost = getHeroUpgradeCost(target.level);
    if (gold < cost) return false;

    setGold((prev) => prev - cost);
    setHeroes((prev) => prev.map((h) => (h.id === heroId ? upgradeHeroStats(h) : h)));
    setQuestProgress((prev) => ({ ...prev, heroesUpgraded: prev.heroesUpgraded + 1 }));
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

  const handleUnlockPet = (petId: string): boolean => {
    if (diamonds < 500) return false;
    setDiamonds((prev) => prev - 500);
    setPets((prev) => prev.map((p) => (p.id === petId ? { ...p, unlocked: true } : p)));
    return true;
  };

  const handleSummon = (count: number): Hero[] | null => {
    const cost = getSummonCost(count);
    if (diamonds < cost) return null;
    setDiamonds((prev) => prev - cost);

    const pulled: Hero[] = [];
    for (let i = 0; i < count; i++) {
      const pick = heroes[Math.floor(Math.random() * heroes.length)];
      pulled.push(pick);
    }

    const pulledIds = new Set(pulled.map((h) => h.id));
    setHeroes((prev) => prev.map((h) => (pulledIds.has(h.id) ? { ...h, unlocked: true } : h)));
    setQuestProgress((prev) => ({ ...prev, summonsDone: prev.summonsDone + count }));
    return pulled;
  };

  const handleBuyGold = (): boolean => {
    if (diamonds < 100) return false;
    setDiamonds((prev) => prev - 100);
    setGold((prev) => prev + 100000);
    return true;
  };

  const handleDonate = (amount: number): boolean => {
    if (gold < amount) return false;
    setGold((prev) => prev - amount);
    return true;
  };

  const handleClaimEventReward = (dReward: number, gReward: number) => {
    if (eventClaimed) return;
    setDiamonds((prev) => prev + dReward);
    setGold((prev) => prev + gReward);
    setEventClaimed(true);
    setQuestProgress((prev) => ({ ...prev, eventClaimed: 1 }));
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
    setGold((prev) => prev + 150);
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
            onVictory={handleVictory}
            onOpenShop={() => setActiveTab('shop')}
            onOpenEvent={() => setActiveTab('event')}
            onTreeClick={handleTreeClick}
          />
        )}

        {activeTab === 'heroes' && (
          <HeroesModal
            heroes={heroes}
            gold={gold}
            onUpgradeHero={handleUpgradeHero}
            onToggleSquad={handleToggleSquad}
          />
        )}

        {activeTab === 'inventory' && <InventoryModal items={items} />}

        {activeTab === 'pets' && (
          <PetsModal pets={pets} onUnlockPet={handleUnlockPet} diamonds={diamonds} />
        )}

        {activeTab === 'guild' && <GuildModal gold={gold} onDonate={handleDonate} />}

        {activeTab === 'quests' && (
          <QuestsModal
            quests={quests}
            progress={questProgress}
            onClaimQuest={handleClaimQuest}
          />
        )}

        {activeTab === 'shop' && (
          <ShopModal
            heroes={heroes}
            diamonds={diamonds}
            onSummon={handleSummon}
            onBuyGold={handleBuyGold}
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
          <EventModal claimed={eventClaimed} onClaimReward={handleClaimEventReward} />
        )}
      </div>

      {/* Optional Ultra-Vanilla Post-Processing Shaders */}
      <ShaderOverlay mode={settings.shaderMode} />

      {/* Settings Modal (z-[200], always above battle sprites) */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onChange={handleUpdateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
