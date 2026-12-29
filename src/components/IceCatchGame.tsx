import React, { useEffect, useRef, useState } from 'react';
import { soundManager } from '../utils/audio';
import { BG_XMAS_EVENT_BANNER } from '../assets/sprites';
import { PixelDiamond, PixelIceCrystal, PixelSnowflake } from './PixelArt';
import { Play, RotateCcw, Zap } from 'lucide-react';

interface FallingToken {
  id: number;
  kind: 'ice' | 'gold' | 'coal';
  x: number; // percent 8..92
  y: number; // percent -8..105
  speed: number; // percent per tick
  size: number;
}

interface PopText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface IceCatchGameProps {
  onClaimReward: (ice: number, snowflakes: number, diamonds: number) => void;
}

const ROUND_SECONDS = 25;

export const IceCatchGame: React.FC<IceCatchGameProps> = ({ onClaimReward }) => {
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [scoreIce, setScoreIce] = useState(0);
  const [scoreSnow, setScoreSnow] = useState(0);
  const [scoreDiamonds, setScoreDiamonds] = useState(0);
  const [combo, setCombo] = useState(0);
  const [tokens, setTokens] = useState<FallingToken[]>([]);
  const [pops, setPops] = useState<PopText[]>([]);
  const [flashCoal, setFlashCoal] = useState(false);

  const idRef = useRef(1);
  const claimedRef = useRef(false);

  const startRound = () => {
    soundManager.playBell();
    claimedRef.current = false;
    setPhase('playing');
    setTimeLeft(ROUND_SECONDS);
    setScoreIce(0);
    setScoreSnow(0);
    setScoreDiamonds(0);
    setCombo(0);
    setTokens([]);
    setPops([]);
    setFlashCoal(false);
  };

  // Timer countdown
  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setPhase('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Spawn tokens
  useEffect(() => {
    if (phase !== 'playing') return;
    const spawn = window.setInterval(() => {
      const roll = Math.random();
      const kind: FallingToken['kind'] = roll < 0.6 ? 'ice' : roll < 0.82 ? 'gold' : 'coal';
      const token: FallingToken = {
        id: idRef.current++,
        kind,
        x: 8 + Math.random() * 84,
        y: -8,
        speed: kind === 'gold' ? 2.45 + Math.random() * 0.9 : 1.9 + Math.random() * 1.15,
        size: kind === 'gold' ? 40 : kind === 'ice' ? 38 : 34,
      };
      setTokens((prev) => [...prev.slice(-14), token]);
    }, 520);
    return () => window.clearInterval(spawn);
  }, [phase]);

  // Motion tick
  useEffect(() => {
    if (phase !== 'playing') return;
    const tick = window.setInterval(() => {
      setTokens((prev) =>
        prev
          .map((t) => ({ ...t, y: t.y + t.speed }))
          .filter((t) => t.y < 108)
      );
    }, 45);
    return () => window.clearInterval(tick);
  }, [phase]);

  // Auto-grant earned rewards once round ends
  useEffect(() => {
    if (phase !== 'done' || claimedRef.current) return;
    claimedRef.current = true;
    const finalIce = Math.max(4, scoreIce);
    if (finalIce !== scoreIce) setScoreIce(finalIce);
    soundManager.playVictory();
    onClaimReward(finalIce, scoreSnow, scoreDiamonds);
  }, [phase, scoreIce, scoreSnow, scoreDiamonds, onClaimReward]);

  const addPop = (x: number, y: number, text: string, color: string) => {
    const pid = idRef.current++;
    setPops((prev) => [...prev.slice(-8), { id: pid, x, y, text, color }]);
    window.setTimeout(() => {
      setPops((prev) => prev.filter((p) => p.id !== pid));
    }, 700);
  };

  const hitToken = (t: FallingToken) => {
    setTokens((prev) => prev.filter((item) => item.id !== t.id));
    if (t.kind === 'coal') {
      soundManager.playPunch();
      setCombo(0);
      setFlashCoal(true);
      window.setTimeout(() => setFlashCoal(false), 260);
      addPop(t.x, t.y, 'СБРОС', '#fb7185');
      return;
    }

    const nextCombo = combo + 1;
    setCombo(nextCombo);
    const mult = nextCombo >= 10 ? 3 : nextCombo >= 5 ? 2 : 1;

    if (t.kind === 'gold') {
      soundManager.playBell();
      const iceGain = 4 * mult;
      setScoreIce((v) => v + iceGain);
      setScoreSnow((v) => v + 2);
      setScoreDiamonds((v) => v + 2);
      addPop(t.x, t.y, `+${iceGain} ЛЁД`, '#fde047');
    } else {
      soundManager.playFrost();
      const iceGain = 2 * mult;
      setScoreIce((v) => v + iceGain);
      setScoreSnow((v) => v + 1);
      addPop(t.x, t.y, `+${iceGain}`, '#7dd3fc');
    }
  };

  const comboMult = combo >= 10 ? 3 : combo >= 5 ? 2 : 1;

  return (
    <div className="xmas-banner-card w-full">
      <div className="relative overflow-hidden bg-[#0a1d3a] min-h-[265px] lg:min-h-[340px] flex flex-col">
        {/* Background */}
        <img
          src={BG_XMAS_EVENT_BANNER}
          alt="Ледяной двор"
          className="absolute inset-0 w-full h-full object-cover object-center pixelated opacity-55 pointer-events-none select-none"
        />
        <div
          className={`absolute inset-0 pointer-events-none transition-colors duration-150 ${
            flashCoal ? 'bg-rose-900/45' : 'bg-[#08162b]/45'
          }`}
        />

        {/* Top HUD */}
        <div className="relative z-20 flex items-center justify-between gap-2 px-3 py-2 bg-[#0d2240]/88 border-b-2 border-sky-400/50 text-xs tabular-nums">
          <div className="flex items-center gap-3">
            <span className="font-pixel text-[10px] text-amber-300">
              ВРЕМЯ: {timeLeft}с
            </span>
            <span className="flex items-center gap-1 font-pixel text-[10px] text-sky-200">
              <PixelIceCrystal size={14} /> +{scoreIce}
            </span>
            <span className="hidden sm:flex items-center gap-1 font-pixel text-[10px] text-cyan-100">
              <PixelSnowflake size={12} /> +{scoreSnow}
            </span>
            <span className="hidden sm:flex items-center gap-1 font-pixel text-[10px] text-amber-100">
              <PixelDiamond size={12} /> +{scoreDiamonds}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Zap className={`w-3.5 h-3.5 ${comboMult > 1 ? 'text-amber-300' : 'text-sky-300'}`} />
            <span className="font-pixel text-[10px] text-white">
              КОМБО {combo} ({comboMult}x)
            </span>
          </div>
        </div>

        {/* Interactive Arena */}
        <div className="relative flex-1 min-h-[220px] lg:min-h-[290px] overflow-hidden select-none">
          {phase === 'idle' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4 text-center gap-3 bg-[#08182f]/55">
              <h3 className="font-heading font-bold text-2xl lg:text-3xl text-white pixel-text-shadow">
                Мини-игра «Охота за льдом»
              </h3>
              <p className="text-xs lg:text-sm text-sky-100 max-w-md leading-relaxed">
                Нажимайте на падающие кристаллы льда и золотые снежинки, чтобы набрать комбо x2 / x3 и заработать Лёд для рождественского призыва. Уклоняйтесь от тёмных угольков!
              </p>
              <button
                type="button"
                onClick={startRound}
                className="xmas-btn-ice px-6 py-2.5 font-heading font-bold text-base lg:text-lg flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Начать (25 сек)</span>
              </button>
            </div>
          )}

          {phase === 'playing' &&
            tokens.map((t) => (
              <button
                key={t.id}
                type="button"
                onPointerDown={() => hitToken(t)}
                onClick={() => hitToken(t)}
                style={{
                  left: `${t.x}%`,
                  top: `${t.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                aria-label={t.kind === 'ice' ? 'Кристалл льда' : t.kind === 'gold' ? 'Золотая снежинка' : 'Уголёк'}
                className="absolute z-10 p-1.5 cursor-pointer transition-transform active:scale-125"
              >
                {t.kind === 'ice' && (
                  <div className="drop-shadow-[0_0_10px_rgba(56,189,248,0.95)]">
                    <PixelIceCrystal size={t.size} />
                  </div>
                )}
                {t.kind === 'gold' && (
                  <div className="p-1 rounded-full bg-amber-400/25 border-2 border-amber-300 shadow-[0_0_14px_rgba(250,204,21,0.9)]">
                    <PixelSnowflake size={t.size - 8} />
                  </div>
                )}
                {t.kind === 'coal' && (
                  <div
                    className="w-9 h-9 bg-[#1f131a] border-2 border-rose-500 rotate-45 flex items-center justify-center shadow-[0_0_10px_rgba(244,63,94,0.65)]"
                  >
                    <span className="-rotate-45 font-pixel text-[10px] text-rose-300">X</span>
                  </div>
                )}
              </button>
            ))}

          {pops.map((p) => (
            <div
              key={p.id}
              style={{ left: `${p.x}%`, top: `${p.y}%`, color: p.color }}
              className="absolute z-20 font-pixel text-[10px] lg:text-xs pointer-events-none pixel-text-shadow animate-float-up whitespace-nowrap"
            >
              {p.text}
            </div>
          ))}

          {phase === 'done' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4 text-center gap-3 bg-[#08182f]/72">
              <h3 className="font-heading font-bold text-2xl text-amber-300 pixel-text-shadow">
                Раунд завершён! Награда начислена
              </h3>
              <div className="flex flex-wrap items-center justify-center gap-3 tabular-nums">
                <div className="frost-panel bg-[#123059] px-4 py-2 flex items-center gap-2">
                  <PixelIceCrystal size={20} />
                  <span className="font-pixel text-sm text-sky-200">+{scoreIce} Льда</span>
                </div>
                <div className="frost-panel bg-[#123059] px-4 py-2 flex items-center gap-2">
                  <PixelSnowflake size={18} />
                  <span className="font-pixel text-sm text-cyan-100">+{scoreSnow} Снежинок</span>
                </div>
                <div className="frost-panel bg-[#123059] px-4 py-2 flex items-center gap-2">
                  <PixelDiamond size={18} />
                  <span className="font-pixel text-sm text-amber-100">+{scoreDiamonds} Алмазов</span>
                </div>
              </div>
              <button
                type="button"
                onClick={startRound}
                className="xmas-btn-festive px-6 py-2.5 font-heading font-bold text-base flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Сыграть ещё</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
