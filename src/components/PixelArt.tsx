import React from 'react';
import { HERO_SPRITE_MAP, ENEMY_SPRITE_MAP, PET_IMAGE_MAP } from '../assets/sprites';
import { HeroSpriteKey, EnemySpriteKey, ItemSpriteKey, PetSpriteKey } from '../types';

const PixelGrid: React.FC<{
  rows: string[];
  palette: Record<string, string>;
  size?: number;
  className?: string;
  title?: string;
}> = ({ rows, palette, size = 24, className = '', title }) => {
  const h = rows.length;
  const w = rows[0]?.length ?? 1;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 ${className}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      {rows.map((row, y) =>
        row.split('').map((ch, x) => {
          const fill = palette[ch];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />;
        })
      )}
    </svg>
  );
};

/* ---------------- HIGH-DETAIL HERO & ENEMY SPRITES ---------------- */

export const HeroSprite: React.FC<{
  spriteKey: HeroSpriteKey;
  name: string;
  size?: number;
  className?: string;
}> = ({ spriteKey, name, size = 120, className = '' }) => {
  const src = HERO_SPRITE_MAP[spriteKey];
  return (
    <img
      src={src}
      alt={name}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      className={`pixelated object-contain select-none pointer-events-none drop-shadow-[0_4px_0_rgba(7,13,24,0.85)] ${className}`}
      style={{ width: size, height: size }}
    />
  );
};

export const EnemySprite: React.FC<{
  spriteKey: EnemySpriteKey;
  name: string;
  size?: number;
  className?: string;
}> = ({ spriteKey, name, size = 128, className = '' }) => {
  const src = ENEMY_SPRITE_MAP[spriteKey];
  const filter =
    spriteKey === 'boss' || spriteKey === 'blizzard_lord'
      ? 'drop-shadow(0 0 12px rgba(103,232,249,0.5))'
      : undefined;

  return (
    <img
      src={src}
      alt={name}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      className={`pixelated object-contain select-none pointer-events-none drop-shadow-[0_4px_0_rgba(7,13,24,0.85)] ${className}`}
      style={{ width: size, height: size, filter }}
    />
  );
};

/* ---------------- PIXEL TREASURE CHESTS ---------------- */

export const PixelChest: React.FC<{
  variant: 'hero' | 'mythic' | 'pet' | 'accessory';
  open?: boolean;
  size?: number;
  className?: string;
}> = ({ variant, open = false, size = 96, className = '' }) => {
  const theme =
    variant === 'mythic'
      ? { woodDark: '#450a0a', wood: '#7f1d1d', woodHi: '#b91c1c', trim: '#eab308', trimHi: '#fef08a', glow: '#f87171', gem: '#ef4444' }
      : variant === 'pet'
      ? { woodDark: '#022c22', wood: '#065f46', woodHi: '#059669', trim: '#d97706', trimHi: '#fde047', glow: '#6ee7b7', gem: '#10b981' }
      : variant === 'accessory'
      ? { woodDark: '#2e1065', wood: '#5b21b6', woodHi: '#7c3aed', trim: '#94a3b8', trimHi: '#f1f5f9', glow: '#c4b5fd', gem: '#a855f7' }
      : { woodDark: '#0c2340', wood: '#1e40af', woodHi: '#0284c7', trim: '#d97706', trimHi: '#fde047', glow: '#7dd3fc', gem: '#38bdf8' };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 24"
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 drop-shadow-[0_5px_0_rgba(5,10,20,0.88)] ${className}`}
      aria-hidden="true"
    >
      {/* Glow rays when open */}
      {open && (
        <>
          <rect x="7" y="1" width="14" height="9" fill={theme.glow} opacity="0.5" />
          <rect x="10" y="0" width="8" height="8" fill="#fef9c3" opacity="0.88" />
        </>
      )}

      {/* Domed Lid */}
      <g transform={open ? 'translate(0, -5)' : undefined}>
        <rect x="5" y="4" width="18" height="2" fill="#09111e" />
        <rect x="3" y="6" width="22" height="6" fill="#09111e" />
        {/* Wood slats */}
        <rect x="6" y="5" width="16" height="2" fill={theme.woodHi} />
        <rect x="4" y="7" width="20" height="3" fill={theme.wood} />
        <rect x="4" y="10" width="20" height="2" fill={theme.woodDark} />
        {/* Side gold bands */}
        <rect x="5" y="5" width="2" height="7" fill={theme.trim} />
        <rect x="5" y="5" width="1" height="5" fill={theme.trimHi} />
        <rect x="21" y="5" width="2" height="7" fill={theme.trim} />
        <rect x="21" y="5" width="1" height="5" fill={theme.trimHi} />
        {/* Rim trim */}
        <rect x="3" y="11" width="22" height="1" fill={theme.trim} />
      </g>

      {/* Open interior glow */}
      {open && (
        <>
          <rect x="4" y="9" width="20" height="4" fill="#09111e" />
          <rect x="5" y="10" width="18" height="3" fill="#fef08a" />
        </>
      )}

      {/* Chest Body */}
      <rect x="3" y="12" width="22" height="11" fill="#09111e" />
      <rect x="4" y="13" width="20" height="3" fill={theme.woodHi} />
      <rect x="4" y="16" width="20" height="3" fill={theme.wood} />
      <rect x="4" y="19" width="20" height="3" fill={theme.woodDark} />
      {/* Vertical corner bands */}
      <rect x="5" y="12" width="2" height="10" fill={theme.trim} />
      <rect x="5" y="13" width="1" height="8" fill={theme.trimHi} />
      <rect x="21" y="12" width="2" height="10" fill={theme.trim} />
      <rect x="21" y="13" width="1" height="8" fill={theme.trimHi} />
      {/* Bottom trim & rivets */}
      <rect x="4" y="21" width="20" height="1" fill={theme.trim} />
      <rect x="8" y="15" width="1" height="1" fill={theme.trimHi} />
      <rect x="19" y="15" width="1" height="1" fill={theme.trimHi} />
      {/* Center Lock Plate */}
      <rect x="11" y="10" width="6" height="7" fill="#09111e" />
      <rect x="12" y="11" width="4" height="5" fill={theme.trim} />
      <rect x="12" y="11" width="3" height="1" fill={theme.trimHi} />
      <rect x="13" y="12" width="2" height="3" fill={theme.gem} />
    </svg>
  );
};

/* ---------------- ANIMATED WEAPON / PROJECTILE PIXEL SPRITES ---------------- */

export const PixelArrowVfx: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={Math.round(size * 0.4)} viewBox="0 0 24 10" shapeRendering="crispEdges" className="pixelated">
    <rect x="0" y="3" width="4" height="1" fill="#bbf7d0" />
    <rect x="0" y="6" width="4" height="1" fill="#bbf7d0" />
    <rect x="2" y="4" width="16" height="2" fill="#e2e8f0" />
    <rect x="16" y="2" width="4" height="6" fill="#22d3ee" />
    <rect x="20" y="3" width="4" height="4" fill="#ecfeff" />
  </svg>
);

export const PixelFireballVfx: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 18 18" shapeRendering="crispEdges" className="pixelated">
    <rect x="1" y="7" width="4" height="4" fill="#dc2626" />
    <rect x="4" y="5" width="6" height="8" fill="#ea580c" />
    <rect x="6" y="4" width="8" height="10" fill="#f97316" />
    <rect x="9" y="5" width="6" height="8" fill="#facc15" />
    <rect x="11" y="7" width="4" height="4" fill="#fef9c3" />
  </svg>
);

export const PixelFistVfx: React.FC<{ size?: number }> = ({ size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 18 16" shapeRendering="crispEdges" className="pixelated">
    <rect x="2" y="3" width="13" height="10" fill="#09111e" />
    <rect x="3" y="4" width="11" height="8" fill="#f59e0b" />
    <rect x="4" y="4" width="9" height="3" fill="#fef08a" />
    <rect x="8" y="4" width="1" height="5" fill="#78350f" />
    <rect x="11" y="4" width="1" height="5" fill="#78350f" />
    <rect x="1" y="6" width="3" height="4" fill="#ea580c" />
  </svg>
);

export const PixelScytheArcVfx: React.FC<{ size?: number }> = ({ size = 84 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" className="pixelated">
    <path d="M4 2h10v2h4v3h2v4h2v5h-3v-3h-2v-3h-3v-3h-4v-2H4z" fill="#ef4444" />
    <path d="M6 3h7v2h3v3h2v3h1v3h-2v-2h-2v-3h-3v-2H6z" fill="#fecaca" />
  </svg>
);

export const PixelLightningVfx: React.FC<{ size?: number }> = ({ size = 76 }) => (
  <svg width={size} height={Math.round(size * 1.4)} viewBox="0 0 16 24" shapeRendering="crispEdges" className="pixelated">
    <path d="M7 0h6l-4 8h5L5 24l2-10H2z" fill="#facc15" />
    <path d="M8 1h3L8 9h4L6 20l2-8H4z" fill="#fef9c3" />
  </svg>
);

export const PixelBombVfx: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" shapeRendering="crispEdges" className="pixelated">
    <rect x="7" y="1" width="2" height="2" fill="#fde047" />
    <rect x="9" y="0" width="2" height="2" fill="#f97316" />
    <rect x="6" y="2" width="2" height="2" fill="#94a3b8" />
    <rect x="3" y="4" width="8" height="8" fill="#09111e" />
    <rect x="4" y="5" width="6" height="6" fill="#334155" />
    <rect x="5" y="6" width="2" height="2" fill="#94a3b8" />
  </svg>
);

/* ---------------- GORGEOUS LARGE RANK CRESTS ---------------- */

export const PixelRankBadge: React.FC<{ rank: number; size?: number }> = ({ rank, size = 56 }) => {
  if (rank === 1) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 24"
        shapeRendering="crispEdges"
        className="pixelated shrink-0 drop-shadow-[0_3px_0_rgba(5,10,20,0.9)]"
        aria-label="1 место"
      >
        <path d="M1 8h4v2h2v2h-5v-2h-1z M2 12h5v2h-4v-2z M23 8h4v2h-1v2h-5v-2h2z M21 12h5v2h-4v-2z" fill="#fef08a" />
        <path d="M7 5h2v2h2v-3h2v-2h2v2h2v3h2v-2h2v11h-2v2h-2v2h-6v-2h-2v-2h-2z" fill="#09111e" />
        <path d="M8 6h2v3h2v-4h4v4h2v-3h2v9h-2v2h-2v2h-4v-2h-2v-2h-2z" fill="#eab308" />
        <path d="M10 8h8v7h-2v2h-4v-2h-2z" fill="#facc15" />
        <rect x="13" y="9" width="2" height="6" fill="#fef9c3" />
        <rect x="11" y="10" width="6" height="2" fill="#fef9c3" />
        <rect x="13" y="4" width="2" height="2" fill="#ef4444" />
      </svg>
    );
  }
  if (rank === 2) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 24"
        shapeRendering="crispEdges"
        className="pixelated shrink-0 drop-shadow-[0_3px_0_rgba(5,10,20,0.9)]"
        aria-label="2 место"
      >
        <path d="M3 9h4v2h-3z M21 9h4v2h-3z" fill="#bae6fd" />
        <path d="M7 4h14v12h-2v3h-3v2h-4v-2h-3v-3h-2z" fill="#09111e" />
        <path d="M8 5h12v10h-2v3h-2v2h-4v-2h-2v-3h-2z" fill="#94a3b8" />
        <path d="M9 6h10v8h-2v3h-6v-3h-2z" fill="#e2e8f0" />
        <path d="M11 8h6v2h-4v1h4v4h-6v-2h4v-1h-4z" fill="#0f172a" />
        <rect x="13" y="5" width="2" height="2" fill="#38bdf8" />
      </svg>
    );
  }
  if (rank === 3) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 24"
        shapeRendering="crispEdges"
        className="pixelated shrink-0 drop-shadow-[0_3px_0_rgba(5,10,20,0.9)]"
        aria-label="3 место"
      >
        <path d="M7 4h14v12h-2v3h-3v2h-4v-2h-3v-3h-2z" fill="#09111e" />
        <path d="M8 5h12v10h-2v3h-2v2h-4v-2h-2v-3h-2z" fill="#b45309" />
        <path d="M9 6h10v8h-2v3h-6v-3h-2z" fill="#f59e0b" />
        <path d="M11 8h6v7h-6v-2h4v-1h-3v-1h3v-1h-4z" fill="#451a03" />
        <rect x="13" y="5" width="2" height="2" fill="#fed7aa" />
      </svg>
    );
  }
  return (
    <div
      className="flex items-center justify-center bg-[#1b2d44] border-2 border-[#6495c2] font-pixel text-xs text-sky-100 shadow-inner tabular-nums"
      style={{ width: size - 8, height: size - 14 }}
    >
      #{rank}
    </div>
  );
};

/* ---------------- NEW YEAR DECORATIONS ---------------- */

export const PixelChristmasTree: React.FC<{ size?: number; className?: string }> = ({
  size = 96,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 26"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-label="Новогодняя ёлка"
  >
    <rect x="11" y="0" width="2" height="4" fill="#fde047" />
    <rect x="10" y="1" width="4" height="2" fill="#fef08a" />
    <path d="M10 4h4v2h2v2h-8v-2h2z" fill="#15803d" />
    <path d="M7 8h10v2h2v2h-14v-2h2z" fill="#166534" />
    <path d="M5 12h14v2h2v3h-18v-3h2z" fill="#15803d" />
    <path d="M3 17h18v3h-18z" fill="#14532d" />
    <path d="M9 6h2v1h-2z M14 7h2v1h-2z M6 11h3v1h-3z M15 11h3v1h-3z M4 16h3v1h-3z M17 16h3v1h-3z" fill="#f1f5f9" />
    <rect x="10" y="6" width="1" height="1" fill="#ef4444" />
    <rect x="13" y="7" width="1" height="1" fill="#38bdf8" />
    <rect x="8" y="10" width="1" height="1" fill="#fde047" />
    <rect x="12" y="10" width="1" height="1" fill="#f43f5e" />
    <rect x="15" y="10" width="1" height="1" fill="#fde047" />
    <rect x="7" y="14" width="1" height="1" fill="#38bdf8" />
    <rect x="11" y="15" width="2" height="1" fill="#ef4444" />
    <rect x="16" y="14" width="1" height="1" fill="#fde047" />
    <rect x="5" y="18" width="2" height="1" fill="#fde047" />
    <rect x="10" y="18" width="2" height="1" fill="#38bdf8" />
    <rect x="17" y="18" width="2" height="1" fill="#f43f5e" />
    <rect x="10" y="20" width="4" height="4" fill="#78350f" />
    <rect x="4" y="21" width="5" height="4" fill="#dc2626" />
    <rect x="6" y="21" width="1" height="4" fill="#fde047" />
    <rect x="4" y="22" width="5" height="1" fill="#fde047" />
    <rect x="15" y="21" width="5" height="4" fill="#0284c7" />
    <rect x="17" y="21" width="1" height="4" fill="#f8fafc" />
    <rect x="15" y="22" width="5" height="1" fill="#f8fafc" />
  </svg>
);

export const PixelSnowman: React.FC<{ size?: number; className?: string }> = ({
  size = 56,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 18 20"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-label="Снеговик"
  >
    <rect x="6" y="1" width="6" height="4" fill="#0f172a" />
    <rect x="4" y="4" width="10" height="1" fill="#0f172a" />
    <rect x="6" y="3" width="6" height="1" fill="#e11d48" />
    <rect x="5" y="5" width="8" height="5" fill="#f8fafc" />
    <rect x="7" y="7" width="1" height="1" fill="#0f172a" />
    <rect x="10" y="7" width="1" height="1" fill="#0f172a" />
    <rect x="9" y="8" width="3" height="1" fill="#f97316" />
    <rect x="5" y="10" width="8" height="2" fill="#e11d48" />
    <rect x="11" y="12" width="2" height="3" fill="#e11d48" />
    <rect x="4" y="12" width="10" height="6" fill="#e2e8f0" />
    <rect x="8" y="13" width="2" height="1" fill="#0f172a" />
    <rect x="8" y="15" width="2" height="1" fill="#0f172a" />
    <rect x="3" y="18" width="12" height="2" fill="#cbd5e1" />
  </svg>
);

export const PixelOrnament: React.FC<{ color?: 'red' | 'gold' | 'blue'; size?: number }> = ({
  color = 'red',
  size = 24,
}) => {
  const pal =
    color === 'gold'
      ? { K: '#09111e', H: '#fef9c3', M: '#facc15', D: '#b45309', T: '#cbd5e1' }
      : color === 'blue'
      ? { K: '#09111e', H: '#e0f2fe', M: '#38bdf8', D: '#0369a1', T: '#fde047' }
      : { K: '#09111e', H: '#fecdd3', M: '#e11d48', D: '#9f1239', T: '#fde047' };
  return (
    <PixelGrid
      size={size}
      rows={[
        '...TT...',
        '..KKKK..',
        '.KMHHMK.',
        'KMHMMMDK',
        'KMMMMDDK',
        'KMMMDDDK',
        '.KDDDDK.',
        '..KKKK..',
      ]}
      palette={pal}
    />
  );
};

export const PixelSnowflake: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <PixelGrid
    size={size}
    rows={[
      '...C...',
      '.C.C.C.',
      '..CCC..',
      'CCCWCCC',
      '..CCC..',
      '.C.C.C.',
      '...C...',
    ]}
    palette={{ C: '#7dd3fc', W: '#f0f9ff' }}
  />
);

export const PixelGear: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <PixelGrid
    size={size}
    rows={[
      '......KKKK......',
      '....KKWWWWKK....',
      '..KKWSSSSSSWKK..',
      '.KWWSSYYYYSSWWK.',
      '.KWSYYWWWWYYSWK.',
      'KWSYWWKKKKWWYSWK',
      'KWSYWK....KWYSWK',
      'KWSYWK....KWYSWK',
      'KWSYWWKKKKWWYSWK',
      '.KWSYYDDDDYYSWK.',
      '.KWWSSDDDDSSWWK.',
      '..KKSDDDDDDSKK..',
      '....KKDDDDKK....',
      '......KKKK......',
    ]}
    palette={{ K: '#09111e', W: '#f8fafc', S: '#94a3b8', D: '#475569', Y: '#facc15' }}
  />
);

export const PixelScroll: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <PixelGrid
    size={size}
    rows={[
      '..KKKKKKKKKKK.....',
      '.KYYYYYYYYYYYK....',
      'KYWYYYYYYYYYYYK...',
      'KKKKKKKKKKKKKKK...',
      '..KWWWWWWWWWWWK...',
      '..KWWKKKKKKWWWK...',
      '..KWWWWWWWWWWWK...',
      '..KWWKKKKKKKWWK...',
      '..KWWWWWWWWWWWK...',
      '..KWWKKKKWWRRRK...',
      '..KWWWWWWWRRWRK...',
      '..KPPPPPPRRRRRK...',
      '..KKKKKKKKKKKKK...',
      '...KYYYYYYYYYYYK..',
      '...KYYOOOOOOOYYK..',
      '....KKKKKKKKKKK...',
    ]}
    palette={{
      K: '#09111e',
      Y: '#facc15',
      O: '#b45309',
      W: '#fef9c3',
      P: '#fde68a',
      R: '#e11d48',
    }}
  />
);

/* ---------------- PET SPRITES (6 COMPLETELY UNIQUE MODELS) ---------------- */

// 1. Forest Spirit (Common) — glowing emerald moss sprite with leaf sprout & dewdrop cheeks
const SPIRIT_ROWS = [
  '.......KKK......',
  '......KLGGK.....',
  '.....KLLGGK.....',
  '......KKKGGK....',
  '....KKGGGGGGK...',
  '...KGGLLLLLGGK..',
  '..KGLWGGGGGWLGK.',
  '..KGLLKEGKELLGK.',
  '..KGGPPPPPPGGGK.',
  '..KGGLLLLLLGGGK.',
  '...KGGDDDDDGGK..',
  '....KDDK..KDDK..',
  '.....KK....KK...',
];

// 2. Ice Owl (Common) — plump round snowy owl with ear tufts, big amber eyes & spread blue wings
const OWL_ROWS = [
  '..KK........KK..',
  '.KCCK..KK..KCCK.',
  '.KSSKKSWWSSKSSK.',
  '..KSSWWWWWWSSK..',
  '.KBBWKYWKWYKWBK.',
  'KBBBWKOWWOKWBBBK',
  'KBSSWWWWWWWWSSBK',
  'KBBWWSSWWSSWWBBK',
  '.KBBWWWWWWWWBBK.',
  '..KBBSSWWSSBBK..',
  '...KKKKYYKKKK...',
  '.....KY..YK.....',
  '.....KK..KK.....',
];

// 3. Samurai Cat (Rare) — calico white cat with crimson headband, golden coin & katana on back
const CAT_ROWS = [
  '............KK..',
  '.KK....KK..KSK..',
  'KPPK..KPPKKSK...',
  'KWWKKKKWWKSK....',
  'KRRRRRRRRRRK....',
  'KWWKEWKWKEWK....',
  'KWWWWWPWWWWK....',
  '.KKNNYNNNK......',
  '.KNNNNNNNK......',
  '.KNNWWNWNK..KK..',
  '..KNKNNK...KWWK.',
  '..KK..KK...KKKK.',
];

// 4. Flame Fox (Epic) — sleek orange-gold kitsune with twin blazing tails
const FOX_ROWS = [
  '.KK...KK....KK..',
  'KOOOKKOO...KYWK.',
  'KOOOOOOK..KOOYK.',
  'KOORROOK.KROOOK.',
  'KOEWWEOOKRRROK..',
  'KOOWWOOOKRRRK...',
  '.KOWWWOKKOOOK...',
  '..KOOOKKOOOOOK..',
  '..KROOK.KOOOK...',
  '..KRRK..KRRK....',
  '.KRRK....KRRK...',
  '.KKK......KKK...',
];

// 5. Frost Crystal Dragon (Legendary) — winged sky-cyan & violet drake with crown horns
const DRAGON_ROWS = [
  '.KK.KK..........',
  'KYYKYYK....KKKK.',
  '.KBBBBK...KPVVPK',
  'KBBWKBK..KPVVVPK',
  'KBBBBBBKKPVBBPK.',
  '.KBBCCKKBBBBBK..',
  '..KCCCBBBBBBKK..',
  '..KCCBBBCCCCBK..',
  '.KBBK.KBBK.KCBK.',
  '.KBBK.KBBK..KCK.',
  'KKKK..KKKK...KK.',
];

// 6. Celestial Aurora Wolf (Mythic) — regal crimson-gold astral wolf with glowing mane & star tail
const WOLF_ROWS = [
  '....K.KK.K...KK.',
  '...KYKRRYK..KCCK',
  '..KRRRRRRYKKCWYK',
  '.KRRKRRRKYYKCYK.',
  'KRWWKRRRKYYKKK..',
  'KRRRRRRRKRRK....',
  '.KGGGGGGRRRRK...',
  '..KRWWWRRRGGK...',
  '..KRRKKRRK.KK...',
  '..KRRK.KRRK.....',
  '.KYYK...KYYK....',
  '.KKK.....KKK....',
];

export const PetSprite: React.FC<{ spriteKey: PetSpriteKey; size?: number; name?: string }> = ({
  spriteKey,
  size = 56,
  name,
}) => {
  if (spriteKey === 'divine_dragon') {
    return (
      <img
        src={PET_IMAGE_MAP.divine_dragon}
        alt={name ?? 'Небесный Костяной Дракон'}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        className="pixelated object-contain select-none pointer-events-none drop-shadow-[0_0_16px_rgba(56,189,248,0.85)]"
        style={{ width: size, height: size }}
      />
    );
  }
  if (spriteKey === 'forest_spirit') {
    return (
      <PixelGrid
        rows={SPIRIT_ROWS}
        palette={{ K: '#09111e', G: '#16a34a', L: '#86efac', D: '#14532d', W: '#f0fdf4', E: '#052e16', P: '#f9a8d4' }}
        size={size}
        title={name}
      />
    );
  }
  if (spriteKey === 'ice_owl') {
    return (
      <PixelGrid
        rows={OWL_ROWS}
        palette={{ K: '#09111e', W: '#f8fafc', S: '#cbd5e1', B: '#1d4ed8', C: '#7dd3fc', Y: '#facc15', O: '#f97316' }}
        size={size}
        title={name}
      />
    );
  }
  if (spriteKey === 'samurai_cat') {
    return (
      <PixelGrid
        rows={CAT_ROWS}
        palette={{ K: '#09111e', W: '#fef3c7', P: '#fb7185', R: '#e11d48', E: '#1e293b', N: '#334155', Y: '#facc15', S: '#94a3b8' }}
        size={size}
        title={name}
      />
    );
  }
  if (spriteKey === 'flame_fox') {
    return (
      <PixelGrid
        rows={FOX_ROWS}
        palette={{ K: '#09111e', O: '#f97316', R: '#dc2626', Y: '#fde047', W: '#fffbeb', E: '#450a0a' }}
        size={size}
        title={name}
      />
    );
  }
  if (spriteKey === 'dragon') {
    return (
      <PixelGrid
        rows={DRAGON_ROWS}
        palette={{ K: '#09111e', B: '#0284c7', C: '#7dd3fc', W: '#f0f9ff', P: '#7c3aed', V: '#c4b5fd', Y: '#fde047' }}
        size={size}
        title={name}
      />
    );
  }
  return (
    <PixelGrid
      rows={WOLF_ROWS}
      palette={{ K: '#09111e', R: '#dc2626', G: '#7f1d1d', Y: '#facc15', C: '#22d3ee', W: '#fef2f2' }}
      size={size}
      title={name}
    />
  );
};

/* ---------------- ITEM SPRITES (9+ COMPLETELY UNIQUE MODELS) ---------------- */

// Common: Pine Wreath Charm
const PINE_CHARM_ROWS = [
  '.....KK.....',
  '....KYYK....',
  '..KKGGGGKK..',
  '.KGLLGLLGGK.',
  'KGLKRRRRKGGK',
  'KGGGRKKRGGGK',
  'KGGGRRRRGGGK',
  '.KGGLLLLGGK.',
  '..KGGGGGGK..',
  '...KKYYKK...',
  '.....KK.....',
];

// Common: Scout Iron Dagger
const DAGGER_ROWS = [
  '..........KK',
  '.........KSK',
  '........KWSK',
  '.......KWSSK',
  '......KSSKK.',
  '...KKKSSK...',
  '...KGGKK....',
  '..KBBK......',
  '.KBBK.......',
  'KKDK........',
  '.KK.........',
];

// Rare: Storm Lightning Amulet
const STORM_AMULET_ROWS = [
  '...K.KK.K...',
  '..KSSKKSSK..',
  '.KS..KK..SK.',
  '..KBBBBBBK..',
  '.KBBYYYYBBK.',
  '.KBBYYKBBBK.',
  '.KBBYYYYBBK.',
  '.KBBBYYBBBK.',
  '..KBDYYDBK..',
  '...KBDDBK...',
  '....KKKK....',
];

// Rare: Northern Mithril Cuirass
const MITHRIL_ARMOR_ROWS = [
  '.KKK....KKK.',
  'KWWWKKKKWWWK',
  'KSSSWWWWSSSK',
  'KSSSWCCWSSSK',
  '.KSSWCCWSSK.',
  '.KSSWWWWSSK.',
  '.KSSWBBWSSK.',
  '..KSSBBSSK..',
  '..KSSBBSSK..',
  '...KKKKKK...',
];

// Epic: Winter Fairy Star Cloak
const WINTER_COAT_ROWS = [
  '...KKKKKK...',
  '..KPPYYPPK..',
  '.KPPPPPPPPK.',
  '.KPVVYYVVPK.',
  'KPPVVVVVVPPK',
  'KPPVVWYVVPPK',
  'KPPVVVVVVPPK',
  'KDPVVWYVVPDK',
  'KDDPPVVPPDDK',
  '.KKK.KK.KKK.',
];

// Epic: Dragonflame Greatsword
const FLAME_SWORD_ROWS = [
  '.........KKK',
  '........KWWK',
  '.......KOYWK',
  '......KFOOWK',
  '.....KFFOOK.',
  '....KRFFOK..',
  '.KK.KRRKK...',
  '.KGGKKRK....',
  '..KGGGK.....',
  '.KBBK.K.....',
  'KYYK........',
  'KKKK........',
];

// Legendary: Absolute Zero Katana
const FROST_BLADE_ROWS = [
  '..........KK',
  '.........KWW',
  '........KCCK',
  '.......KWWCK',
  '......KCCWK.',
  '.....KBCWK..',
  '....KBBWK...',
  '..KKKCCK....',
  '..KWYKK.....',
  '.KBBK.......',
  'KSSK........',
  'KKK.........',
];

// Mythic: Eclipse Ruby Signet Ring
const RING_ROWS = [
  '...KKKKKK...',
  '..KGRRRRGK..',
  '.KGRWWRRRGK.',
  'KGYKRRRRKYGK',
  'KGK.KKKK.KGK',
  'KGK..CC..KGK',
  'KGGK....KGGK',
  '.KGGKKKKGGK.',
  '..KGGGGGGK..',
  '...KKKKKK...',
];

// Mana Crystal fallback
const CRYSTAL_ROWS = [
  '.....KK.....',
  '....KWWK....',
  '...KWCWWK...',
  '..KWCCCBWK..',
  '.KWCBBBBBWK.',
  '.KCBBBBBBBK.',
  '..KBBDDDBK..',
  '...KBDDDK...',
  '....KDDK....',
  '.....KK.....',
];

export const ItemSprite: React.FC<{ spriteKey: ItemSpriteKey; size?: number; name?: string }> = ({
  spriteKey,
  size = 48,
  name,
}) => {
  if (spriteKey === 'pine_charm')
    return <PixelGrid rows={PINE_CHARM_ROWS} palette={{ K: '#09111e', G: '#15803d', L: '#4ade80', R: '#ef4444', Y: '#facc15' }} size={size} title={name} />;
  if (spriteKey === 'iron_dagger')
    return <PixelGrid rows={DAGGER_ROWS} palette={{ K: '#09111e', W: '#f1f5f9', S: '#94a3b8', G: '#d97706', B: '#78350f', D: '#451a03' }} size={size} title={name} />;
  if (spriteKey === 'storm_amulet')
    return <PixelGrid rows={STORM_AMULET_ROWS} palette={{ K: '#09111e', S: '#cbd5e1', B: '#2563eb', D: '#1e3a8a', Y: '#fde047' }} size={size} title={name} />;
  if (spriteKey === 'mithril_armor')
    return <PixelGrid rows={MITHRIL_ARMOR_ROWS} palette={{ K: '#09111e', W: '#f8fafc', S: '#94a3b8', C: '#38bdf8', B: '#0369a1' }} size={size} title={name} />;
  if (spriteKey === 'winter_coat')
    return <PixelGrid rows={WINTER_COAT_ROWS} palette={{ K: '#09111e', P: '#7c3aed', V: '#a855f7', D: '#4c1d95', Y: '#facc15', W: '#fef9c3' }} size={size} title={name} />;
  if (spriteKey === 'flame_sword')
    return <PixelGrid rows={FLAME_SWORD_ROWS} palette={{ K: '#09111e', W: '#fef9c3', Y: '#facc15', O: '#f97316', F: '#ea580c', R: '#dc2626', G: '#eab308', B: '#78350f' }} size={size} title={name} />;
  if (spriteKey === 'frost_blade')
    return <PixelGrid rows={FROST_BLADE_ROWS} palette={{ K: '#09111e', W: '#f0f9ff', C: '#38bdf8', B: '#0284c7', Y: '#fde047', S: '#64748b' }} size={size} title={name} />;
  if (spriteKey === 'aurora_crown')
    return <PixelCrown size={size} />;
  if (spriteKey === 'ruby_ring')
    return <PixelGrid rows={RING_ROWS} palette={{ K: '#09111e', G: '#facc15', Y: '#fef08a', R: '#ef4444', W: '#fecdd3', C: '#38bdf8' }} size={size} title={name} />;
  return <PixelGrid rows={CRYSTAL_ROWS} palette={{ K: '#09111e', W: '#e0f2fe', C: '#38bdf8', B: '#0284c7', D: '#1e3a8a' }} size={size} title={name} />;
};

/* ---------------- PIXEL UI ICONS ---------------- */

export const PixelDiamond: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <PixelGrid
    size={size}
    rows={[
      '..KKKKKK..',
      '.KWWCCBBK.',
      'KWWCCCCBBK',
      'KCCCCBBBKK',
      '.KCCBBBBK.',
      '..KCBBBK..',
      '...KBBK...',
      '....KK....',
    ]}
    palette={{ K: '#09111e', W: '#e0f2fe', C: '#38bdf8', B: '#0284c7' }}
  />
);

export const PixelRuby: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <PixelGrid
    size={size}
    rows={[
      '..KKKKKK..',
      '.KWWPPRRK.',
      'KWWPPPPRRK',
      'KPPPPRRRKK',
      '.KPPRRRRK.',
      '..KPRRRK..',
      '...KRRK...',
      '....KK....',
    ]}
    palette={{ K: '#09111e', W: '#fce7f3', P: '#f43f5e', R: '#be123c' }}
  />
);

export const PixelCoin: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <PixelGrid
    size={size}
    rows={[
      '..KKKK..',
      '.KYYYYK.',
      'KYWYYOOK',
      'KYYOOYOK',
      'KYYOOYOK',
      'KYOOOOOK',
      '.KOOOOK.',
      '..KKKK..',
    ]}
    palette={{ K: '#09111e', W: '#fef9c3', Y: '#facc15', O: '#d97706' }}
  />
);

export const PixelStar: React.FC<{ size?: number; filled?: boolean }> = ({ size = 14, filled = true }) => (
  <PixelGrid
    size={size}
    rows={[
      '...KK...',
      '..KYYK..',
      'KKKYYKKK',
      'KYYWWYYK',
      '.KYYYYK.',
      '.KYKKYK.',
      'KYK..KYK',
      'KK....KK',
    ]}
    palette={
      filled
        ? { K: '#09111e', Y: '#facc15', W: '#fef9c3' }
        : { K: '#09111e', Y: '#334155', W: '#475569' }
    }
  />
);

export const PixelFlame: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <PixelGrid
    size={size}
    rows={[
      '...KK...',
      '..KROK..',
      '.KRROOK.',
      'KRROYYOK',
      'KROYYOOK',
      'KROYYYOK',
      '.KOOYOK.',
      '..KKKK..',
    ]}
    palette={{ K: '#09111e', R: '#dc2626', O: '#f97316', Y: '#facc15' }}
  />
);

export const PixelShield: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <PixelGrid
    size={size}
    rows={[
      'KKKKKKKK',
      'KCCWWCCK',
      'KCCWWCCK',
      'KWWWWWWK',
      'KCCWWCCK',
      '.KCCCCK.',
      '..KCCK..',
      '...KK...',
    ]}
    palette={{ K: '#09111e', C: '#38bdf8', W: '#e0f2fe' }}
  />
);

export const PixelSword: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <PixelGrid
    size={size}
    rows={[
      '......KK',
      '.....KWK',
      '....KWSK',
      '...KWSK.',
      '.KKWSK..',
      '.KGGK...',
      'KBBK.K..',
      'KK..K...',
    ]}
    palette={{ K: '#09111e', W: '#f8fafc', S: '#94a3b8', G: '#eab308', B: '#78350f' }}
  />
);

export const PixelHeart: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <PixelGrid
    size={size}
    rows={[
      '.KK..KK.',
      'KWWRKRRK',
      'KWRRRRRK',
      'KRRRRDDK',
      '.KRRDDK.',
      '..KRDK..',
      '...KK...',
    ]}
    palette={{ K: '#09111e', W: '#fecdd3', R: '#ef4444', D: '#991b1b' }}
  />
);

export const PixelGiftBox: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <PixelGrid
    size={size}
    rows={[
      '..KK..KK..',
      '.KRRKKRRK.',
      'KKKKKKKKKK',
      'KWWWRRWWWK',
      'KKKKKKKKKK',
      '.KCCRRCCK.',
      '.KCCRRCCK.',
      '.KCCRRCCK.',
      '.KCCRRCCK.',
      '.KKKKKKKK.',
    ]}
    palette={{ K: '#09111e', R: '#e11d48', W: '#fef08a', C: '#fde68a' }}
  />
);

export const PixelSummonOrb: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <PixelGrid
    size={size}
    rows={[
      '...KKKK...',
      '..KCCCCK..',
      '.KCCWWCCK.',
      'KCCWYYWCCK',
      'KCCYYYYCCK',
      'KCCWYYWCCK',
      '.KCCDDCCK.',
      '..KDDDDK..',
      '...KKKK...',
    ]}
    palette={{ K: '#09111e', C: '#0ea5e9', D: '#0369a1', W: '#e0f2fe', Y: '#fde047' }}
  />
);

export const PixelGuildCastle: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <PixelGrid
    size={size}
    rows={[
      '.......KKKK.......',
      '......KRRRRK......',
      '.....KRRRRRRK.....',
      '......KKKKKK......',
      '..KKK..KBBK..KKK..',
      '.KBBBK.KCCK.KBBBK.',
      'KBBBBBKWWWWKBBBBBK',
      'KKKKKKKKKKKKKKKKKK',
      '.KWWSSWWWWWWSSWWK.',
      '.KWWYYWKKKKWYYWWK.',
      '.KWWYYWKDDKWYYWWK.',
      '.KWWSSWKDOKWSSWWK.',
      'KKWWSSWKDOKWSSWWKK',
      'KWWWWWWKDDKWWWWWWK',
      'KSSWWSSKKKKSSWWSSK',
      'KKKKKKKKKKKKKKKKKK',
    ]}
    palette={{
      K: '#09111e',
      R: '#e11d48',
      B: '#0284c7',
      C: '#38bdf8',
      W: '#f1f5f9',
      S: '#94a3b8',
      Y: '#facc15',
      D: '#92400e',
      O: '#451a03',
    }}
  />
);

export const PixelTrophy: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <PixelGrid
    size={size}
    rows={[
      '...KKKKKKKKKKKK...',
      '..KYYYYWWWWYYYYK..',
      'KKKYYYYWWWWYYYYKKK',
      'KYKYYYYWRRWYYYYKYK',
      'KYKYYYYRRRRYYYYKYK',
      'KK.KYYYYYYYYYYK.KK',
      '...KYYOOOOOOYYK...',
      '....KKOOOOOOKK....',
      '......KKYYKK......',
      '......KYYYYK......',
      '.....KYYOOYYK.....',
      '....KKKKKKKKKK....',
      '...KYYWWWWWWYYK...',
      '...KOOOOOOOOOOK...',
      '...KKKKKKKKKKKK...',
    ]}
    palette={{ K: '#09111e', Y: '#facc15', W: '#fef9c3', O: '#b45309', R: '#e11d48' }}
  />
);

export const PixelEgg: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <PixelGrid
    size={size}
    rows={[
      '.....KKKKKK.....',
      '....KWWWWWWK....',
      '...KWWCCCCWWK...',
      '..KWCCBBBBCCWK..',
      '..KWWCCWWCCWWK..',
      '.KWWWWWWWWWWWWK.',
      '.KWWYYWWWWCCWWK.',
      '.KWYYYYWWCCCCWK.',
      '.KWWYYWWWWCCWWK.',
      '..KWWWWWWWWWWK..',
      '..KGGSSSSSSGGK..',
      '.KGGGGLLLLGGGGK.',
      '..KKKKKKKKKKKK..',
    ]}
    palette={{
      K: '#09111e',
      W: '#f8fafc',
      S: '#cbd5e1',
      C: '#38bdf8',
      B: '#0284c7',
      Y: '#fde047',
      G: '#16a34a',
      L: '#86efac',
    }}
  />
);

export const PixelBackpack: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <PixelGrid
    size={size}
    rows={[
      '.....KKKKKK.....',
      '....KYYWWYYK....',
      '...KOOOOOOOOOK..',
      '..KOOCCCCCCCOOK.',
      '.KOOOCCCCCCCOOOK',
      '.KOYYYYYYYYYYOOK',
      'KBOOOYYYYYYOOOBK',
      'KROOOODDDDOOOOBK',
      'KROOOOOOOOOOOOCK',
      'KRKKDDDDDDDDKKCK',
      'KROODYYDDYYDOOCK',
      '.KOODDDDDDDDOOK.',
      '.KOOOOOOOOOOOOK.',
      '..KKKKKKKKKKKK..',
    ]}
    palette={{
      K: '#09111e',
      O: '#ea580c',
      D: '#9a3412',
      Y: '#facc15',
      W: '#fef08a',
      C: '#38bdf8',
      B: '#0284c7',
      R: '#e11d48',
    }}
  />
);

export const PixelShopStall: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <PixelGrid
    size={size}
    rows={[
      '..KKKKKKKKKKKKKK..',
      '.KRRWWWRRWWWRRWWK.',
      'KRRRWWWRRRWWWRRRWK',
      'KRRRWWWRRRWWWRRRWK',
      'KKKKKKKKKKKKKKKKKK',
      '.KDDKYYYYYYYYKDDK.',
      '.KDDKYWWCCWWYKDDK.',
      '.KDDKYYYYYYYYKDDK.',
      '.KDDKKKKKKKKKKDDK.',
      '.KOOOOYYYYYYOOOOK.',
      '.KOOODDDDDDDDOOOK.',
      '.KOOOOOOOOOOOOOOK.',
      '.KKKKKKKKKKKKKKKK.',
    ]}
    palette={{
      K: '#09111e',
      R: '#e11d48',
      W: '#f8fafc',
      D: '#78350f',
      O: '#b45309',
      Y: '#facc15',
      C: '#38bdf8',
    }}
  />
);

export const PixelBolt: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <PixelGrid
    size={size}
    rows={[
      '...KKKK',
      '..KYYK.',
      '.KYYK..',
      'KYYYYYK',
      '..KYYK.',
      '.KYYK..',
      'KYYK...',
      'KK.....',
    ]}
    palette={{ K: '#09111e', Y: '#facc15' }}
  />
);

export const PixelCrown: React.FC<{ size?: number }> = ({ size = 22 }) => (
  <PixelGrid
    size={size}
    rows={[
      'K..KK..K',
      'KK.KK.KK',
      'KYKYYKYK',
      'KYYWWYYK',
      'KYRYYRYK',
      'KOOOOOOK',
      'KKKKKKKK',
    ]}
    palette={{ K: '#09111e', Y: '#facc15', W: '#fef9c3', O: '#b45309', R: '#e11d48' }}
  />
);

export const PixelElementIcon: React.FC<{
  element: 'fire' | 'water' | 'nature' | 'light' | 'dark';
  size?: number;
}> = ({ element, size = 14 }) => {
  if (element === 'fire') return <PixelFlame size={size} />;
  if (element === 'water') return <PixelSnowflake size={size} />;
  if (element === 'light') {
    return (
      <PixelGrid
        size={size}
        rows={[
          '...K...',
          '...Y...',
          '.K.Y.K.',
          'KYYYYYK',
          '.K.Y.K.',
          '...Y...',
          '...K...',
        ]}
        palette={{ K: '#09111e', Y: '#fde047' }}
      />
    );
  }
  if (element === 'nature') {
    return (
      <PixelGrid
        size={size}
        rows={[
          '..KKKK.',
          '.KGGGLK',
          'KGGLLGK',
          'KGLGGLK',
          '.KGGGK.',
          'K..K...',
        ]}
        palette={{ K: '#09111e', G: '#22c55e', L: '#86efac' }}
      />
    );
  }
  return (
    <PixelGrid
      size={size}
      rows={[
        '..KKKK.',
        '.KPPKK.',
        'KPPK...',
        'KPPK...',
        '.KPPKK.',
        '..KKKK.',
      ]}
      palette={{ K: '#09111e', P: '#c084fc' }}
    />
  );
};

export const PixelDualSwords: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <PixelGrid
    size={size}
    rows={[
      'KKK..........KKK',
      'KWWK........KWWK',
      'KWCCK......KCCWK',
      '.KWCCK....KCCWK.',
      '..KWCCK..KCCWK..',
      '...KWCCKKCCWK...',
      '....KWCCCCWK....',
      '.....KCCCCK.....',
      '....KYYCCYYK....',
      '...KGGWWWWGGK...',
      '..KBGK....KGBK..',
      '.KBBK......KBBK.',
      'KRRK........KRRK',
      'KKK..........KKK',
    ]}
    palette={{
      K: '#09111e',
      W: '#f8fafc',
      C: '#38bdf8',
      Y: '#fde047',
      G: '#d97706',
      B: '#78350f',
      R: '#e11d48',
    }}
  />
);

export const PixelBannerUsers: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <PixelGrid
    size={size}
    rows={[
      '...KKKK..KKKK...',
      '..KYYYYKKYYYYK..',
      '..KBBBBKKRRRRK..',
      '.KBBWWBKKRRWWRK.',
      '.KBSSSSKKSSSSRK.',
      '..KSSSSKKSSSSK..',
      '.KKBBBBKKRRRRKK.',
      'KBBBBYYKKYYRRRRK',
      'KBBCCBBKKRRRRRRK',
      'KBBBBBBKKRRRRRRK',
      'KBBKKBBKKRRKKRRK',
      '.KK..KKKKKK..KK.',
    ]}
    palette={{
      K: '#09111e',
      Y: '#facc15',
      S: '#fbd2b4',
      B: '#0284c7',
      C: '#7dd3fc',
      W: '#f8fafc',
      R: '#e11d48',
    }}
  />
);

export const PixelIceCrystal: React.FC<{ size?: number; className?: string }> = ({
  size = 18,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 14 14"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="6" y="0" width="2" height="1" fill="#09111e" />
    <rect x="5" y="1" width="4" height="1" fill="#09111e" />
    <rect x="4" y="2" width="6" height="2" fill="#09111e" />
    <rect x="2" y="4" width="10" height="4" fill="#09111e" />
    <rect x="3" y="8" width="8" height="2" fill="#09111e" />
    <rect x="4" y="10" width="6" height="2" fill="#09111e" />
    <rect x="6" y="12" width="2" height="2" fill="#09111e" />
    <rect x="6" y="1" width="2" height="2" fill="#e0f2fe" />
    <rect x="5" y="2" width="4" height="2" fill="#7dd3fc" />
    <rect x="3" y="4" width="8" height="3" fill="#38bdf8" />
    <rect x="4" y="4" width="3" height="2" fill="#f0f9ff" />
    <rect x="8" y="4" width="2" height="4" fill="#0284c7" />
    <rect x="4" y="7" width="6" height="2" fill="#0ea5e9" />
    <rect x="5" y="9" width="4" height="2" fill="#0284c7" />
    <rect x="6" y="11" width="2" height="2" fill="#0369a1" />
    <rect x="4" y="6" width="1" height="2" fill="#bae6fd" />
  </svg>
);

