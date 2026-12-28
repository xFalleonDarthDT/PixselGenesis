import React, { useState } from 'react';
import { TabType, Hero, Enemy, Item, Pet } from './types';
import { INITIAL_HEROES, INITIAL_ENEMIES, INITIAL_ITEMS, INITIAL_PETS } from './data/heroesData';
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
import { soundManager } from './utils/audio';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('battle');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Player Economy & Progress State
  const [playerLevel, setPlayerLevel] = useState(1);
  const [playerXp, setPlayerXp] = useState(16);
  const [diamonds, setDiamonds] = useState(3516);
  const [gold, setGold] = useState(42500);
  const [wave, setWave] = useState(3);
  const maxWave = 50;
  const bossIn = 2;

  // Game data state
  const [heroes, setHeroes] = useState<Hero[]>(INITIAL_HEROES);
  const [enemies, setEnemies] = useState<Enemy[]>(INITIAL_ENEMIES);
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS);
  const [pets, setPets] = useState<Pet[]>(INITIAL_PETS);

  // GitHub Modal state
  const [showGithubModal, setShowGithubModal] = useState(false);

  // Victory handler
  const handleVictory = (goldReward: number, xpReward: number) => {
    setGold(prev => prev + goldReward);
    const nextXp = playerXp + xpReward;
    if (nextXp >= 100) {
      setPlayerLevel(prev => prev + 1);
      setPlayerXp(nextXp - 100);
    } else {
      setPlayerXp(nextXp);
    }
    setWave(prev => Math.min(maxWave, prev + 1));
  };

  // Hero Upgrade handler
  const handleUpgradeHero = (heroId: string) => {
    setHeroes(prev => prev.map(h => {
      if (h.id === heroId) {
        return {
          ...h,
          level: h.level + 1,
          maxHp: h.maxHp + 50,
          hp: h.maxHp + 50,
          atk: h.atk + 15
        };
      }
      return h;
    }));
  };

  // Unlock Pet handler
  const handleUnlockPet = (petId: string) => {
    if (diamonds >= 500) {
      setDiamonds(prev => prev - 500);
      setPets(prev => prev.map(p => p.id === petId ? { ...p, unlocked: true } : p));
    }
  };

  // Summon handler
  const handleSummon = (count: number) => {
    const cost = count === 1 ? 300 : 2700;
    if (diamonds >= cost) {
      setDiamonds(prev => prev - cost);
      // Unlock a random locked hero if available
      setHeroes(prev => {
        const locked = prev.filter(h => !h.unlocked);
        if (locked.length > 0) {
          const target = locked[0];
          return prev.map(h => h.id === target.id ? { ...h, unlocked: true } : h);
        }
        return prev;
      });
    }
  };

  // Buy Gold handler
  const handleBuyGold = () => {
    if (diamonds >= 100) {
      setDiamonds(prev => prev - 100);
      setGold(prev => prev + 100000);
    }
  };

  // Guild donate handler
  const handleDonate = (amount: number) => {
    if (gold >= amount) {
      setGold(prev => prev - amount);
    }
  };

  // Claim Event reward handler
  const handleClaimReward = (dReward: number, gReward: number) => {
    setDiamonds(prev => prev + dReward);
    setGold(prev => prev + gReward);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#120c1f] text-white">
      {/* Top HUD Header */}
      <Header 
        playerLevel={playerLevel}
        playerXp={playerXp}
        diamonds={diamonds}
        gold={gold}
        wave={wave}
        maxWave={maxWave}
        bossIn={bossIn}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        setActiveTab={setActiveTab}
        onOpenGithub={() => setShowGithubModal(true)}
      />

      {/* Main Body (Sidebar + Content View) */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} playerLevel={playerLevel} />

        {/* Tab Views */}
        {activeTab === 'battle' && (
          <BattleArena 
            heroes={heroes.filter(h => h.unlocked)}
            enemies={enemies}
            wave={wave}
            maxWave={maxWave}
            bossIn={bossIn}
            onVictory={handleVictory}
            onOpenShop={() => setActiveTab('shop')}
            onOpenEvent={() => setActiveTab('event')}
          />
        )}

        {activeTab === 'heroes' && (
          <HeroesModal heroes={heroes} onUpgradeHero={handleUpgradeHero} gold={gold} />
        )}

        {activeTab === 'inventory' && (
          <InventoryModal items={items} />
        )}

        {activeTab === 'pets' && (
          <PetsModal pets={pets} onUnlockPet={handleUnlockPet} diamonds={diamonds} />
        )}

        {activeTab === 'guild' && (
          <GuildModal gold={gold} onDonate={handleDonate} />
        )}

        {activeTab === 'shop' && (
          <ShopModal diamonds={diamonds} gold={gold} onSummon={handleSummon} onBuyGold={handleBuyGold} />
        )}

        {activeTab === 'ranks' && (
          <RanksModal />
        )}

        {activeTab === 'event' && (
          <EventModal onClaimReward={handleClaimReward} />
        )}
      </div>

      {/* GitHub Sync Modal */}
      {showGithubModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1e1333] border-4 border-purple-500 rounded-3xl p-6 max-w-md w-full flex flex-col gap-5 shadow-2xl animate-fade-in text-center">
            <div className="w-12 h-12 bg-purple-900/60 border-2 border-purple-500 rounded-2xl flex items-center justify-center mx-auto text-purple-300">
              <Github className="w-7 h-7" />
            </div>
            
            <div>
              <h3 className="font-heading font-bold text-2xl text-white">Экспорт в GitHub</h3>
              <p className="text-xs text-purple-200 mt-2 leading-relaxed">
                Синхронизируйте и сохраните весь код игры «Pixel Anime Chronicles» в ваш репозиторий GitHub в один клик!
              </p>
            </div>

            <div className="bg-[#140b21] p-4 rounded-xl border border-purple-500/30 flex items-center gap-3 text-left">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="text-xs text-purple-200">Все исходные файлы, ассеты и конфигурации готовы к коммиту.</span>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowGithubModal(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-purple-300 font-heading font-bold py-2.5 rounded-xl border border-slate-700 transition-colors"
              >
                Закрыть
              </button>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                onClick={() => setShowGithubModal(false)}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-heading font-bold py-2.5 rounded-xl border border-purple-400 shadow transition-transform hover:scale-105"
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
