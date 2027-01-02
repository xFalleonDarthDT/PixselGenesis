import React, { useEffect, useState } from 'react';
import {
  BG_LILY_CRIMSON_ICE,
  LILY_ANIM_FRAMES,
  VFX_SPRITE_MAP,
} from '../assets/sprites';

interface LilyAnimatedShowcaseProps {
  onOpenDossier?: () => void;
  className?: string;
}

type LilyFrameId = keyof typeof LILY_ANIM_FRAMES;

interface LilyFrameSpec {
  id: LilyFrameId;
  durationMs: number;
  stageClass: string;
  shadowClass: string;
  snap?: boolean;
}

const LILY_SEQUENCE: readonly LilyFrameSpec[] = [
  {
    id: 'idle',
    durationMs: 860,
    stageClass: 'translate-x-0 translate-y-0 scale-100',
    shadowClass: 'scale-x-100 opacity-75',
  },
  {
    id: 'cast',
    durationMs: 720,
    stageClass: 'translate-x-1 -translate-y-1.5 scale-[1.02]',
    shadowClass: 'scale-x-95 opacity-68',
  },
  {
    id: 'rise',
    durationMs: 760,
    stageClass: 'translate-x-0 -translate-y-4 sm:-translate-y-6 scale-[1.05]',
    shadowClass: 'scale-x-[0.68] opacity-38',
  },
  {
    id: 'windup',
    durationMs: 460,
    stageClass: '-translate-x-2 sm:-translate-x-3 translate-y-1.5 scale-[1.03]',
    shadowClass: 'scale-x-[1.12] opacity-85',
    snap: true,
  },
  {
    id: 'slash',
    durationMs: 460,
    stageClass: 'translate-x-5 sm:translate-x-7 translate-y-0.5 scale-[1.08]',
    shadowClass: 'scale-x-[1.16] translate-x-3 opacity-82',
    snap: true,
  },
  {
    id: 'follow',
    durationMs: 860,
    stageClass: '-translate-x-1 translate-y-0 scale-[1.02]',
    shadowClass: 'scale-x-100 opacity-72',
  },
];

const FRAME_ENTRIES: readonly { id: LilyFrameId; src: string }[] = [
  { id: 'idle', src: LILY_ANIM_FRAMES.idle },
  { id: 'cast', src: LILY_ANIM_FRAMES.cast },
  { id: 'rise', src: LILY_ANIM_FRAMES.rise },
  { id: 'windup', src: LILY_ANIM_FRAMES.windup },
  { id: 'slash', src: LILY_ANIM_FRAMES.slash },
  { id: 'follow', src: LILY_ANIM_FRAMES.follow },
];

/**
 * Full-bleed frame-by-frame animated showcase card for Lily («Лилия Багрового Льда»).
 * Cycles through 6 matched 256x256 pixel-art poses (idle -> cast -> levitate rise ->
 * overhead scythe windup -> forward lunge cleave -> regal follow-through) so her
 * body, arms, head, legs, cape, hair, and giant scythe genuinely animate together.
 * Zero overlaid text, badges, or labels inside the card.
 */
export const LilyAnimatedShowcase: React.FC<LilyAnimatedShowcaseProps> = ({
  onOpenDossier,
  className = '',
}) => {
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let timer: number | undefined;
    let cancelled = false;

    const scheduleNext = (currentIdx: number) => {
      const delay = LILY_SEQUENCE[currentIdx].durationMs;
      timer = window.setTimeout(() => {
        if (cancelled) return;
        if (document.hidden) {
          scheduleNext(currentIdx);
          return;
        }
        const nextIdx = (currentIdx + 1) % LILY_SEQUENCE.length;
        setFrameIndex(nextIdx);
        scheduleNext(nextIdx);
      }, delay);
    };

    scheduleNext(0);

    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  const activeFrame = LILY_SEQUENCE[frameIndex];
  const isCasting = activeFrame.id === 'cast' || activeFrame.id === 'rise';
  const isSlashing = activeFrame.id === 'slash';
  const isWindup = activeFrame.id === 'windup';
  const isRising = activeFrame.id === 'rise';

  return (
    <button
      type="button"
      onClick={onOpenDossier}
      data-anim-frame={activeFrame.id}
      aria-label="Открыть подробности героини Лилия Багрового Льда"
      className={`group relative w-full h-[320px] sm:h-[380px] lg:h-[460px] overflow-hidden border-2 border-rose-500/85 bg-[#080d1e] cursor-pointer block focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${className}`}
    >
      {/* Full-bleed Cathedral Backdrop with subtle breathing zoom */}
      <img
        src={BG_LILY_CRIMSON_ICE}
        alt=""
        aria-hidden="true"
        decoding="sync"
        loading="eager"
        referrerPolicy="no-referrer"
        className="lily-bg-drift absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
      />

      {/* Crisp dark edge vignette so pixel-art silhouette pops cleanly */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 72% at 50% 54%, rgba(8,14,32,0.04) 0%, rgba(7,10,24,0.44) 72%, rgba(5,7,18,0.82) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Slow Diagonal Frost-Crimson Energy Curtain behind Lily */}
      <div
        className="lily-curtain-sweep absolute -inset-y-10 left-[-30%] w-[52%] pointer-events-none"
        style={{
          background:
            'linear-gradient(110deg, transparent 0%, rgba(56,189,248,0.12) 40%, rgba(255,255,255,0.16) 52%, rgba(244,63,94,0.14) 64%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* Subtle impact flash synced with cast & slash poses */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${
          isSlashing
            ? 'opacity-30'
            : isCasting
              ? 'opacity-20'
              : 'opacity-0'
        }`}
        style={{
          background: isSlashing
            ? 'radial-gradient(circle at 62% 56%, rgba(244,63,94,0.58) 0%, rgba(251,113,133,0.14) 42%, transparent 72%)'
            : 'radial-gradient(circle at 50% 42%, rgba(56,189,248,0.52) 0%, rgba(125,211,252,0.12) 40%, transparent 70%)',
        }}
      />

      {/* Orbiting Pixel-Art Ability Emblems (256x256 crisp solid art) */}
      <img
        src={VFX_SPRITE_MAP.lily_frost_silence_256}
        alt=""
        aria-hidden="true"
        decoding="sync"
        loading="eager"
        referrerPolicy="no-referrer"
        className={`lily-orbit-left absolute left-[4%] sm:left-[10%] lg:left-[13%] top-[12%] w-16 h-16 sm:w-24 sm:h-24 lg:w-28 lg:h-28 object-contain pixelated pointer-events-none select-none transition-transform duration-200 ${
          isCasting ? 'scale-110 opacity-100' : 'opacity-85'
        }`}
      />
      <img
        src={VFX_SPRITE_MAP.lily_crimson_shatter_256}
        alt=""
        aria-hidden="true"
        decoding="sync"
        loading="eager"
        referrerPolicy="no-referrer"
        className={`lily-orbit-right absolute right-[4%] sm:right-[10%] lg:right-[13%] top-[12%] w-16 h-16 sm:w-24 sm:h-24 lg:w-28 lg:h-28 object-contain pixelated pointer-events-none select-none transition-transform duration-200 ${
          isSlashing || isWindup ? 'scale-110 opacity-100' : 'opacity-85'
        }`}
      />

      {/* Grounded Perspective Rune Circle + Frost Rift 256x256 Crystal Arena */}
      <div className="absolute left-1/2 bottom-[2%] -translate-x-1/2 w-[230px] sm:w-[300px] lg:w-[360px] aspect-[4/3] pointer-events-none flex items-end justify-center">
        <div
          className="absolute bottom-[10%] w-[92%] h-[42%] flex items-center justify-center"
          style={{ transform: 'perspective(360px) rotateX(68deg)' }}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 200 200"
            className="lily-rune-rotate w-full h-full opacity-75"
          >
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="4"
              strokeDasharray="18 10 6 10"
            />
            <circle
              cx="100"
              cy="100"
              r="72"
              fill="none"
              stroke="#fb7185"
              strokeWidth="3"
              strokeDasharray="24 12"
            />
            <polygon
              points="100,16 172,142 28,142"
              fill="none"
              stroke="#bae6fd"
              strokeWidth="2.5"
              opacity="0.7"
            />
            <polygon
              points="100,184 28,58 172,58"
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2"
              opacity="0.65"
            />
          </svg>
        </div>

        <img
          src={VFX_SPRITE_MAP.lily_frost_rift_256}
          alt=""
          aria-hidden="true"
          decoding="sync"
          loading="eager"
          referrerPolicy="no-referrer"
          className={`lily-rift-breathe relative z-10 w-full h-full object-contain pixelated select-none transition-transform duration-200 ${
            isRising ? 'scale-105' : 'scale-100'
          }`}
        />

        {/* Soft grounded contact shadow positioned ON the crystal surface behind Lily */}
        <div
          className={`absolute bottom-[22%] left-1/2 -translate-x-1/2 w-[46%] h-3.5 rounded-full bg-black/55 blur-[2px] pointer-events-none z-20 transition-all duration-200 ${activeFrame.shadowClass}`}
          aria-hidden="true"
        />
      </div>

      {/* Main Frame-by-Frame Animated Hero Stage */}
      <div className="relative z-10 w-full h-full flex items-end justify-center pb-[5%] sm:pb-[6%]">
        <div className="relative w-[240px] h-[270px] sm:w-[295px] sm:h-[330px] lg:w-[360px] lg:h-[400px] flex items-end justify-center">
          {/* 6 Stacked Preloaded Full-Body Pixel Frames (genuine body/arms/head/cape/scythe motion) */}
          <div
            className={`absolute inset-0 flex items-end justify-center pointer-events-none z-20 will-change-transform ${
              activeFrame.snap
                ? 'transition-transform duration-150 ease-out'
                : 'transition-transform duration-300 ease-in-out'
            } ${activeFrame.stageClass}`}
            style={{ transformOrigin: '50% 94%' }}
          >
            {FRAME_ENTRIES.map((frame) => {
              const isActive = frame.id === activeFrame.id;
              return (
                <img
                  key={frame.id}
                  src={frame.src}
                  alt={isActive ? 'Лилия Багрового Льда' : ''}
                  aria-hidden={isActive ? undefined : true}
                  decoding="sync"
                  loading="eager"
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-contain object-bottom pixelated pointer-events-none select-none drop-shadow-[0_6px_0_rgba(5,9,20,0.85)] ${
                    activeFrame.snap
                      ? ''
                      : 'transition-opacity duration-75'
                  } ${isActive ? 'opacity-100' : 'opacity-0'}`}
                />
              );
            })}
          </div>

          {/* Crisp Diagonal Crimson-Ice Cleave Arc synced strictly to slash pose */}
          {isSlashing && (
            <svg
              key={`slash-${frameIndex}`}
              viewBox="0 0 240 240"
              aria-hidden="true"
              className="lily-slash-pop absolute right-[-14%] bottom-[8%] w-44 h-44 sm:w-56 sm:h-56 lg:w-64 lg:h-64 pointer-events-none z-30"
            >
              <path
                d="M 28 36 Q 178 46 214 198 Q 146 96 28 36 Z"
                fill="rgba(244,63,94,0.72)"
              />
              <path
                d="M 40 48 Q 168 62 200 186 Q 138 102 40 48 Z"
                fill="rgba(186,230,253,0.88)"
              />
            </svg>
          )}

          {/* Crisp Frost Rune Surge Ring over Lily's raised hand during cast & rise poses */}
          {isCasting && (
            <div
              key={`cast-${activeFrame.id}`}
              aria-hidden="true"
              className="lily-cast-flash absolute right-[12%] top-[14%] w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 pointer-events-none z-30 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(186,230,253,0.72) 0%, rgba(56,189,248,0.28) 38%, rgba(56,189,248,0) 72%)',
                border: '2px solid rgba(125,211,252,0.55)',
              }}
            />
          )}

          {/* Sharp Rising Crimson & Ice Diamond Crystals */}
          <span
            className="lily-diamond-rise absolute bottom-[14%] left-[10%] w-2.5 h-2.5 rotate-45 bg-cyan-300 border border-slate-950 pointer-events-none z-30"
            style={{ animationDelay: '0s' }}
            aria-hidden="true"
          />
          <span
            className="lily-diamond-rise absolute bottom-[18%] right-[12%] w-2.5 h-2.5 rotate-45 bg-rose-500 border border-slate-950 pointer-events-none z-30"
            style={{ animationDelay: '0.95s' }}
            aria-hidden="true"
          />
          <span
            className="lily-diamond-rise absolute bottom-[10%] left-[34%] w-2 h-2 rotate-45 bg-sky-200 border border-slate-950 pointer-events-none z-30"
            style={{ animationDelay: '1.8s' }}
            aria-hidden="true"
          />
          <span
            className="lily-diamond-rise absolute bottom-[22%] right-[30%] w-2 h-2 rotate-45 bg-amber-300 border border-slate-950 pointer-events-none z-30"
            style={{ animationDelay: '2.35s' }}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Drifting Full-Card Frost Motes */}
      <span
        className="lily-snow-drift absolute top-[-6%] left-[18%] w-1.5 h-1.5 bg-cyan-100 pointer-events-none opacity-80"
        style={{ animationDelay: '0s' }}
        aria-hidden="true"
      />
      <span
        className="lily-snow-drift absolute top-[-6%] left-[44%] w-1.5 h-1.5 bg-rose-200 pointer-events-none opacity-80"
        style={{ animationDelay: '1.3s' }}
        aria-hidden="true"
      />
      <span
        className="lily-snow-drift absolute top-[-6%] left-[72%] w-2 h-2 bg-sky-100 pointer-events-none opacity-85"
        style={{ animationDelay: '2.2s' }}
        aria-hidden="true"
      />
      <span
        className="lily-snow-drift absolute top-[-6%] left-[88%] w-1.5 h-1.5 bg-cyan-200 pointer-events-none opacity-75"
        style={{ animationDelay: '0.6s' }}
        aria-hidden="true"
      />
    </button>
  );
};
