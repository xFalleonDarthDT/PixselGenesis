import React, { useEffect, useState } from 'react';
import { Hero, Enemy, FloatingText } from '../types';
import { soundManager } from '../utils/audio';
import { Play, Pause, Zap, Sparkles, Flame, Shield, Award } from 'lucide-react';

interface BattleArenaProps {
  heroes: Hero[];
  enemies: Enemy[];
  wave: number;
  maxWave: number;
  bossIn: number;
  onVictory: (goldReward: number, xpReward: number) => void;
  onOpenShop: () => void;
  onOpenEvent: () => void;
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  heroes,
  enemies,
  wave,
  maxWave,
  bossIn,
  onVictory,
  onOpenShop,
  onOpenEvent
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [isAuto, setIsAuto] = useState(true);
  
  // Combat local state
  const [heroHps, setHeroHps] = useState<Record<string, number>>({});
  const [heroEnergies, setHeroEnergies] = useState<Record<string, number>>({});
  const [enemyHps, setEnemyHps] = useState<Record<string, number>>({});
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [activeSlash, setActiveSlash] = useState(false);

  // Initialize HPs
  useEffect(() => {
    const initialHps: Record<string, number> = {};
    const initialEnergies: Record<string, number> = {};
    heroes.forEach(h => {
      initialHps[h.id] = h.hp;
      initialEnergies[h.id] = h.energy;
    });
    setHeroHps(initialHps);
    setHeroEnergies(initialEnergies);

    const initialEnemyHps: Record<string, number> = {};
    enemies.forEach(e => {
      initialEnemyHps[e.id] = e.hp;
    });
    setEnemyHps(initialEnemyHps);
  }, [heroes, enemies, wave]);

  // Main combat game loop
  useEffect(() => {
    if (isPaused) return;

    const intervalTime = 1000 / speed;
    const timer = setInterval(() => {
      // Check if all enemies defeated
      const allEnemiesDead = enemies.every(e => (enemyHps[e.id] ?? e.hp) <= 0);
      if (allEnemiesDead) {
        soundManager.playVictory();
        onVictory(500 * wave, 25 * wave);
        return;
      }

      // Hero attack tick
      heroes.forEach(hero => {
        if ((heroHps[hero.id] ?? hero.hp) <= 0) return;

        // Find live enemy
        const liveEnemy = enemies.find(e => (enemyHps[e.id] ?? e.hp) > 0);
        if (!liveEnemy) return;

        const dmg = Math.floor(hero.atk * (0.8 + Math.random() * 0.4));
        const isCrit = Math.random() < 0.25;
        const finalDmg = isCrit ? Math.floor(dmg * 1.5) : dmg;

        // Update enemy HP
        setEnemyHps(prev => {
          const current = prev[liveEnemy.id] ?? liveEnemy.hp;
          const next = Math.max(0, current - finalDmg);
          return { ...prev, [liveEnemy.id]: next };
        });

        // Gain energy
        setHeroEnergies(prev => {
          const current = prev[hero.id] ?? 0;
          const next = Math.min(100, current + 25);
          return { ...prev, [hero.id]: next };
        });

        // Add floating text
        const newText: FloatingText = {
          id: Math.random().toString(),
          text: isCrit ? `-${finalDmg} CRIT!` : `-${finalDmg}`,
          x: 65 + Math.random() * 15,
          y: 45 + Math.random() * 20,
          color: isCrit ? '#facc15' : '#ef4444',
          isCrit
        };
        setFloatingTexts(prev => [...prev.slice(-10), newText]);

        if (Math.random() < 0.4) {
          setActiveSlash(true);
          soundManager.playSlash();
          setTimeout(() => setActiveSlash(false), 200);
        }
      });

      // Enemy counter attack
      const liveHero = heroes.find(h => (heroHps[h.id] ?? h.hp) > 0);
      const liveEnemy = enemies.find(e => (enemyHps[e.id] ?? e.hp) > 0);
      if (liveHero && liveEnemy) {
        const enemyDmg = Math.floor(liveEnemy.atk * (0.7 + Math.random() * 0.5));
        setHeroHps(prev => {
          const current = prev[liveHero.id] ?? liveHero.hp;
          const next = Math.max(0, current - enemyDmg);
          return { ...prev, [liveHero.id]: next };
        });

        const newText: FloatingText = {
          id: Math.random().toString(),
          text: `-${enemyDmg}`,
          x: 25 + Math.random() * 15,
          y: 50 + Math.random() * 20,
          color: '#f43f5e'
        };
        setFloatingTexts(prev => [...prev.slice(-10), newText]);
      }

    }, intervalTime);

    return () => clearInterval(timer);
  }, [isPaused, speed, heroes, enemies, heroHps, enemyHps, wave]);

  // Trigger Ultimate Skill manually
  const triggerUltimate = (hero: Hero) => {
    soundManager.playSlash();
    setHeroEnergies(prev => ({ ...prev, [hero.id]: 0 }));
    
    // Deal massive damage to all enemies
    setEnemyHps(prev => {
      const next = { ...prev };
      enemies.forEach(e => {
        const current = next[e.id] ?? e.hp;
        next[e.id] = Math.max(0, current - hero.atk * 3);
      });
      return next;
    });

    const newText: FloatingText = {
      id: Math.random().toString(),
      text: `${hero.name} УЛЬТА!`,
      x: 50,
      y: 35,
      color: '#38bdf8',
      isCrit: true
    };
    setFloatingTexts(prev => [...prev, newText]);
  };

  return (
    <div className="relative flex-1 flex flex-col bg-[#140b21] overflow-hidden select-none">
      {/* Dojo background with retro temple atmospheric gradient & pillars */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#211438] via-[#140b21] to-[#0a0512] z-0">
        {/* Pixel temple rooftop silhouettes & lanterns */}
        <div className="absolute top-0 inset-x-0 h-72 opacity-30 bg-[radial-gradient(#8b5cf6_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#140b21] via-transparent to-black/60 pointer-events-none" />
      </div>

      {/* Top Action Toolbar (Pause, Speed, Auto, Players) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between px-6 py-3 bg-[#1e1333]/90 border-b-2 border-purple-500/30 backdrop-blur">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => { soundManager.playClick(); setIsPaused(!isPaused); }}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg border-2 font-heading font-bold text-xs shadow transition-all ${
              isPaused 
                ? 'bg-amber-600 border-amber-400 text-white animate-pulse' 
                : 'bg-[#2a1b47] border-purple-500/50 hover:bg-[#382460] text-purple-200'
            }`}
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            <span>{isPaused ? 'ПРОДОЛЖИТЬ' : 'ПАУЗА'}</span>
          </button>

          <div className="flex items-center bg-[#251840] rounded-lg border-2 border-purple-500/40 p-0.5">
            {([1, 2, 4] as const).map(s => (
              <button
                key={s}
                onClick={() => { soundManager.playClick(); setSpeed(s); }}
                className={`px-3 py-1 text-xs font-pixel rounded transition-all ${
                  speed === s ? 'bg-amber-500 text-slate-950 font-bold shadow' : 'text-purple-300 hover:text-white'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <button
            onClick={() => { soundManager.playClick(); setIsAuto(!isAuto); }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border-2 font-heading text-xs font-bold transition-all ${
              isAuto 
                ? 'bg-emerald-600 border-emerald-400 text-white shadow' 
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-yellow-300 animate-bounce" />
            <span>Автоматический</span>
          </button>
        </div>

        {/* Online Players indicator */}
        <div className="flex items-center gap-2 bg-[#251840] px-3 py-1 rounded-lg border border-purple-500/40 text-xs text-purple-200">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-bold text-white">ИГРОКИ</span>
          <span className="font-mono text-cyan-300 font-bold">14</span>
          <span className="text-[10px] text-purple-400 hidden sm:inline">(+0% Усиление для друзей)</span>
        </div>
      </div>

      {/* Main Battle Scene (Heroes left vs Enemies right) */}
      <div className="relative flex-1 flex items-center justify-between px-8 lg:px-20 py-8 z-10">
        
        {/* Heroes Squad (Left side) */}
        <div className="flex flex-col gap-6 w-1/2">
          <div className="text-xs font-heading text-purple-400 uppercase tracking-widest font-bold flex items-center gap-2">
            <span>🛡️ Отряд героев</span>
            <span className="w-12 h-[1px] bg-purple-500/40" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {heroes.map(hero => {
              const currentHp = heroHps[hero.id] ?? hero.hp;
              const currentEnergy = heroEnergies[hero.id] ?? hero.energy;
              const isDead = currentHp <= 0;
              const canUlt = currentEnergy >= 100;

              return (
                <div 
                  key={hero.id}
                  className={`relative p-3 rounded-xl border-2 transition-all duration-300 ${
                    isDead 
                      ? 'bg-slate-900/60 border-slate-800 opacity-50 grayscale' 
                      : 'bg-[#22173b]/90 border-purple-500/60 shadow-lg hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-3xl bg-[#171026] p-2 rounded-lg border border-purple-500/40 shadow">
                      {hero.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-heading font-bold text-sm text-white truncate">{hero.name}</span>
                        <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-500/30">
                          {'★'.repeat(hero.stars)}
                        </span>
                      </div>
                      
                      {/* HP Bar */}
                      <div className="mt-2">
                        <div className="flex justify-between text-[10px] text-purple-300 mb-0.5 font-mono">
                          <span>ОЗ</span>
                          <span>{currentHp} / {hero.maxHp}</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-purple-500/30">
                          <div 
                            className="bg-gradient-to-r from-emerald-500 to-green-400 h-full transition-all duration-300"
                            style={{ width: `${Math.max(0, (currentHp / hero.maxHp) * 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* Energy Bar */}
                      <div className="mt-1.5">
                        <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-cyan-500/30">
                          <div 
                            className="bg-gradient-to-r from-cyan-500 to-blue-400 h-full transition-all duration-300"
                            style={{ width: `${currentEnergy}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Ultimate button */}
                  {canUlt && !isDead && (
                    <button
                      onClick={() => triggerUltimate(hero)}
                      className="absolute -top-3 -right-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-pixel text-[10px] px-2 py-1 rounded-full border-2 border-white shadow-lg animate-bounce"
                    >
                      ⚡ УЛЬТА!
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Center slash animation & floating numbers overlay */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
          {activeSlash && (
            <div className="w-64 h-1 bg-gradient-to-r from-transparent via-amber-300 to-transparent animate-slash scale-150" />
          )}

          {floatingTexts.map(ft => (
            <div
              key={ft.id}
              className="absolute font-pixel text-sm md:text-lg font-bold animate-float-up drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
              style={{
                left: `${ft.x}%`,
                top: `${ft.y}%`,
                color: ft.color
              }}
            >
              {ft.text}
            </div>
          ))}
        </div>

        {/* Enemies Squad (Right side) */}
        <div className="flex flex-col gap-6 w-1/2 items-end">
          <div className="text-xs font-heading text-rose-400 uppercase tracking-widest font-bold flex items-center gap-2">
            <span className="w-12 h-[1px] bg-rose-500/40" />
            <span>Враги на волне</span>
          </div>

          <div className="flex flex-col gap-4 w-full max-w-md">
            {enemies.map(enemy => {
              const currentHp = enemyHps[enemy.id] ?? enemy.hp;
              const isDead = currentHp <= 0;

              return (
                <div 
                  key={enemy.id}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                    isDead 
                      ? 'bg-slate-900/40 border-slate-800 opacity-40 grayscale' 
                      : enemy.isBoss 
                        ? 'bg-gradient-to-r from-rose-950/90 to-[#22173b] border-rose-500/80 shadow-xl animate-pulse' 
                        : 'bg-[#22173b]/90 border-rose-500/40 shadow-lg'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="text-4xl bg-[#171026] p-2.5 rounded-xl border border-rose-500/40 shadow">
                        {enemy.avatar}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-heading font-bold text-base text-white">{enemy.name}</span>
                          {enemy.isBoss && (
                            <span className="bg-rose-600 text-white font-pixel text-[9px] px-1.5 py-0.5 rounded uppercase">
                              БОСС
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-mono text-rose-300">Уровень {enemy.level}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-mono text-rose-400 font-bold">
                        {currentHp} / {enemy.maxHp}
                      </span>
                    </div>
                  </div>

                  {/* Enemy HP Bar */}
                  <div className="mt-3">
                    <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-rose-500/30">
                      <div 
                        className="bg-gradient-to-r from-rose-600 to-red-500 h-full transition-all duration-300"
                        style={{ width: `${Math.max(0, (currentHp / enemy.maxHp) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Bottom Floating Event & Summon Banner (Like screenshot right side widgets) */}
      <div className="absolute bottom-6 right-6 z-20 flex flex-col gap-3">
        {/* Event Banner */}
        <button
          onClick={onOpenEvent}
          className="bg-gradient-to-br from-rose-600 via-pink-600 to-purple-700 hover:scale-105 p-3 rounded-2xl border-4 border-yellow-300 shadow-2xl flex items-center gap-3 text-left transition-transform group"
        >
          <div className="text-3xl bg-white/10 p-2 rounded-xl border border-white/20">
            🎁
          </div>
          <div>
            <div className="text-[10px] text-yellow-200 font-bold uppercase tracking-wider">Осталось 4 дней</div>
            <div className="font-heading font-bold text-white text-base group-hover:text-yellow-300">Пиксельмас</div>
            <div className="text-[10px] text-pink-200 font-semibold underline">Ограничено!</div>
          </div>
        </button>

        {/* Summon Button */}
        <button
          onClick={onOpenShop}
          className="bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-700 hover:from-purple-500 hover:to-violet-600 hover:scale-105 p-4 rounded-2xl border-4 border-amber-400 shadow-2xl flex items-center justify-center gap-3 text-white transition-transform group"
        >
          <Sparkles className="w-6 h-6 text-yellow-300 animate-spin" />
          <div className="text-left">
            <span className="font-pixel text-xs text-yellow-300 block">ПРИЗВАТЬ</span>
            <span className="text-[11px] text-purple-200 font-semibold">Новые герои 5★</span>
          </div>
        </button>
      </div>
    </div>
  );
};
