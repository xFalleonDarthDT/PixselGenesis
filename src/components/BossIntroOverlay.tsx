import React, { useEffect, useState } from 'react';
import { soundManager } from '../utils/audio';

interface BossIntroOverlayProps {
  wave: number;
  bossName: string;
  triggerKey: string;
  onComplete?: () => void;
}

type IntroPhase = 'error' | 'boss' | 'exit' | 'done';

const STATIC_BLOCKS = [
  { left: '4%', top: '12%', w: 28, h: 6, color: '#09090b' },
  { left: '16%', top: '76%', w: 42, h: 5, color: '#dc2626' },
  { left: '28%', top: '20%', w: 18, h: 8, color: '#06b6d4' },
  { left: '68%', top: '16%', w: 36, h: 6, color: '#09090b' },
  { left: '78%', top: '72%', w: 48, h: 5, color: '#ef4444' },
  { left: '89%', top: '28%', w: 22, h: 9, color: '#09090b' },
];

const RED_SPARKS = [
  { left: '10%', delay: '0s', ex: '-18px' },
  { left: '22%', delay: '0.15s', ex: '22px' },
  { left: '35%', delay: '0.08s', ex: '-14px' },
  { left: '48%', delay: '0.24s', ex: '16px' },
  { left: '62%', delay: '0.12s', ex: '-24px' },
  { left: '74%', delay: '0.28s', ex: '20px' },
  { left: '86%', delay: '0.05s', ex: '-12px' },
];

export const BossIntroOverlay: React.FC<BossIntroOverlayProps> = ({
  wave,
  bossName,
  triggerKey,
  onComplete,
}) => {
  const [phase, setPhase] = useState<IntroPhase>('error');
  const [flashKey, setFlashKey] = useState(0);

  useEffect(() => {
    setPhase('error');
    setFlashKey((k) => k + 1);
    soundManager.playBossAlert();

    const tBoss = window.setTimeout(() => {
      setPhase('boss');
      setFlashKey((k) => k + 1);
    }, 1150);

    const tExit = window.setTimeout(() => {
      setPhase('exit');
    }, 2680);

    const tDone = window.setTimeout(() => {
      setPhase('done');
      onComplete?.();
    }, 3060);

    return () => {
      window.clearTimeout(tBoss);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerKey]);

  if (phase === 'done') return null;

  const isError = phase === 'error';
  const isExiting = phase === 'exit';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center pointer-events-none select-none overflow-hidden"
      aria-live="assertive"
      role="alert"
    >
      {/* Fullscreen ambient tint (stark dark-white glitch -> deep blood-red vignette) */}
      <div
        className={`absolute inset-0 transition-colors duration-200 ${
          isExiting ? 'opacity-0 transition-opacity duration-300' : 'opacity-100'
        }`}
        style={{
          background: isError
            ? 'radial-gradient(circle at center, rgba(255,255,255,0.16) 0%, rgba(9,9,11,0.58) 72%, rgba(9,9,11,0.82) 100%)'
            : 'radial-gradient(circle at center, rgba(220,38,38,0.28) 0%, rgba(69,10,10,0.68) 65%, rgba(12,2,4,0.88) 100%)',
        }}
      />

      {/* Quick flash cut on enter and ERROR -> БОСС transition */}
      <div
        key={flashKey}
        className="absolute inset-0 animate-boss-flash-cut"
        style={{
          backgroundColor: isError ? '#ffffff' : '#ff1e2d',
        }}
      />

      {/* Main 128px horizontal cinematic stripe */}
      <div
        className={`relative w-full h-[86px] sm:h-[108px] lg:h-[128px] flex flex-col items-center justify-center overflow-hidden ${
          isExiting ? 'animate-boss-stripe-exit' : 'animate-boss-stripe-enter'
        }`}
        style={{
          backgroundColor: isError ? '#f8fafc' : '#7f1d1d',
          backgroundImage: isError
            ? 'repeating-linear-gradient(0deg, rgba(15,23,42,0.08) 0px, rgba(15,23,42,0.08) 2px, transparent 2px, transparent 6px)'
            : 'linear-gradient(90deg, #450a0a 0%, #b91c1c 22%, #dc2626 50%, #b91c1c 78%, #450a0a 100%)',
          borderTop: isError ? '4px solid #09090b' : '4px solid #fca5a5',
          borderBottom: isError ? '4px solid #09090b' : '4px solid #fca5a5',
          boxShadow: isError
            ? '0 0 40px rgba(255,255,255,0.85), inset 0 0 24px rgba(15,23,42,0.25)'
            : '0 0 58px rgba(239,68,68,0.95), 0 0 110px rgba(185,28,28,0.75), inset 0 0 32px rgba(0,0,0,0.55)',
        }}
      >
        {/* Top & bottom moving pixel hazard chevron strips */}
        <div
          className="absolute top-0 left-0 right-[-48px] h-2.5 lg:h-3 animate-boss-hazard-scroll"
          style={{
            backgroundImage: isError
              ? 'repeating-linear-gradient(-45deg, #09090b 0px, #09090b 12px, #e2e8f0 12px, #e2e8f0 24px)'
              : 'repeating-linear-gradient(-45deg, #0a0406 0px, #0a0406 12px, #ef4444 12px, #ef4444 24px)',
          }}
        />
        <div
          className="absolute bottom-0 left-0 right-[-48px] h-2.5 lg:h-3 animate-boss-hazard-scroll"
          style={{
            backgroundImage: isError
              ? 'repeating-linear-gradient(-45deg, #09090b 0px, #09090b 12px, #e2e8f0 12px, #e2e8f0 24px)'
              : 'repeating-linear-gradient(-45deg, #0a0406 0px, #0a0406 12px, #ef4444 12px, #ef4444 24px)',
          }}
        />

        {isError ? (
          <>
            {/* Pixel static glitch blocks */}
            {STATIC_BLOCKS.map((blk, i) => (
              <span
                key={i}
                className="absolute animate-boss-error-jitter opacity-80"
                style={{
                  left: blk.left,
                  top: blk.top,
                  width: blk.w,
                  height: blk.h,
                  backgroundColor: blk.color,
                  animationDelay: `${i * 0.04}s`,
                }}
              />
            ))}

            {/* Sharp jagged lightning streaks across the ERROR stripe */}
            <svg
              viewBox="0 0 1200 128"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-[8] animate-boss-bolt-a"
              aria-hidden="true"
            >
              <defs>
                <filter id="errBoltGlow" x="-10%" y="-40%" width="120%" height="180%">
                  <feGaussianBlur stdDeviation="2.5" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <g filter="url(#errBoltGlow)" fill="none" strokeLinecap="square" strokeLinejoin="miter">
                <polyline
                  points="0,24 115,38 148,14 235,58 292,32 396,82 470,48 548,90 660,36 742,64 818,22 925,74 1018,40 1110,66 1200,30"
                  stroke="#0284c7"
                  strokeWidth="6"
                  opacity="0.7"
                />
                <polyline
                  points="0,24 115,38 148,14 235,58 292,32 396,82 470,48 548,90 660,36 742,64 818,22 925,74 1018,40 1110,66 1200,30"
                  stroke="#09090b"
                  strokeWidth="3.2"
                  className="boss-bolt-trace"
                />
                <polyline
                  points="235,58 268,94 316,108"
                  stroke="#0891b2"
                  strokeWidth="2.8"
                />
                <polyline
                  points="818,22 864,46 888,12"
                  stroke="#09090b"
                  strokeWidth="2.5"
                />
                <polyline
                  points="0,98 94,84 176,108 258,76 348,104 446,74 512,26 608,18 692,94 786,78 880,104 978,80 1072,100 1200,82"
                  stroke="#e11d48"
                  strokeWidth="2.6"
                  opacity="0.88"
                />
              </g>
            </svg>
            <svg
              viewBox="0 0 1200 128"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-[9] animate-boss-bolt-b"
              aria-hidden="true"
            >
              <g fill="none" strokeLinecap="square" strokeLinejoin="miter">
                <polyline
                  points="14,68 130,52 162,78 278,30 356,64 438,24 532,68 622,42 710,88 796,50 886,76 968,36 1078,60 1188,26"
                  stroke="#06b6d4"
                  strokeWidth="4.5"
                  opacity="0.85"
                />
                <polyline
                  points="14,68 130,52 162,78 278,30 356,64 438,24 532,68 622,42 710,88 796,50 886,76 968,36 1078,60 1188,26"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <polyline
                  points="622,42 664,12 710,20"
                  stroke="#09090b"
                  strokeWidth="2.2"
                />
              </g>
            </svg>

            <div className="relative z-10 flex flex-col items-center justify-center leading-none">
              <span className="font-pixel text-[8px] sm:text-[9px] lg:text-[10px] tracking-[0.25em] text-zinc-900 mb-1 uppercase">
                // СИСТЕМНЫЙ СБОЙ · ВОЛНА {wave} //
              </span>
              <div className="relative animate-boss-error-jitter">
                {/* RGB split glitch layers */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 font-pixel text-[34px] sm:text-[46px] lg:text-[58px] tracking-[0.14em] text-rose-600 opacity-90 animate-boss-glitch-r"
                >
                  ERROR
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 font-pixel text-[34px] sm:text-[46px] lg:text-[58px] tracking-[0.14em] text-cyan-500 opacity-85 animate-boss-glitch-c"
                >
                  ERROR
                </span>
                <span className="relative font-pixel text-[34px] sm:text-[46px] lg:text-[58px] tracking-[0.14em] text-zinc-950">
                  ERROR
                </span>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Intense crimson diagonal slash sweep */}
            <div
              className="absolute inset-y-[-24px] left-0 w-36 bg-gradient-to-r from-transparent via-rose-100/90 to-transparent animate-boss-slash-sweep"
            />
            <div
              className="absolute inset-y-[-24px] left-0 w-20 bg-gradient-to-r from-transparent via-amber-200/80 to-transparent animate-boss-slash-sweep"
              style={{ animationDelay: '0.16s' }}
            />

            {/* Razor-sharp blazing lightning bolts slashing across the БОСС stripe */}
            <svg
              viewBox="0 0 1200 128"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-[8] animate-boss-bolt-a"
              aria-hidden="true"
            >
              <defs>
                <filter id="bossBoltGlow" x="-10%" y="-40%" width="120%" height="180%">
                  <feGaussianBlur stdDeviation="3.2" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <g filter="url(#bossBoltGlow)" fill="none" strokeLinecap="square" strokeLinejoin="miter">
                <polyline
                  points="0,30 108,44 152,18 242,64 316,28 408,74 494,38 564,84 668,26 756,66 842,18 938,70 1032,34 1126,68 1200,28"
                  stroke="#fbbf24"
                  strokeWidth="7"
                  opacity="0.72"
                />
                <polyline
                  points="0,30 108,44 152,18 242,64 316,28 408,74 494,38 564,84 668,26 756,66 842,18 938,70 1032,34 1126,68 1200,28"
                  stroke="#fffef0"
                  strokeWidth="2.8"
                  className="boss-bolt-trace"
                />
                <polyline
                  points="316,28 350,58 388,108"
                  stroke="#fef08a"
                  strokeWidth="2.6"
                />
                <polyline
                  points="756,66 798,96 846,112"
                  stroke="#fde047"
                  strokeWidth="2.5"
                />
                <polyline
                  points="0,98 118,76 196,104 294,72 380,96 472,62 560,104 654,78 738,108 824,72 918,102 1012,76 1110,106 1200,82"
                  stroke="#ffffff"
                  strokeWidth="2.4"
                  opacity="0.92"
                />
              </g>
            </svg>
            <svg
              viewBox="0 0 1200 128"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-[9] animate-boss-bolt-b"
              aria-hidden="true"
            >
              <g fill="none" strokeLinecap="square" strokeLinejoin="miter">
                <polyline
                  points="20,74 128,48 186,88 278,34 366,76 452,22 544,70 634,36 720,82 814,42 908,84 992,28 1096,72 1190,42"
                  stroke="#fb7185"
                  strokeWidth="5"
                  opacity="0.88"
                />
                <polyline
                  points="20,74 128,48 186,88 278,34 366,76 452,22 544,70 634,36 720,82 814,42 908,84 992,28 1096,72 1190,42"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                />
                <polyline
                  points="186,88 228,116 266,108"
                  stroke="#fef08a"
                  strokeWidth="2"
                />
                <polyline
                  points="992,28 1036,10 1074,18"
                  stroke="#fef08a"
                  strokeWidth="2"
                />
              </g>
            </svg>

            {/* Floating crimson embers */}
            {RED_SPARKS.map((sp, i) => (
              <span
                key={i}
                className="absolute bottom-2 w-1.5 h-1.5 lg:w-2 lg:h-2 bg-amber-200 shadow-[0_0_8px_#ef4444] animate-boss-ember-rise"
                style={{
                  left: sp.left,
                  animationDelay: sp.delay,
                  ['--boss-ex' as string]: sp.ex,
                }}
              />
            ))}

            <div className="relative z-10 flex flex-col items-center justify-center leading-none animate-boss-title-slam">
              <span className="font-pixel text-[8px] sm:text-[9px] lg:text-[10px] tracking-[0.26em] text-amber-200 mb-1 uppercase pixel-text-shadow">
                ▲ УГРОЗА · ВОЛНА {wave} ▲
              </span>
              <div className="flex items-center gap-3 sm:gap-5">
                <span className="hidden sm:inline-block w-8 lg:w-14 h-1 bg-gradient-to-r from-transparent to-amber-200" />
                <span
                  className="font-pixel text-[36px] sm:text-[48px] lg:text-[60px] tracking-[0.16em] text-white"
                  style={{
                    textShadow:
                      '0 4px 0 #1c0406, 0 0 18px rgba(255,255,255,0.8), 0 0 36px rgba(239,68,68,0.95)',
                  }}
                >
                  БОСС
                </span>
                <span className="hidden sm:inline-block w-8 lg:w-14 h-1 bg-gradient-to-l from-transparent to-amber-200" />
              </div>
              <span
                className="font-heading font-extrabold text-[11px] sm:text-sm lg:text-base tracking-[0.18em] text-rose-100 mt-1 uppercase"
                style={{ textShadow: '0 2px 0 #1c0406' }}
              >
                {bossName}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
