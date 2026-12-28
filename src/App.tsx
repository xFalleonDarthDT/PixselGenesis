import React, { useState } from 'react';
import { TabType, Hero, Enemy, Item, Pet } from './types';
import { INITIAL_HEROES, INITIAL_ENEMIES, INITIAL_ITEMS, INITIAL_PETS } from './data/heroesData';
import {
  buildWaveEnemies,
  computeWaveReward,
  getBossDistance,
  getHeroUpgradeCost,
  getSummonCost,
  upgradeHeroStats,
} from './game/combat';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BattleArena } from './components/BattleArena';
import { HeroesModal } from './components/HeroesModal';
import { InventoryModal } from './components/InventoryModal';
import { PetsModal } from './components/PetsModal';
import { GuildModal } from './components/GuildModal';
import { ShopModal } from './components/ShopModal';
import { RanksModal } from './components/RanksModal';
import { EventModal } from './components/EventModal';
import { Github, CheckCircle2, ExternalLink } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('battle');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [playerLevel, setPlayerLevel] = useState(1);
  const [playerXp, setPlayerXp] = useState(16);
  const [rubies, setRubies] = useState(12);
  const [diamonds, setDiamonds] = useState(3516);
  const [gold, setGold] = useState(42500);
  const [wave, setWave] = useState(3);
  const [bestWave, setBestWave] = useState(2);
  const [eventClaimed, setEventClaimed] = useState(false);

  const [heroes, setHeroes] = useState<Hero[]>(INITIAL_HEROES);
  const [enemies, setEnemies] = useState<Enemy[]>(INITIAL_ENEMIES);
  const [items] = useState<Item[]>(INITIAL_ITEMS);
  const [pets, setPets] = useState<Pet[]>(INITIAL_PETS);

  const [showGithubModal, setShowGithubModal] = useState(false);

  const bossIn = getBossDistance(wave);
  const hasUpgradeAlert = heroes.some((h) => h.unlocked && gold >= getHeroUpgradeCost(h.level));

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

    const nextWave = wave + 1;
    setWave(nextWave);
    setBestWave((prev) => Math.max(prev, wave));
    setEnemies(buildWaveEnemies(nextWave));
  };

  const handleUpgradeHero = (heroId: string): boolean => {
    const target = heroes.find((h) => h.id === heroId);
    if (!target || !target.unlocked) return false;
    const cost = getHeroUpgradeCost(target.level);
    if (gold < cost) return false;

    setGold((prev) => prev - cost);
    setHeroes((prev) => prev.map((h) => (h.id === heroId ? upgradeHeroStats(h) : h)));
    return true;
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

    // Unlock any pulled locked hero
    const pulledIds = new Set(pulled.map((h) => h.id));
    setHeroes((prev) =>
      prev.map((h) => (pulledIds.has(h.id) ? { ...h, unlocked: true } : h))
    );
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

  const handleClaimReward = (dReward: number, gReward: number) => {
    if (eventClaimed) return;
    setDiamonds((prev) => prev + dReward);
    setGold((prev) => prev + gReward);
    setEventClaimed(true);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#12091c] text-white">
      <Header
        playerLevel={playerLevel}
        playerXp={playerXp}
        diamonds={diamonds}
        rubies={rubies}
        gold={gold}
        wave={wave}
        bestWave={bestWave}
        bossIn={bossIn}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        setActiveTab={setActiveTab}
        onOpenGithub={() => setShowGithubModal(true)}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          hasUpgradeAlert={hasUpgradeAlert}
        />

        {activeTab === 'battle' && (
          <BattleArena
            heroes={heroes.filter((h) => h.unlocked)}
            enemies={enemies}
            wave={wave}
            onVictory={handleVictory}
            onOpenShop={() => setActiveTab('shop')}
            onOpenEvent={() => setActiveTab('event')}
          />
        )}

        {activeTab === 'heroes' && (
          <HeroesModal heroes={heroes} onUpgradeHero={handleUpgradeHero} gold={gold} />
        )}

        {activeTab === 'inventory' && <InventoryModal items={items} />}

        {activeTab === 'pets' && (
          <PetsModal pets={pets} onUnlockPet={handleUnlockPet} diamonds={diamonds} />
        )}

        {activeTab === 'guild' && <GuildModal gold={gold} onDonate={handleDonate} />}

        {activeTab === 'shop' && (
          <ShopModal
            heroes={heroes}
            diamonds={diamonds}
            onSummon={handleSummon}
            onBuyGold={handleBuyGold}
          />
        )}

        {activeTab === 'ranks' && <RanksModal playerLevel={playerLevel} bestWave={bestWave} />}

        {activeTab === 'event' && (
          <EventModal claimed={eventClaimed} onClaimReward={handleClaimReward} />
        )}
      </div>

      {showGithubModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="pixel-panel bg-[#1f1234] p-6 max-w-md w-full flex flex-col gap-4 text-center">
            <div className="w-12 h-12 bg-[#2d1c48] border-2 border-[#d4a644] flex items-center justify-center mx-auto text-purple-200">
              <Github className="w-7 h-7" />
            </div>

            <div>
              <h3 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
                Публикация на GitHub Pages
              </h3>
              <p className="text-xs text-purple-100 mt-2 leading-relaxed">
                Пути сборки исправлены (<span className="font-mono text-amber-300">base: &apos;./&apos;</span>)
                и добавлен workflow автосборки для GitHub Pages, чтобы сайт не открывался белым экраном.
              </p>
            </div>

            <div className="bg-[#140a21] p-3 border-2 border-[#3b2560] flex items-center gap-2.5 text-left">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="text-xs text-purple-100">
                В настройках репозитория GitHub выберите Settings → Pages → Source: GitHub Actions.
              </span>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                onClick={() => setShowGithubModal(false)}
                className="pixel-btn flex-1 bg-[#33224e] text-purple-100 font-heading font-bold py-2 cursor-pointer"
              >
                Закрыть
              </button>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                onClick={() => setShowGithubModal(false)}
                className="pixel-btn flex-1 flex items-center justify-center gap-2 bg-gradient-to-b from-[#7c3aed] to-[#4c1d95] text-white font-heading font-bold py-2"
              >
                <span>Открыть GitHub</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
