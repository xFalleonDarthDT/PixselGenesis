import React from 'react';
import { HeroSpriteKey, Rarity } from '../types';
import { BG_LILY_CRIMSON_ICE } from '../assets/sprites';

interface HeroCardBackdropProps {
  spriteKey: HeroSpriteKey;
  rarity: Rarity;
  /** Compact mode for small roster cards / pull cards; full mode for inspector showcase */
  compact?: boolean;
}

interface BackdropSpec {
  bg: string;
  accent: string;
  accent2: string;
  rays?: boolean;
  rings?: boolean;
  particles?: 'embers' | 'snow' | 'petals' | 'sparks' | 'stars' | 'leaves' | 'blood' | 'void' | 'gold' | 'none';
  horizonGlow?: string;
}

const HERO_BACKDROPS: Record<HeroSpriteKey, BackdropSpec> = {
  // Common — calm matte themed gradients matching each hero's style
  captain: {
    bg: 'linear-gradient(180deg, #3c1f1a 0%, #5c2a1f 62%, #2b1411 100%)',
    accent: '#f97316',
    accent2: '#fdba74',
    particles: 'none',
  },
  knight: {
    bg: 'linear-gradient(180deg, #1f334d 0%, #314f75 60%, #192638 100%)',
    accent: '#93c5fd',
    accent2: '#e2e8f0',
    particles: 'none',
  },
  alchemist: {
    bg: 'linear-gradient(180deg, #2d3824 0%, #485234 62%, #242119 100%)',
    accent: '#a3e635',
    accent2: '#d9f99d',
    particles: 'none',
  },
  sniper: {
    bg: 'linear-gradient(180deg, #3f331c 0%, #634d24 62%, #2b2212 100%)',
    accent: '#eab308',
    accent2: '#fef08a',
    particles: 'none',
  },
  xmas_ginger: {
    bg: 'linear-gradient(180deg, #3e271c 0%, #613a27 58%, #2a1c17 100%)',
    accent: '#f59e0b',
    accent2: '#fca5a5',
    particles: 'none',
  },
  xmas_bell: {
    bg: 'linear-gradient(180deg, #1c3a2c 0%, #2b5940 58%, #1d2e23 100%)',
    accent: '#fde047',
    accent2: '#86efac',
    particles: 'none',
  },

  // Rare — crisp dual-tone angled beam backdrops with gentle motes
  frost_mage: {
    bg: 'linear-gradient(160deg, #0d2b57 0%, #154d8a 52%, #0c2345 100%)',
    accent: '#7dd3fc',
    accent2: '#e0f2fe',
    horizonGlow: 'rgba(56, 189, 248, 0.3)',
    particles: 'snow',
  },
  festival_brawler: {
    bg: 'linear-gradient(160deg, #471d1a 0%, #7d2f1f 52%, #2b1111 100%)',
    accent: '#fb923c',
    accent2: '#fde68a',
    horizonGlow: 'rgba(249, 115, 22, 0.3)',
    particles: 'embers',
  },
  sakura_healer: {
    bg: 'linear-gradient(160deg, #3d2240 0%, #6e355e 52%, #29182e 100%)',
    accent: '#f9a8d4',
    accent2: '#fce7f3',
    horizonGlow: 'rgba(244, 114, 182, 0.28)',
    particles: 'petals',
  },
  storm_archer: {
    bg: 'linear-gradient(160deg, #13363b 0%, #1d5c5c 52%, #0e2629 100%)',
    accent: '#5eead4',
    accent2: '#bbf7d0',
    horizonGlow: 'rgba(45, 212, 191, 0.28)',
    particles: 'leaves',
  },
  xmas_nutcracker: {
    bg: 'linear-gradient(160deg, #10254a 0%, #1e4280 55%, #2b1525 100%)',
    accent: '#93c5fd',
    accent2: '#fbbf24',
    horizonGlow: 'rgba(59, 130, 246, 0.3)',
    particles: 'snow',
  },
  xmas_reindeer: {
    bg: 'linear-gradient(160deg, #0d323d 0%, #195e75 55%, #122938 100%)',
    accent: '#67e8f9',
    accent2: '#e0f2fe',
    horizonGlow: 'rgba(34, 211, 238, 0.34)',
    particles: 'snow',
  },

  // Epic — vivid atmospheric scenes with animated element particles & glowing horizon
  ember_wizard: {
    bg: 'radial-gradient(circle at 50% 78%, #b45309 0%, #5c1a12 46%, #1f0a0b 100%)',
    accent: '#fb923c',
    accent2: '#fde047',
    horizonGlow: 'rgba(251, 146, 60, 0.42)',
    particles: 'embers',
    rings: false,
  },
  ice_paladin: {
    bg: 'radial-gradient(circle at 50% 75%, #0284c7 0%, #153466 48%, #0a1830 100%)',
    accent: '#7dd3fc',
    accent2: '#bae6fd',
    horizonGlow: 'rgba(56, 189, 248, 0.42)',
    particles: 'snow',
    rays: false,
  },
  jade_ronin: {
    bg: 'radial-gradient(circle at 50% 76%, #0f766e 0%, #134e4a 48%, #091e21 100%)',
    accent: '#34d399',
    accent2: '#a7f3d0',
    horizonGlow: 'rgba(16, 185, 129, 0.38)',
    particles: 'leaves',
  },
  xmas_krampus: {
    bg: 'radial-gradient(circle at 50% 78%, #991b1b 0%, #3b1019 48%, #12060b 100%)',
    accent: '#f97316',
    accent2: '#ef4444',
    horizonGlow: 'rgba(239, 68, 68, 0.42)',
    particles: 'embers',
    rays: false,
  },
  xmas_frost_queen: {
    bg: 'radial-gradient(circle at 50% 35%, #38bdf8 0%, #1d4ed8 40%, #0f1f4a 100%)',
    accent: '#bae6fd',
    accent2: '#e0f2fe',
    horizonGlow: 'rgba(125, 211, 252, 0.45)',
    particles: 'snow',
    rings: true,
  },

  // Legendary — bright radiant scenes with rotating light rays & aura ring
  aurora_ronin: {
    bg: 'linear-gradient(170deg, #064e3b 0%, #0284c7 46%, #1e1b4b 100%)',
    accent: '#2dd4bf',
    accent2: '#38bdf8',
    horizonGlow: 'rgba(45, 212, 191, 0.45)',
    rays: true,
    rings: true,
    particles: 'snow',
  },
  thunder_valkyrie: {
    bg: 'radial-gradient(circle at 50% 32%, #ca8a04 0%, #4c1d95 48%, #130b2e 100%)',
    accent: '#facc15',
    accent2: '#fde68a',
    horizonGlow: 'rgba(250, 204, 21, 0.45)',
    rays: true,
    rings: true,
    particles: 'sparks',
  },
  xmas_santa: {
    bg: 'radial-gradient(circle at 50% 65%, #b91c1c 0%, #7f1d1d 42%, #29120e 100%)',
    accent: '#fbbf24',
    accent2: '#fef08a',
    horizonGlow: 'rgba(251, 191, 36, 0.48)',
    rays: true,
    rings: true,
    particles: 'gold',
  },

  // Mythic — multi-layer animated signature stages!
  ember_empress: {
    bg: 'radial-gradient(circle at 50% 62%, #f97316 0%, #9a1b1b 42%, #26060b 100%)',
    accent: '#fbbf24',
    accent2: '#fb923c',
    horizonGlow: 'rgba(251, 146, 60, 0.6)',
    rays: true,
    rings: true,
    particles: 'embers',
  },
  archon_blades: {
    bg: 'radial-gradient(circle at 50% 38%, #0ea5e9 0%, #3730a3 46%, #0d1233 100%)',
    accent: '#fde047',
    accent2: '#7dd3fc',
    horizonGlow: 'rgba(250, 204, 21, 0.5)',
    rays: true,
    rings: true,
    particles: 'stars',
  },
  celestial_seraph: {
    bg: 'radial-gradient(circle at 50% 28%, #fef08a 0%, #38bdf8 38%, #1e2959 100%)',
    accent: '#fef08a',
    accent2: '#f0f9ff',
    horizonGlow: 'rgba(254, 240, 138, 0.56)',
    rays: true,
    rings: true,
    particles: 'stars',
  },
  blood_reaper: {
    bg: 'radial-gradient(circle at 50% 32%, #e11d48 0%, #580b1f 44%, #140308 100%)',
    accent: '#fb7185',
    accent2: '#dc2626',
    horizonGlow: 'rgba(225, 29, 72, 0.55)',
    rays: true,
    rings: true,
    particles: 'blood',
  },
  kunoichi: {
    bg: 'radial-gradient(circle at 50% 42%, #9333ea 0%, #3b0764 46%, #0f051c 100%)',
    accent: '#d8b4fe',
    accent2: '#e879f9',
    horizonGlow: 'rgba(192, 132, 252, 0.5)',
    rays: true,
    rings: true,
    particles: 'void',
  },
  xmas_snow_vixen: {
    bg: 'radial-gradient(circle at 50% 30%, #f43f5e 0%, #881337 40%, #101f42 100%)',
    accent: '#fde047',
    accent2: '#7dd3fc',
    horizonGlow: 'rgba(244, 63, 94, 0.55)',
    rays: true,
    rings: true,
    particles: 'petals',
  },
  xmas_crimson_valkyrie: {
    bg: 'radial-gradient(circle at 50% 32%, #be123c 0%, #4c0519 44%, #080b18 100%)',
    accent: '#38bdf8',
    accent2: '#f43f5e',
    horizonGlow: 'rgba(56, 189, 248, 0.58)',
    rays: true,
    rings: true,
    particles: 'snow',
  },
};

const PARTICLE_SEEDS = [
  { left: '12%', bottom: '8%', delay: '0s', dur: '2.9s', size: 4 },
  { left: '28%', bottom: '18%', delay: '0.6s', dur: '3.4s', size: 3 },
  { left: '48%', bottom: '6%', delay: '1.1s', dur: '2.6s', size: 5 },
  { left: '66%', bottom: '16%', delay: '0.3s', dur: '3.2s', size: 3 },
  { left: '84%', bottom: '10%', delay: '1.4s', dur: '2.8s', size: 4 },
  { left: '38%', bottom: '28%', delay: '1.8s', dur: '3.6s', size: 3 },
];

export const HeroCardBackdrop: React.FC<HeroCardBackdropProps> = ({
  spriteKey,
  rarity,
  compact = false,
}) => {
  const spec = HERO_BACKDROPS[spriteKey] ?? {
    bg: 'linear-gradient(180deg, #17345e 0%, #0f2442 100%)',
    accent: '#7dd3fc',
    accent2: '#ffffff',
    particles: 'none',
  };

  const isHighTier = rarity === 'legendary' || rarity === 'mythic' || rarity === 'divine';
  const particleCount = compact ? 3 : isHighTier ? 6 : 4;
  const particleList = PARTICLE_SEEDS.slice(0, particleCount);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{ background: spec.bg }}
    >
      {/* Full-bleed scenic cathedral backdrop for Lily of Crimson Ice */}
      {spriteKey === 'xmas_crimson_valkyrie' && (
        <>
          <img
            src={BG_LILY_CRIMSON_ICE}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="sync"
            className="absolute inset-0 w-full h-full object-cover object-center scale-105"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(8,14,32,0.08) 0%, rgba(16,6,22,0.42) 100%)',
            }}
          />
        </>
      )}

      {/* Subtle diagonal gleam for Rare+ */}
      {rarity !== 'common' && spriteKey !== 'xmas_crimson_valkyrie' && (
        <div
          className="absolute inset-0 opacity-25"
          style={{
            background: `linear-gradient(125deg, transparent 22%, ${spec.accent} 48%, transparent 72%)`,
          }}
        />
      )}

      {/* Animated rotating rays for Legendary & Mythic */}
      {spec.rays && (
        <div
          className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hero-bg-rays ${
            compact ? 'w-[180%] h-[180%] opacity-30' : 'w-[210%] h-[210%] opacity-40'
          }`}
          style={{
            background: `repeating-conic-gradient(from 0deg, ${spec.accent}55 0deg 14deg, transparent 14deg 36deg)`,
          }}
        />
      )}

      {/* Pulsing aura halo ring for high-tier / Frost Queen */}
      {spec.rings && (
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full hero-bg-ring"
          style={{
            width: compact ? '72%' : '82%',
            height: compact ? '72%' : '68%',
            border: `2px solid ${spec.accent}`,
            boxShadow: `0 0 14px ${spec.accent}88, inset 0 0 12px ${spec.accent2}44`,
          }}
        />
      )}

      {/* Special crimson-gold eclipse disc for blood_reaper & xmas_snow_vixen */}
      {(spriteKey === 'blood_reaper' || spriteKey === 'xmas_snow_vixen') && !compact && (
        <div
          className="absolute left-1/2 top-[22%] -translate-x-1/2 w-16 h-16 rounded-full opacity-55"
          style={{
            background:
              spriteKey === 'blood_reaper'
                ? 'radial-gradient(circle, #0d0206 58%, #fb7185 74%, transparent 100%)'
                : 'radial-gradient(circle, #fef08a 0%, #f43f5e 48%, transparent 78%)',
          }}
        />
      )}

      {/* Bottom elemental horizon glow */}
      {spec.horizonGlow && (
        <div
          className="absolute inset-x-0 bottom-0 h-1/2"
          style={{
            background: `linear-gradient(0deg, ${spec.horizonGlow} 0%, transparent 100%)`,
          }}
        />
      )}

      {/* Floating animated element motes (embers, snow, stars, petals, etc.) */}
      {spec.particles && spec.particles !== 'none' && (
        <>
          {particleList.map((pt, i) => {
            const isSnow = spec.particles === 'snow';
            const color = i % 2 === 0 ? spec.accent : spec.accent2;
            return (
              <span
                key={i}
                className={isSnow ? 'hero-bg-snow' : 'hero-bg-mote'}
                style={{
                  position: 'absolute',
                  left: pt.left,
                  bottom: isSnow ? undefined : pt.bottom,
                  top: isSnow ? '-6px' : undefined,
                  width: pt.size,
                  height: pt.size,
                  backgroundColor: color,
                  borderRadius: spec.particles === 'petals' || isSnow ? '9999px' : '0px',
                  boxShadow: `0 0 6px ${color}`,
                  animationDelay: pt.delay,
                  animationDuration: pt.dur,
                }}
              />
            );
          })}
        </>
      )}

      {/* Subtle corner vignette so the hero sprite pops cleanly */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 48%, rgba(6, 12, 24, 0.55) 100%)',
        }}
      />
    </div>
  );
};
