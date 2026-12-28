import React from 'react';
import { HERO_SPRITE_MAP, ENEMY_SPRITE_MAP } from '../assets/sprites';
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
  const filter =
    spriteKey === 'kunoichi'
      ? 'hue-rotate(250deg) saturate(1.35) brightness(0.95)'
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

export const EnemySprite: React.FC<{
  spriteKey: EnemySpriteKey;
  name: string;
  size?: number;
  className?: string;
}> = ({ spriteKey, name, size = 128, className = '' }) => {
  const src = ENEMY_SPRITE_MAP[spriteKey];
  const filter =
    spriteKey === 'oni'
      ? 'hue-rotate(-38deg) saturate(1.55) brightness(1.04) contrast(1.08)'
      : spriteKey === 'boss' || spriteKey === 'blizzard_lord'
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
        {/* Golden winged sovereign crest */}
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
        {/* Frosted silver shield crest */}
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
        {/* Bronze lantern crest */}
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
    {/* Star top */}
    <rect x="11" y="0" width="2" height="4" fill="#fde047" />
    <rect x="10" y="1" width="4" height="2" fill="#fef08a" />
    {/* Pine layers */}
    <path d="M10 4h4v2h2v2h-8v-2h2z" fill="#15803d" />
    <path d="M7 8h10v2h2v2h-14v-2h2z" fill="#166534" />
    <path d="M5 12h14v2h2v3h-18v-3h2z" fill="#15803d" />
    <path d="M3 17h18v3h-18z" fill="#14532d" />
    {/* Snow caps */}
    <path d="M9 6h2v1h-2z M14 7h2v1h-2z M6 11h3v1h-3z M15 11h3v1h-3z M4 16h3v1h-3z M17 16h3v1h-3z" fill="#f1f5f9" />
    {/* Garlands & baubles */}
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
    {/* Trunk */}
    <rect x="10" y="20" width="4" height="4" fill="#78350f" />
    {/* Gift boxes underneath */}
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
    {/* Top hat */}
    <rect x="6" y="1" width="6" height="4" fill="#0f172a" />
    <rect x="4" y="4" width="10" height="1" fill="#0f172a" />
    <rect x="6" y="3" width="6" height="1" fill="#e11d48" />
    {/* Head */}
    <rect x="5" y="5" width="8" height="5" fill="#f8fafc" />
    <rect x="7" y="7" width="1" height="1" fill="#0f172a" />
    <rect x="10" y="7" width="1" height="1" fill="#0f172a" />
    <rect x="9" y="8" width="3" height="1" fill="#f97316" />
    {/* Scarf */}
    <rect x="5" y="10" width="8" height="2" fill="#e11d48" />
    <rect x="11" y="12" width="2" height="3" fill="#e11d48" />
    {/* Body */}
    <rect x="4" y="12" width="10" height="6" fill="#e2e8f0" />
    <rect x="8" y="13" width="2" height="1" fill="#0f172a" />
    <rect x="8" y="15" width="2" height="1" fill="#0f172a" />
    {/* Snow base */}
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
      '..K..K..',
      '.KSSKSK.',
      'KSWWWWKS',
      '.KWKKWK.',
      '.KWKKWK.',
      'KSWWWWKS',
      '.KSSKSK.',
      '..K..K..',
    ]}
    palette={{ K: '#09111e', S: '#94a3b8', W: '#e2e8f0' }}
  />
);

export const PixelScroll: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <PixelGrid
    size={size}
    rows={[
      'KKKKKKKK',
      'KYYYYYYK',
      'KWWKKWWK',
      'KWWWWWWK',
      'KWKKKKWK',
      'KWWWWWWK',
      'KWWKKWWK',
      'KYYYYYYK',
      'KKKKKKKK',
    ]}
    palette={{ K: '#09111e', Y: '#d97706', W: '#fef3c7' }}
  />
);

/* ---------------- PET SPRITES ---------------- */

const DRAGON_ROWS = [
  '..K..K..........',
  '.KCKKCK...KKK...',
  '.KBBBBBK.KBBBK..',
  'KBBBWKBKKBBWWBK.',
  'KBBBBBBKBBWWBK..',
  '.KBBWWKBBBBBK...',
  '..KWWBBBBBBBK...',
  '..KBWWBBBBWBKK..',
  '.KBBK.KBBK.KBBK.',
  '.KKKK.KKKK..KK..',
];
const DRAGON_PAL: Record<string, string> = {
  K: '#09111e',
  B: '#0ea5e9',
  C: '#bae6fd',
  W: '#f0f9ff',
};

const CAT_ROWS = [
  '.KK....KK.......',
  'KPPK..KPPK..KK..',
  'KWWKKKKWWK.KSSK.',
  'KWWWWWWWWKKSSK..',
  'KWWKWWKWWKKSK...',
  'KWWWPWWWWK.K....',
  '.KKBBBBKK.......',
  '.KBBBBBBK.......',
  '..KBBKBBK.......',
  '..KK..KK........',
];
const CAT_PAL: Record<string, string> = {
  K: '#09111e',
  W: '#f8fafc',
  P: '#f472b6',
  B: '#334155',
  S: '#94a3b8',
};

const FOX_ROWS = [
  '.KK....KK...KK..',
  'KGGK..KGGK.KGGK.',
  'KLLKKKKLLKKLGGK.',
  'KLLLLLLLLKKLGK..',
  'KLWKEEKWLK.KK...',
  'KLLLLLLLLK......',
  '.KLLWWLLK.......',
  '..KGGGGK........',
  '..KGGKGGK.......',
  '..KK..KK........',
];
const FOX_PAL: Record<string, string> = {
  K: '#09111e',
  L: '#4ade80',
  G: '#15803d',
  W: '#f8fafc',
  E: '#052e16',
};

export const PetSprite: React.FC<{ spriteKey: PetSpriteKey; size?: number; name?: string }> = ({
  spriteKey,
  size = 56,
  name,
}) => {
  if (spriteKey === 'dragon') return <PixelGrid rows={DRAGON_ROWS} palette={DRAGON_PAL} size={size} title={name} />;
  if (spriteKey === 'samurai_cat') return <PixelGrid rows={CAT_ROWS} palette={CAT_PAL} size={size} title={name} />;
  return <PixelGrid rows={FOX_ROWS} palette={FOX_PAL} size={size} title={name} />;
};

/* ---------------- ITEM SPRITES ---------------- */

const SWORD_ROWS = [
  '..........KK',
  '.........KWK',
  '........KOWK',
  '.......KOFWK',
  '......KOOFK.',
  '.....KOOFK..',
  '..KK.KFFK...',
  '..KGGKKK....',
  '...KGGK.....',
  '..KBBK......',
  '.KBBK.......',
  'KKKK........',
];
const SWORD_PAL: Record<string, string> = {
  K: '#09111e',
  W: '#fef08a',
  O: '#fb923c',
  F: '#dc2626',
  G: '#eab308',
  B: '#78350f',
};
const FROST_SWORD_PAL: Record<string, string> = {
  K: '#09111e',
  W: '#f0f9ff',
  O: '#7dd3fc',
  F: '#0284c7',
  G: '#cbd5e1',
  B: '#1e3a8a',
};

const ARMOR_ROWS = [
  '..KKKKKKKK..',
  '.KCCKKKKCCK.',
  'KCCWWKKWWCCK',
  'KCCWWWWWWCCK',
  'KCCWWGGWWCCK',
  '.KCCWWWWCCK.',
  '.KCCWWWWCCK.',
  '.KCCWWWWCCK.',
  '..KCCWWCCK..',
  '..KKKKKKKK..',
];
const ARMOR_PAL: Record<string, string> = {
  K: '#09111e',
  C: '#38bdf8',
  W: '#e2e8f0',
  G: '#facc15',
};
const WINTER_COAT_PAL: Record<string, string> = {
  K: '#09111e',
  C: '#e11d48',
  W: '#f8fafc',
  G: '#fde047',
};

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
const CRYSTAL_PAL: Record<string, string> = {
  K: '#09111e',
  W: '#e0f2fe',
  C: '#38bdf8',
  B: '#0284c7',
  D: '#1e3a8a',
};

export const ItemSprite: React.FC<{ spriteKey: ItemSpriteKey; size?: number; name?: string }> = ({
  spriteKey,
  size = 48,
  name,
}) => {
  if (spriteKey === 'flame_sword') return <PixelGrid rows={SWORD_ROWS} palette={SWORD_PAL} size={size} title={name} />;
  if (spriteKey === 'frost_blade') return <PixelGrid rows={SWORD_ROWS} palette={FROST_SWORD_PAL} size={size} title={name} />;
  if (spriteKey === 'mithril_armor') return <PixelGrid rows={ARMOR_ROWS} palette={ARMOR_PAL} size={size} title={name} />;
  if (spriteKey === 'winter_coat') return <PixelGrid rows={ARMOR_ROWS} palette={WINTER_COAT_PAL} size={size} title={name} />;
  return <PixelGrid rows={CRYSTAL_ROWS} palette={CRYSTAL_PAL} size={size} title={name} />;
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
      '....KKKK....',
      '...KBBBBK...',
      '..KBBBBBBK..',
      '.KKKKKKKKKK.',
      '.KWWYYYYWWK.',
      'KKKKKKKKKKKK',
      '.KBBBBBBBBK.',
      'KWWWWWWWWWWK',
      'KWWKKWWKKWWK',
      'KWWKDOOKDWWK',
      'KWWKDOOKDWWK',
      'KKKKKKKKKKKK',
    ]}
    palette={{ K: '#09111e', B: '#0284c7', Y: '#fde047', W: '#f1f5f9', D: '#78350f', O: '#451a03' }}
  />
);

export const PixelTrophy: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <PixelGrid
    size={size}
    rows={[
      'KKKKKKKKKK',
      'KYYYYYYYYK',
      'KYWYYYYOYK',
      'K.KYYYYK.K',
      '..KOOOOO..',
      '...KYYK...',
      '...KOOOK..',
      '..KYYYYK..',
      '..KKKKKK..',
    ]}
    palette={{ K: '#09111e', Y: '#facc15', W: '#fef9c3', O: '#b45309' }}
  />
);

export const PixelEgg: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <PixelGrid
    size={size}
    rows={[
      '...KKKK...',
      '..KWWWWK..',
      '.KWWCCWWK.',
      'KWWCCCCWWK',
      'KWWWWWWWWK',
      'KWWCCWWWWK',
      'KWWWWWWCCK',
      '.KWWWWWKK.',
      '..KKKKKK..',
    ]}
    palette={{ K: '#09111e', W: '#f8fafc', C: '#38bdf8' }}
  />
);

export const PixelBackpack: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <PixelGrid
    size={size}
    rows={[
      '..KKKKKK..',
      '.KOOYYOOK.',
      '.KOOOOOOK.',
      'KOOYYYYOOK',
      'KOOYYYYOOK',
      'KOOOOOOOOK',
      'KODDDDDDOK',
      'KODYYYYDOK',
      '.KOOOOOOK.',
      '..KKKKKK..',
    ]}
    palette={{ K: '#09111e', O: '#d97706', D: '#92400e', Y: '#facc15' }}
  />
);

export const PixelShopStall: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <PixelGrid
    size={size}
    rows={[
      'KKKKKKKKKK',
      'KRRWWRRWK.',
      'KRRWWRRWWK',
      'KKKKKKKKKK',
      '.KDDDDDDK.',
      '.KDOYYODK.',
      '.KDOOOODK.',
      '.KDDDDDDK.',
      '.KKKKKKKK.',
    ]}
    palette={{ K: '#09111e', R: '#e11d48', W: '#f8fafc', D: '#78350f', O: '#b45309', Y: '#facc15' }}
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
      'KK......KK',
      'KWK....KWK',
      '.KWS..SWK.',
      '..KWSSWK..',
      '...KKKK...',
      '..KGWWGK..',
      '.KBG..GBK.',
      'KK......KK',
    ]}
    palette={{ K: '#09111e', W: '#f8fafc', S: '#cbd5e1', G: '#facc15', B: '#78350f' }}
  />
);

export const PixelBannerUsers: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <PixelGrid
    size={size}
    rows={[
      '..KK..KK..',
      '.KSSKKSSK.',
      '.KSSKKSSK.',
      '..KK..KK..',
      '.KBBKKRRK.',
      'KBBBKKRRRK',
      'KBBK..KRRK',
      'KKKK..KKKK',
    ]}
    palette={{ K: '#09111e', S: '#f1c7a4', B: '#38bdf8', R: '#e11d48' }}
  />
);
