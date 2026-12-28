import React from 'react';
import { HERO_SPRITES, ENEMY_SPRITES } from '../assets/sprites';
import { HeroSpriteKey, EnemySpriteKey, ItemSpriteKey, PetSpriteKey } from '../types';

/**
 * Helper to render crisp pixel-art grids as inline SVG rects.
 * Each string in `rows` represents one horizontal row of pixels.
 */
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

/* ---------------- HERO & ENEMY SPRITES ---------------- */

const KUNOICHI_ROWS = [
  '......KKKKKK......',
  '.....KPPPPPPK.....',
  '....KPPVVVVPPK....',
  '...KPVVVVVVVVPK...',
  '...KPVVKKVVKVPK...',
  '...KPVVSEESSVPK...',
  '...KPPKMMMMMKPK...',
  '..KVVMMMMMMMMPPK..',
  '.KVVVPPKKKKKPKK...',
  'KVVV.KPCCCCPK.KWW.',
  'KK...KPCCGGPK.KWSK',
  '.....KPCCCCPKKWSK.',
  '....KPPKKKKPPKSSK.',
  '....KPPK..KPPK.K..',
  '....KDDK..KDDK....',
  '...KDDK....KDDK...',
  '...KKKK....KKKK...',
];
const KUNOICHI_PAL: Record<string, string> = {
  K: '#0b0514',
  P: '#3b1f5e',
  V: '#6b3fa0',
  S: '#f1c7a4',
  E: '#ff4fd8',
  M: '#1e1033',
  C: '#2b1846',
  G: '#c084fc',
  W: '#e2e8f0',
  D: '#170d26',
};

const ONI_ROWS = [
  '...KK........KK...',
  '..KYYK.KKKK.KYYK..',
  '..KYYKKRRRRKKYYK..',
  '...KKRRRRRRRRKK...',
  '..KRRRRRKKRRRRRK..',
  '..KRRYYKRRKYYRRK..',
  '..KRRRRRRRRRRRRK..',
  '..KRRWWKKKKWWRRK..',
  '...KKDDDDDDDDKK...',
  '.KKRDDDDGGDDDDRK..',
  'KGGKDDDDGGDDDDRRK.',
  'KGGKRRRRRRRRRRK...',
  '.KK.KBBBBBBBBK....',
  '....KBBK..KBBK....',
  '...KRRK....KRRK...',
  '...KRRK....KRRK...',
  '...KKKK....KKKK...',
];
const ONI_PAL: Record<string, string> = {
  K: '#0b0514',
  R: '#b91c1c',
  D: '#7f1d1d',
  Y: '#facc15',
  W: '#f8fafc',
  G: '#475569',
  B: '#1e293b',
};

const BOSS_ROWS = [
  '..KK..KKKKKK..KK..',
  '.KGGKKVVVVVVKKGGK.',
  '.KGGKVVWWWWVVKGGK.',
  '..KKKVVPPPPVVKKK..',
  '...KPVKOOOOOKVPK..',
  '...KPVKYYKYYKVPK..',
  '...KPPKKKKKKKKPK..',
  '..KPPDDGGGGGGDDPK.',
  '.KPPDDDDGGGGDDDDPK',
  'KWWKPPDDDDDDDDPPPK',
  'KSSKKPPDDGGDDPPKK.',
  'KSSK.KPPDDDDPPK...',
  '.KK..KPPK..KPPK...',
  '....KDDDK..KDDDK..',
  '...KDDDK....KDDDK.',
  '...KGGK......KGGK.',
  '...KKKK......KKKK.',
];
const BOSS_PAL: Record<string, string> = {
  K: '#0b0514',
  V: '#7e22ce',
  P: '#4c1d95',
  D: '#1e1033',
  G: '#eab308',
  O: '#0f081a',
  Y: '#f97316',
  W: '#e9d5ff',
  S: '#c084fc',
};

export const HeroSprite: React.FC<{
  spriteKey: HeroSpriteKey;
  name: string;
  size?: number;
  className?: string;
}> = ({ spriteKey, name, size = 112, className = '' }) => {
  const map: Record<HeroSpriteKey, { src: string; filter?: string }> = {
    captain: { src: HERO_SPRITES.hero_1 },
    knight: { src: HERO_SPRITES.hero_2 },
    alchemist: { src: HERO_SPRITES.hero_3 },
    sniper: { src: HERO_SPRITES.hero_4 },
    kunoichi: {
      src: HERO_SPRITES.hero_1,
      filter: 'hue-rotate(255deg) saturate(1.35) brightness(0.92)',
    },
  };
  const cfg = map[spriteKey];
  return (
    <img
      src={cfg.src}
      alt={name}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      className={`pixelated object-contain select-none pointer-events-none drop-shadow-[0_4px_0_rgba(11,5,20,0.85)] ${className}`}
      style={{ width: size, height: size, filter: cfg.filter }}
    />
  );
};

export const EnemySprite: React.FC<{
  spriteKey: EnemySpriteKey;
  name: string;
  size?: number;
  className?: string;
}> = ({ spriteKey, name, size = 118, className = '' }) => {
  const filter =
    spriteKey === 'oni'
      ? 'hue-rotate(-38deg) saturate(1.55) brightness(1.02) contrast(1.08)'
      : spriteKey === 'boss'
      ? 'hue-rotate(38deg) saturate(1.45) brightness(1.08) contrast(1.12) drop-shadow(0 0 10px rgba(192,132,252,0.55))'
      : undefined;

  return (
    <img
      src={ENEMY_SPRITES.samurai}
      alt={name}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      className={`pixelated object-contain select-none pointer-events-none drop-shadow-[0_4px_0_rgba(11,5,20,0.85)] ${className}`}
      style={{ width: size, height: size, filter }}
    />
  );
};

/* ---------------- PET SPRITES ---------------- */

const DRAGON_ROWS = [
  '..K..K..........',
  '.KYKKYK...KKK...',
  '.KOOOOOK.KOOOK..',
  'KOOOWOKOKOOLLOK.',
  'KOOOOOOKOOLLOK..',
  '.KOOLLKOOOOOK...',
  '..KLLOOOOOOOK...',
  '..KOLLOOOOLOKK..',
  '.KOOK.KOOK.KOOK.',
  '.KKKK.KKKK..KK..',
];
const DRAGON_PAL: Record<string, string> = {
  K: '#0b0514',
  O: '#ea580c',
  L: '#facc15',
  Y: '#fde047',
  W: '#fef08a',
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
  K: '#0b0514',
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
  K: '#0b0514',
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
  K: '#0b0514',
  W: '#fef08a',
  O: '#fb923c',
  F: '#dc2626',
  G: '#eab308',
  B: '#78350f',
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
  K: '#0b0514',
  C: '#38bdf8',
  W: '#e2e8f0',
  G: '#facc15',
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
  K: '#0b0514',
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
  if (spriteKey === 'mithril_armor') return <PixelGrid rows={ARMOR_ROWS} palette={ARMOR_PAL} size={size} title={name} />;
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
    palette={{ K: '#0b0514', W: '#e0f2fe', C: '#38bdf8', B: '#0284c7' }}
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
    palette={{ K: '#0b0514', W: '#fce7f3', P: '#f43f5e', R: '#be123c' }}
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
    palette={{ K: '#0b0514', W: '#fef9c3', Y: '#facc15', O: '#d97706' }}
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
        ? { K: '#0b0514', Y: '#facc15', W: '#fef9c3' }
        : { K: '#0b0514', Y: '#475569', W: '#64748b' }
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
    palette={{ K: '#0b0514', R: '#dc2626', O: '#f97316', Y: '#facc15' }}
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
    palette={{ K: '#0b0514', C: '#38bdf8', W: '#e0f2fe' }}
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
    palette={{ K: '#0b0514', W: '#f8fafc', S: '#94a3b8', G: '#eab308', B: '#78350f' }}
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
    palette={{ K: '#0b0514', W: '#fecdd3', R: '#ef4444', D: '#991b1b' }}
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
    palette={{ K: '#0b0514', R: '#ef4444', W: '#fef08a', C: '#fde68a' }}
  />
);

export const PixelSummonOrb: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <PixelGrid
    size={size}
    rows={[
      '...KKKK...',
      '..KPPPPK..',
      '.KPPWWPPK.',
      'KPPWYYWPPK',
      'KPPYYYYPPK',
      'KPPWYYWPPK',
      '.KPPDDPPK.',
      '..KDDDDK..',
      '...KKKK...',
    ]}
    palette={{ K: '#0b0514', P: '#9333ea', D: '#581c87', W: '#f5d0fe', Y: '#facc15' }}
  />
);

export const PixelGuildCastle: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <PixelGrid
    size={size}
    rows={[
      '....KKKK....',
      '...KRRRRK...',
      '..KRRRRRRK..',
      '.KKKKKKKKKK.',
      '.KWWYYYYWWK.',
      'KKKKKKKKKKKK',
      '.KRRRRRRRRK.',
      'KWWWWWWWWWWK',
      'KWWKKWWKKWWK',
      'KWWKDOOKDWWK',
      'KWWKDOOKDWWK',
      'KKKKKKKKKKKK',
    ]}
    palette={{ K: '#0b0514', R: '#dc2626', Y: '#facc15', W: '#f1f5f9', D: '#78350f', O: '#451a03' }}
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
    palette={{ K: '#0b0514', Y: '#facc15', W: '#fef9c3', O: '#b45309' }}
  />
);

export const PixelMedal: React.FC<{ rank: number; size?: number }> = ({ rank, size = 26 }) => {
  const pal =
    rank === 1
      ? { K: '#0b0514', R: '#ef4444', M: '#facc15', W: '#fef9c3', D: '#ca8a04' }
      : rank === 2
      ? { K: '#0b0514', R: '#3b82f6', M: '#cbd5e1', W: '#f8fafc', D: '#64748b' }
      : { K: '#0b0514', R: '#22c55e', M: '#d97706', W: '#fed7aa', D: '#92400e' };
  return (
    <PixelGrid
      size={size}
      rows={[
        '.KRK..KRK.',
        '..KRKKRK..',
        '...KKKK...',
        '..KMWWMK..',
        '.KMMMWWMK.',
        '.KMMMMDDK.',
        '..KDDDDK..',
        '...KKKK...',
      ]}
      palette={pal}
    />
  );
};

export const PixelEgg: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <PixelGrid
    size={size}
    rows={[
      '...KKKK...',
      '..KWWWWK..',
      '.KWWYYWWK.',
      'KWWYYYYWWK',
      'KWWWWWWWWK',
      'KWWPPWWWWK',
      'KWWWWWWPPK',
      '.KWWWWWKK.',
      '..KKKKKK..',
    ]}
    palette={{ K: '#0b0514', W: '#f8fafc', Y: '#facc15', P: '#a855f7' }}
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
    palette={{ K: '#0b0514', O: '#d97706', D: '#92400e', Y: '#facc15' }}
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
    palette={{ K: '#0b0514', R: '#ef4444', W: '#f8fafc', D: '#78350f', O: '#b45309', Y: '#facc15' }}
  />
);

export const PixelLock: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <PixelGrid
    size={size}
    rows={[
      '..KKKK..',
      '.KSSSSK.',
      '.KS..SK.',
      'KKKKKKKK',
      'KYYYYYYK',
      'KYOKKOYK',
      'KYYKKYYK',
      'KOOOOOOK',
      'KKKKKKKK',
    ]}
    palette={{ K: '#0b0514', S: '#94a3b8', Y: '#facc15', O: '#ca8a04' }}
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
    palette={{ K: '#0b0514', Y: '#facc15' }}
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
    palette={{ K: '#0b0514', Y: '#facc15', W: '#fef9c3', O: '#b45309', R: '#ef4444' }}
  />
);

export const PixelElementIcon: React.FC<{
  element: 'fire' | 'water' | 'nature' | 'light' | 'dark';
  size?: number;
}> = ({ element, size = 14 }) => {
  if (element === 'fire') return <PixelFlame size={size} />;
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
        palette={{ K: '#0b0514', Y: '#fde047' }}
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
        palette={{ K: '#0b0514', G: '#22c55e', L: '#86efac' }}
      />
    );
  }
  if (element === 'water') {
    return (
      <PixelGrid
        size={size}
        rows={[
          '...K...',
          '..KCK..',
          '.KCCCK.',
          'KCWCCBK',
          'KCCBBBK',
          '.KBBBK.',
          '..KKK..',
        ]}
        palette={{ K: '#0b0514', W: '#e0f2fe', C: '#38bdf8', B: '#0284c7' }}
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
      palette={{ K: '#0b0514', P: '#c084fc' }}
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
    palette={{ K: '#0b0514', W: '#f8fafc', S: '#cbd5e1', G: '#facc15', B: '#78350f' }}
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
    palette={{ K: '#0b0514', S: '#f1c7a4', B: '#3b82f6', R: '#f43f5e' }}
  />
);
