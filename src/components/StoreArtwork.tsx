import React from 'react';

interface ArtProps {
  className?: string;
}

const FacetCrystal: React.FC<{
  cx: number;
  cy: number;
  scale?: number;
  rot?: number;
  gradId: string;
}> = ({ cx, cy, scale = 1, rot = 0, gradId }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${scale})`}>
    {/* Back shadow facet */}
    <polygon points="0,-28 16,-8 12,20 0,30 -12,20 -16,-8" fill={`url(#${gradId}_dark)`} />
    {/* Left lit facet */}
    <polygon points="0,-28 -16,-8 -5,-4 0,-12" fill={`url(#${gradId}_light)`} />
    {/* Right mid facet */}
    <polygon points="0,-28 16,-8 5,-4 0,-12" fill={`url(#${gradId}_mid)`} />
    {/* Center bright prism */}
    <polygon points="0,-12 5,-4 0,24 -5,-4" fill={`url(#${gradId}_core)`} />
    {/* Lower left & right facets */}
    <polygon points="-16,-8 -5,-4 0,24 -12,20" fill={`url(#${gradId}_lowL)`} />
    <polygon points="16,-8 5,-4 0,24 12,20" fill={`url(#${gradId}_dark)`} />
    {/* Crisp specular edge highlight */}
    <polyline
      points="-10,-12 0,-26 8,-14"
      fill="none"
      stroke="rgba(255,255,255,0.88)"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polygon points="-4,-11 0,-20 2,-10" fill="rgba(255,255,255,0.65)" />
  </g>
);

const GemDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <linearGradient id={`${id}_light`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#ecfeff" />
      <stop offset="100%" stopColor="#38bdf8" />
    </linearGradient>
    <linearGradient id={`${id}_mid`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#67e8f9" />
      <stop offset="100%" stopColor="#0284c7" />
    </linearGradient>
    <linearGradient id={`${id}_core`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="45%" stopColor="#7dd3fc" />
      <stop offset="100%" stopColor="#0369a1" />
    </linearGradient>
    <linearGradient id={`${id}_lowL`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#0ea5e9" />
      <stop offset="100%" stopColor="#1e3a8a" />
    </linearGradient>
    <linearGradient id={`${id}_dark`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#1d4ed8" />
      <stop offset="100%" stopColor="#0f172a" />
    </linearGradient>
    <radialGradient id={`${id}_glow`} cx="50%" cy="52%" r="48%">
      <stop offset="0%" stopColor="rgba(56,189,248,0.58)" />
      <stop offset="65%" stopColor="rgba(56,189,248,0.14)" />
      <stop offset="100%" stopColor="rgba(56,189,248,0)" />
    </radialGradient>
    <linearGradient id={`${id}_pouch`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#3b2f63" />
      <stop offset="60%" stopColor="#1e1b4b" />
      <stop offset="100%" stopColor="#0f172a" />
    </linearGradient>
    <linearGradient id={`${id}_goldtrim`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#fef08a" />
      <stop offset="45%" stopColor="#f59e0b" />
      <stop offset="100%" stopColor="#92400e" />
    </linearGradient>
  </defs>
);

export const GemPackArt: React.FC<{ variant: 'handful' | 'pouch' | 'chest' | 'mountain' } & ArtProps> = ({
  variant,
  className = 'w-full h-24',
}) => {
  const uid = `gem_${variant}`;
  return (
    <svg viewBox="0 0 128 96" className={className} aria-hidden="true">
      <GemDefs id={uid} />
      <ellipse cx="64" cy="54" rx="52" ry="36" fill={`url(#${uid}_glow)`} />
      {/* Soft ground shadow */}
      <ellipse cx="64" cy="84" rx="40" ry="7" fill="rgba(2,6,23,0.6)" />

      {variant === 'handful' && (
        <>
          <FacetCrystal cx={46} cy={58} scale={0.74} rot={-22} gradId={uid} />
          <FacetCrystal cx={82} cy={60} scale={0.72} rot={24} gradId={uid} />
          <FacetCrystal cx={64} cy={49} scale={1.0} rot={-3} gradId={uid} />
        </>
      )}

      {variant === 'pouch' && (
        <>
          {/* Overflowing gems */}
          <FacetCrystal cx={48} cy={30} scale={0.62} rot={-24} gradId={uid} />
          <FacetCrystal cx={79} cy={31} scale={0.6} rot={22} gradId={uid} />
          <FacetCrystal cx={64} cy={25} scale={0.78} rot={0} gradId={uid} />
          {/* Velvet pouch body */}
          <path
            d="M42 40 C36 48 28 66 35 79 C42 87 86 87 93 79 C100 66 92 48 86 40 Z"
            fill={`url(#${uid}_pouch)`}
            stroke="#818cf8"
            strokeWidth="2"
          />
          {/* Pouch rim tie */}
          <rect x="40" y="37" width="48" height="8" rx="4" fill={`url(#${uid}_goldtrim)`} />
          <circle cx="64" cy="41" r="4.5" fill="#38bdf8" stroke="#fef08a" strokeWidth="1.5" />
          {/* Front gem emblem */}
          <polygon points="64,53 73,63 64,73 55,63" fill={`url(#${uid}_light)`} stroke="#e0f2fe" strokeWidth="1" />
        </>
      )}

      {variant === 'chest' && (
        <>
          {/* Bursting gems above chest */}
          <FacetCrystal cx={42} cy={34} scale={0.64} rot={-28} gradId={uid} />
          <FacetCrystal cx={64} cy={27} scale={0.86} rot={0} gradId={uid} />
          <FacetCrystal cx={86} cy={35} scale={0.66} rot={26} gradId={uid} />
          <FacetCrystal cx={54} cy={39} scale={0.58} rot={-12} gradId={uid} />
          <FacetCrystal cx={74} cy={40} scale={0.56} rot={14} gradId={uid} />
          {/* Chest lower box */}
          <rect x="26" y="47" width="76" height="36" rx="5" fill="#1e293b" stroke={`url(#${uid}_goldtrim)`} strokeWidth="3.5" />
          <rect x="29" y="50" width="70" height="8" fill="#0f172a" opacity="0.65" />
          {/* Metal bands */}
          <rect x="40" y="47" width="7" height="36" fill={`url(#${uid}_goldtrim)`} />
          <rect x="81" y="47" width="7" height="36" fill={`url(#${uid}_goldtrim)`} />
          {/* Lock plate */}
          <rect x="57" y="53" width="14" height="17" rx="3" fill={`url(#${uid}_goldtrim)`} stroke="#451a03" strokeWidth="1.5" />
          <circle cx="64" cy="61" r="3" fill="#38bdf8" />
          {/* Loose gems beside chest */}
          <FacetCrystal cx={21} cy={76} scale={0.34} rot={-36} gradId={uid} />
          <FacetCrystal cx={107} cy={76} scale={0.36} rot={32} gradId={uid} />
        </>
      )}

      {variant === 'mountain' && (
        <>
          <FacetCrystal cx={30} cy={52} scale={0.78} rot={-32} gradId={uid} />
          <FacetCrystal cx={98} cy={52} scale={0.78} rot={30} gradId={uid} />
          <FacetCrystal cx={46} cy={40} scale={0.96} rot={-16} gradId={uid} />
          <FacetCrystal cx={82} cy={40} scale={0.96} rot={16} gradId={uid} />
          <FacetCrystal cx={64} cy={30} scale={1.18} rot={0} gradId={uid} />
          <FacetCrystal cx={22} cy={70} scale={0.48} rot={-40} gradId={uid} />
          <FacetCrystal cx={106} cy={70} scale={0.48} rot={42} gradId={uid} />
          <FacetCrystal cx={45} cy={70} scale={0.56} rot={-8} gradId={uid} />
          <FacetCrystal cx={84} cy={70} scale={0.56} rot={10} gradId={uid} />
          <FacetCrystal cx={64} cy={66} scale={0.64} rot={-2} gradId={uid} />
          {/* Golden radiant halo stars */}
          <path d="M64 4 L66.5 11 L73.5 13.5 L66.5 16 L64 23 L61.5 16 L54.5 13.5 L61.5 11 Z" fill="#fef08a" />
          <path d="M24 22 L25.5 26 L29.5 27.5 L25.5 29 L24 33 L22.5 29 L18.5 27.5 L22.5 26 Z" fill="#e0f2fe" />
          <path d="M104 20 L105.5 24 L109.5 25.5 L105.5 27 L104 31 L102.5 27 L98.5 25.5 L102.5 24 Z" fill="#fde047" />
        </>
      )}

      {/* Twinkle glints */}
      <circle cx="38" cy="24" r="2.2" fill="#e0f2fe" />
      <circle cx="92" cy="22" r="2" fill="#ffffff" />
      <circle cx="64" cy="48" r="1.8" fill="#ffffff" />
    </svg>
  );
};

const Coin3D: React.FC<{ cx: number; cy: number; rx?: number; gradId: string }> = ({
  cx,
  cy,
  rx = 11,
  gradId,
}) => {
  const ry = rx * 0.44;
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <ellipse cx="0" cy="4" rx={rx} ry={ry} fill={`url(#${gradId}_edge)`} />
      <rect x={-rx} y="0" width={rx * 2} height="4" fill={`url(#${gradId}_edge)`} />
      <ellipse cx="0" cy="0" rx={rx} ry={ry} fill={`url(#${gradId}_face)`} stroke="#fef08a" strokeWidth="1" />
      <ellipse cx="0" cy="-0.4" rx={rx * 0.65} ry={ry * 0.6} fill="none" stroke="rgba(146,64,14,0.45)" strokeWidth="0.9" />
    </g>
  );
};

const GoldDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <radialGradient id={`${id}_face`} cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#fef9c3" />
      <stop offset="48%" stopColor="#facc15" />
      <stop offset="100%" stopColor="#d97706" />
    </radialGradient>
    <linearGradient id={`${id}_edge`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#92400e" />
      <stop offset="50%" stopColor="#f59e0b" />
      <stop offset="100%" stopColor="#78350f" />
    </linearGradient>
    <linearGradient id={`${id}_sack`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#b45309" />
      <stop offset="55%" stopColor="#78350f" />
      <stop offset="100%" stopColor="#451a03" />
    </linearGradient>
    <linearGradient id={`${id}_wood`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#92400e" />
      <stop offset="100%" stopColor="#451a03" />
    </linearGradient>
    <radialGradient id={`${id}_glow`} cx="50%" cy="56%" r="48%">
      <stop offset="0%" stopColor="rgba(250,204,21,0.52)" />
      <stop offset="70%" stopColor="rgba(245,158,11,0.12)" />
      <stop offset="100%" stopColor="rgba(245,158,11,0)" />
    </radialGradient>
  </defs>
);

export const GoldPackArt: React.FC<{
  variant: 'stack' | 'bag' | 'chest' | 'vault' | 'hoard';
} & ArtProps> = ({ variant, className = 'w-full h-24' }) => {
  const uid = `gold_${variant}`;
  return (
    <svg viewBox="0 0 128 96" className={className} aria-hidden="true">
      <GoldDefs id={uid} />
      <ellipse cx="64" cy="56" rx="52" ry="34" fill={`url(#${uid}_glow)`} />
      <ellipse cx="64" cy="84" rx="42" ry="7" fill="rgba(2,6,23,0.62)" />

      {variant === 'stack' && (
        <>
          <Coin3D cx={44} cy={74} gradId={uid} />
          <Coin3D cx={44} cy={69} gradId={uid} />
          <Coin3D cx={44} cy={64} gradId={uid} />
          <Coin3D cx={84} cy={75} gradId={uid} />
          <Coin3D cx={84} cy={70} gradId={uid} />
          <Coin3D cx={64} cy={76} rx={12} gradId={uid} />
          <Coin3D cx={64} cy={70} rx={12} gradId={uid} />
          <Coin3D cx={64} cy={64} rx={12} gradId={uid} />
          <Coin3D cx={64} cy={58} rx={12} gradId={uid} />
          <Coin3D cx={64} cy={52} rx={12} gradId={uid} />
          <Coin3D cx={54} cy={79} rx={8} gradId={uid} />
        </>
      )}

      {variant === 'bag' && (
        <>
          <path
            d="M46 28 C44 19 84 19 82 28 L76 37 C94 45 97 73 86 80 C76 85 52 85 42 80 C31 73 34 45 52 37 Z"
            fill={`url(#${uid}_sack)`}
            stroke="#fbbf24"
            strokeWidth="2"
          />
          <rect x="48" y="32" width="32" height="7" rx="3" fill="#facc15" />
          <circle cx="64" cy="58" r="11" fill="#facc15" stroke="#fef08a" strokeWidth="1.5" />
          <text x="64" y="62.5" textAnchor="middle" fill="#78350f" fontSize="12" fontWeight="900">G</text>
          {/* Scattered coins around bag */}
          <Coin3D cx={29} cy={76} rx={9} gradId={uid} />
          <Coin3D cx={38} cy={80} rx={8} gradId={uid} />
          <Coin3D cx={98} cy={77} rx={9} gradId={uid} />
          <Coin3D cx={92} cy={71} rx={8} gradId={uid} />
        </>
      )}

      {variant === 'chest' && (
        <>
          {/* Rear bag */}
          <path
            d="M32 32 C32 22 68 22 68 32 L62 40 C76 46 80 70 70 78 C60 82 40 82 30 78 C20 70 24 46 38 40 Z"
            fill={`url(#${uid}_sack)`}
            stroke="#f59e0b"
            strokeWidth="2"
          />
          {/* Overflowing coin mound beside bag */}
          <Coin3D cx={74} cy={76} rx={10} gradId={uid} />
          <Coin3D cx={74} cy={70} rx={10} gradId={uid} />
          <Coin3D cx={74} cy={64} rx={10} gradId={uid} />
          <Coin3D cx={74} cy={58} rx={10} gradId={uid} />
          <Coin3D cx={92} cy={77} rx={10} gradId={uid} />
          <Coin3D cx={92} cy={71} rx={10} gradId={uid} />
          <Coin3D cx={92} cy={65} rx={10} gradId={uid} />
          <Coin3D cx={54} cy={79} rx={9} gradId={uid} />
          <Coin3D cx={48} cy={73} rx={8} gradId={uid} />
          <Coin3D cx={104} cy={80} rx={8} gradId={uid} />
          <Coin3D cx={21} cy={78} rx={8} gradId={uid} />
          <rect x="34" y="34" width="32" height="6" rx="3" fill="#fde047" />
        </>
      )}

      {variant === 'vault' && (
        <>
          {/* Open wooden crate overflowing with gold */}
          <polygon points="24,42 104,42 98,80 30,80" fill={`url(#${uid}_wood)`} stroke="#facc15" strokeWidth="3" />
          <rect x="44" y="42" width="7" height="38" fill="#facc15" />
          <rect x="77" y="42" width="7" height="38" fill="#facc15" />
          <rect x="57" y="54" width="14" height="14" rx="2" fill="#facc15" stroke="#451a03" strokeWidth="1.5" />
          {/* Heaped coins peeking out the top */}
          <Coin3D cx={40} cy={41} rx={11} gradId={uid} />
          <Coin3D cx={58} cy={38} rx={11} gradId={uid} />
          <Coin3D cx={76} cy={39} rx={11} gradId={uid} />
          <Coin3D cx={90} cy={42} rx={10} gradId={uid} />
          <Coin3D cx={64} cy={31} rx={11} gradId={uid} />
          <Coin3D cx={49} cy={33} rx={10} gradId={uid} />
          {/* Spilled gold around base */}
          <Coin3D cx={18} cy={78} rx={9} gradId={uid} />
          <Coin3D cx={27} cy={82} rx={9} gradId={uid} />
          <Coin3D cx={109} cy={77} rx={9} gradId={uid} />
          <Coin3D cx={101} cy={82} rx={8} gradId={uid} />
        </>
      )}

      {variant === 'hoard' && (
        <>
          {/* Massive pyramid of gold & open royal chest */}
          <polygon points="22,40 106,40 100,80 28,80" fill={`url(#${uid}_wood)`} stroke="#fef08a" strokeWidth="3.5" />
          <rect x="42" y="40" width="8" height="40" fill="#fde047" />
          <rect x="78" y="40" width="8" height="40" fill="#fde047" />
          <rect x="56" y="52" width="16" height="16" rx="3" fill="#fde047" stroke="#78350f" strokeWidth="1.5" />
          <Coin3D cx={36} cy={38} rx={11} gradId={uid} />
          <Coin3D cx={54} cy={34} rx={11} gradId={uid} />
          <Coin3D cx={74} cy={34} rx={11} gradId={uid} />
          <Coin3D cx={92} cy={38} rx={11} gradId={uid} />
          <Coin3D cx={44} cy={27} rx={10} gradId={uid} />
          <Coin3D cx={64} cy={24} rx={12} gradId={uid} />
          <Coin3D cx={84} cy={28} rx={10} gradId={uid} />
          {/* Crown sparkle */}
          <path d="M64 2 L66.5 9 L73.5 11.5 L66.5 14 L64 21 L61.5 14 L54.5 11.5 L61.5 9 Z" fill="#fef08a" />
          {/* Abundant scattered gold coins on both sides */}
          <Coin3D cx={16} cy={79} rx={10} gradId={uid} />
          <Coin3D cx={16} cy={73} rx={10} gradId={uid} />
          <Coin3D cx={29} cy={83} rx={9} gradId={uid} />
          <Coin3D cx={112} cy={79} rx={10} gradId={uid} />
          <Coin3D cx={112} cy={73} rx={10} gradId={uid} />
          <Coin3D cx={99} cy={83} rx={9} gradId={uid} />
          <Coin3D cx={104} cy={76} rx={8} gradId={uid} />
        </>
      )}

      <circle cx="34" cy="22" r="2" fill="#fef9c3" />
      <circle cx="96" cy="20" r="2.2" fill="#fde047" />
    </svg>
  );
};

export const SpeedBoostArt: React.FC<{ tier: '2x' | '4x' } & ArtProps> = ({
  tier,
  className = 'w-20 h-20',
}) => {
  const is4x = tier === '4x';
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`sp_bg_${tier}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={is4x ? 'rgba(244,63,94,0.65)' : 'rgba(14,165,233,0.55)'} />
          <stop offset="100%" stopColor="rgba(15,23,42,0)" />
        </radialGradient>
        <linearGradient id={`sp_chev_${tier}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={is4x ? '#fef08a' : '#e0f2fe'} />
          <stop offset="50%" stopColor={is4x ? '#fb923c' : '#38bdf8'} />
          <stop offset="100%" stopColor={is4x ? '#e11d48' : '#0284c7'} />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="44" fill={`url(#sp_bg_${tier})`} />
      <circle
        cx="48"
        cy="48"
        r="34"
        fill="rgba(7,16,32,0.72)"
        stroke={is4x ? '#fbbf24' : '#38bdf8'}
        strokeWidth="3"
        strokeDasharray={is4x ? '12 5' : '8 6'}
      />
      {/* Motion chevrons */}
      <path d="M22 30 L42 48 L22 66" fill="none" stroke={`url(#sp_chev_${tier})`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40 30 L60 48 L40 66" fill="none" stroke={`url(#sp_chev_${tier})`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      {is4x && (
        <path d="M58 30 L78 48 L58 66" fill="none" stroke={`url(#sp_chev_${tier})`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      )}
      <text
        x="48"
        y="88"
        textAnchor="middle"
        fill={is4x ? '#fde047' : '#7dd3fc'}
        fontSize="14"
        fontWeight="900"
        letterSpacing="1"
      >
        {is4x ? 'X4' : 'X2'}
      </text>
    </svg>
  );
};
