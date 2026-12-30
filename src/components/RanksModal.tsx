import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Clock, Crown, Sparkles, Swords, X } from 'lucide-react';
import {
  LeaderboardEntry,
  LEADERBOARD_MAX_RANK,
  getLeaderboardCycleId,
  getLeaderboardSnapshot,
  getNextLeaderboardResetAt,
  mergeLeaderboardWithBots,
} from '../services/leaderboard';
import { HeroSpriteKey, PlayerProfile } from '../types';
import { getCardMeta, getFrameMeta } from '../data/cosmeticsData';
import {
  CARD_ART_MAP,
  LB_HEADER_BANNER,
  LB_PODIUM_BRONZE,
  LB_PODIUM_GOLD,
  LB_PODIUM_SILVER,
} from '../assets/sprites';
import { AvatarWithFrame, ProfileCardBanner } from './ProfileCosmetics';
import { PixelSnowflake, HeroSprite } from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';

interface RanksModalProps {
  user: User | null;
  playerName: string;
  playerLevel: number;
  bestWave: number;
  squadPower: number;
  featuredHeroKey: HeroSpriteKey;
  profile: PlayerProfile;
  onOpenProfile?: () => void;
}

function formatLeaderboardError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (lower.includes('quota')) {
    return 'Лимит запросов временно исчерпан. Таблица обновится автоматически.';
  }
  if (lower.includes('offline') || lower.includes('network') || lower.includes('unavailable')) {
    return 'Нет соединения с базой рейтинга. Проверьте интернет.';
  }
  return 'Не удалось загрузить таблицу лидеров. Она обновится автоматически.';
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export const RanksModal: React.FC<RanksModalProps> = ({
  user,
  playerName,
  playerLevel,
  bestWave,
  squadPower,
  featuredHeroKey,
  profile,
  onOpenProfile,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const [loadedCycleId, setLoadedCycleId] = useState(() => getLeaderboardCycleId(Date.now()));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [inspectedEntry, setInspectedEntry] = useState<LeaderboardEntry | null>(null);

  const loadSnapshot = async (forceRefresh = false) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const snap = await getLeaderboardSnapshot(forceRefresh);
      setEntries(snap.entries.slice(0, LEADERBOARD_MAX_RANK));
      setLoadedCycleId(snap.cycleId);
    } catch (err) {
      setErrorMsg(formatLeaderboardError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSnapshot(false);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      const ts = Date.now();
      setNow(ts);
      const currentCycle = getLeaderboardCycleId(ts);
      if (currentCycle !== loadedCycleId) {
        loadSnapshot(true);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [loadedCycleId]);

  const myUid = user?.uid ?? 'local_player';
  const myDisplayAvatarKey = profile.avatarHeroKey || featuredHeroKey;
  const currentPlayerEntry: LeaderboardEntry = {
    uid: myUid,
    displayName: playerName,
    bestWave: Math.max(1, bestWave),
    playerLevel,
    power: squadPower,
    avatarHeroKey: myDisplayAvatarKey,
    bio: profile.bio,
    avatarType: profile.avatarType,
    avatarCustomDataUrl: profile.avatarCustomDataUrl,
    frameId: profile.equippedFrameId,
    cardId: profile.equippedCardId,
  };
  const mergedEntries = mergeLeaderboardWithBots(entries, currentPlayerEntry);

  const nextResetMs = Math.max(0, getNextLeaderboardResetAt(now) - now);
  const myIndex = mergedEntries.findIndex((entry) => entry.uid === myUid);
  const myRank = myIndex >= 0 ? myIndex + 1 : null;
  const firstEntry = mergedEntries[0] ?? null;
  const secondEntry = mergedEntries[1] ?? null;
  const thirdEntry = mergedEntries[2] ?? null;
  const tableEntries = mergedEntries.slice(3);

  const getDisplayPower = (entry: LeaderboardEntry): number =>
    entry.uid === myUid ? squadPower : entry.power;

  const renderPodiumAvatarInner = (entry: LeaderboardEntry, sizeFallback: number) => {
    const isMe = entry.uid === myUid;
    const aType = isMe ? profile.avatarType : (entry.avatarType ?? 'hero');
    const aCustom = isMe ? profile.avatarCustomDataUrl : entry.avatarCustomDataUrl;
    const aHero = isMe ? myDisplayAvatarKey : entry.avatarHeroKey;
    if (aType === 'blocked') {
      return (
        <div className="w-full h-full bg-white flex items-center justify-center">
          <span className="font-heading font-black text-slate-950 text-lg">!</span>
        </div>
      );
    }
    if (aType === 'custom' && aCustom) {
      return <img src={aCustom} alt={entry.displayName} className="w-full h-full object-cover" />;
    }
    return (
      <HeroSprite
        spriteKey={aHero}
        name={entry.displayName}
        size={sizeFallback}
        className="w-full h-full object-contain pixelated"
      />
    );
  };

  const renderEntryCardBadge = (
    entry: LeaderboardEntry,
    options: {
      variant: 'podium' | 'row' | 'self';
      rankLabel?: string;
      powerTextCls?: string;
    }
  ) => {
    const isMe = entry.uid === myUid;
    const entryFrameId = isMe ? profile.equippedFrameId : (entry.frameId ?? 'frame_none');
    const entryCardId = isMe ? profile.equippedCardId : (entry.cardId ?? 'card_default');
    const aType = isMe ? profile.avatarType : (entry.avatarType ?? 'hero');
    const aHero = isMe ? myDisplayAvatarKey : entry.avatarHeroKey;
    const aCustom = isMe ? profile.avatarCustomDataUrl : entry.avatarCustomDataUrl;
    const isDragon = entryCardId === 'card_celestial_monarch';
    const isVip = entryCardId === 'card_vip_emperor';
    const powerVal = formatCompactNumber(getDisplayPower(entry));
    const isPodium = options.variant === 'podium';
    const isSelf = options.variant === 'self';

    if (isDragon) {
      return (
        <div className="relative w-full overflow-visible flex flex-col items-center">
          <div
            className={`relative w-full overflow-visible flex items-center ${
              isPodium ? 'justify-center' : isSelf ? 'max-w-[350px] lg:max-w-[430px] mx-auto py-0.5' : 'py-0.5'
            }`}
          >
            {/* Outer Pulsing Aura extending freely outside the card */}
            <div
              className={`pointer-events-none absolute ${
                options.variant === 'row' ? 'inset-x-0 -inset-y-[14%]' : '-inset-x-[4%] -inset-y-[18%]'
              } rounded-full animate-dragon-eclipse-aura z-0`}
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(217, 70, 239, 0.52) 0%, rgba(220, 38, 38, 0.36) 48%, rgba(245, 158, 11, 0.14) 72%, transparent 88%)',
                filter: isPodium ? 'blur(8px)' : 'blur(10px)',
              }}
              aria-hidden="true"
            />

            {/* Equipped Frame (VIP or none) overlapping the left edge cleanly */}
            <div
              className={`relative z-30 shrink-0 overflow-visible ${
                isPodium
                  ? '-mr-3 sm:-mr-3.5 lg:-mr-3.5 scale-[0.68] sm:scale-[0.72] lg:scale-[0.98] -my-2'
                  : '-mr-3 sm:-mr-3.5'
              }`}
            >
              <AvatarWithFrame
                avatarType={aType}
                avatarHeroKey={aHero}
                avatarCustomDataUrl={aCustom}
                frameId={entryFrameId}
                name={entry.displayName}
                size={isSelf ? 'sm' : 'xs'}
              />
            </div>

            {/* Frameless Dragon Chamber */}
            <div
              className={`relative flex-1 min-w-0 overflow-visible ${
                isPodium
                  ? 'h-[44px] sm:h-[48px] lg:h-[68px] xl:h-[74px]'
                  : isSelf
                  ? 'h-[62px] sm:h-[66px] lg:h-[78px]'
                  : 'h-[48px] lg:h-[56px]'
              }`}
            >
              <div
                className="absolute z-[2] overflow-hidden pointer-events-none dragon-eclipse-sweep"
                style={{
                  left: '1%',
                  right: isPodium ? '7%' : '9%',
                  top: '33%',
                  bottom: '26%',
                  background:
                    'linear-gradient(135deg, rgba(18,6,28,0.97) 0%, rgba(38,9,34,0.94) 50%, rgba(16,4,22,0.97) 100%)',
                }}
                aria-hidden="true"
              />
              <img
                src={CARD_ART_MAP.card_celestial_monarch}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-fill pixelated pointer-events-none select-none z-10 animate-dragon-eclipse-glow"
              />
              <div
                className="absolute -inset-x-[3%] -inset-y-[18%] z-[18] pointer-events-none overflow-visible"
                aria-hidden="true"
              >
                <span
                  className="dragon-spark absolute bottom-[22%] left-[18%] w-1 h-1 rounded-full bg-fuchsia-300 shadow-[0_0_5px_#e879f9]"
                  style={{ ['--ember-x' as string]: '-5px', animationDelay: '0s' }}
                />
                <span
                  className="dragon-spark absolute bottom-[22%] right-[18%] w-1 h-1 rounded-full bg-amber-200 shadow-[0_0_5px_#fbbf24]"
                  style={{ ['--ember-x' as string]: '6px', animationDelay: '0.9s' }}
                />
              </div>

              {/* Crisp solid typography centered inside chamber (no bg-clip-text smearing!) */}
              <div
                className={`absolute z-20 flex items-center min-w-0 ${
                  isPodium ? 'justify-center pl-2 pr-0.5' : 'justify-between gap-1.5 pl-4 sm:pl-5 pr-2'
                }`}
                style={{
                  left: '1%',
                  right: isPodium ? '7%' : '13%',
                  top: isSelf ? '35%' : '33%',
                  bottom: '27%',
                }}
              >
                <div className={`min-w-0 flex-1 flex flex-col justify-center w-full ${isPodium ? 'items-center' : ''}`}>
                  {isSelf && options.rankLabel && (
                    <div
                      className="text-[8.5px] lg:text-[10.5px] font-heading font-extrabold text-amber-200 leading-none truncate mb-0.5"
                      style={{ textShadow: '0 1px 2px #000, 0 0 4px #000' }}
                    >
                      {options.rankLabel}
                    </div>
                  )}
                  <div className={`flex items-center gap-1 min-w-0 ${isPodium ? 'justify-center w-full' : ''}`}>
                    {!isPodium && <Crown className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 text-amber-300 shrink-0" />}
                    <span
                      className={`font-heading font-extrabold text-white truncate leading-none ${
                        isPodium
                          ? 'text-[9.5px] sm:text-[10.5px] lg:text-[14px] xl:text-[15.5px]'
                          : isSelf
                          ? 'text-[11px] lg:text-[15px]'
                          : 'text-[10px] lg:text-sm'
                      }`}
                      style={{ textShadow: '0 1px 2px #000, 0 0 5px rgba(0,0,0,0.98)' }}
                    >
                      {entry.displayName}
                    </span>
                    {isMe && !isSelf && !isPodium && (
                      <span className="bg-amber-300 text-[#110b02] font-pixel text-[5.5px] px-1 py-0.2 shrink-0">
                        ВЫ
                      </span>
                    )}
                  </div>
                </div>
                {!isPodium && (
                  <div
                    className="flex items-center gap-1 font-heading font-extrabold text-[10px] lg:text-xs text-amber-100 shrink-0 tabular-nums"
                    style={{ textShadow: '0 1px 2px #000, 0 0 4px #000' }}
                  >
                    <Swords className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 text-amber-300 shrink-0" />
                    <span>{powerVal}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Crisp separate Power pill beneath podium nameplate so nickname never collides with ornate edges */}
          {isPodium && (
            <div
              className={`relative z-30 -mt-1.5 inline-flex items-center gap-1 px-2 py-[2px] bg-[#12081c]/95 border border-amber-400/80 shadow-[0_2px_6px_rgba(0,0,0,0.9)] font-heading font-extrabold text-[9px] sm:text-[9.5px] lg:text-[11.5px] tabular-nums leading-none ${
                options.powerTextCls ?? 'text-amber-200'
              }`}
            >
              <Swords className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-amber-300 shrink-0" />
              <span>{powerVal}</span>
            </div>
          )}
        </div>
      );
    }

    if (isVip) {
      return (
        <div className="relative w-full overflow-visible flex flex-col items-center">
          <div className="relative w-full overflow-visible flex items-center py-0.5">
            {/* Equipped Frame overlapping cleanly on the left */}
            <div
              className={`relative z-30 shrink-0 overflow-visible ${
                isPodium
                  ? '-mr-3 sm:-mr-3.5 lg:-mr-3.5 scale-[0.68] sm:scale-[0.72] lg:scale-[0.98] -my-2'
                  : '-mr-3 sm:-mr-3.5'
              }`}
            >
              <AvatarWithFrame
                avatarType={aType}
                avatarHeroKey={aHero}
                avatarCustomDataUrl={aCustom}
                frameId={entryFrameId}
                name={entry.displayName}
                size={isSelf ? 'sm' : 'xs'}
              />
            </div>

            <div
              className={`relative flex-1 min-w-0 overflow-hidden border border-amber-400/90 shadow-[0_0_12px_rgba(239,68,68,0.45)] iridescent-sweep flex items-center justify-between gap-1.5 ${
                isPodium
                  ? 'pl-2.5 pr-1 py-1.5 lg:py-2 min-h-[34px] lg:min-h-[44px]'
                  : 'pl-5 pr-2.5 py-1.5 lg:py-2'
              }`}
              style={{ backgroundColor: '#120a18' }}
            >
              <img
                src={CARD_ART_MAP.card_vip_emperor}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none select-none"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(8,9,15,0.84) 0%, rgba(12,14,24,0.52) 60%, rgba(8,9,15,0.86) 100%)',
                }}
              />
              <div className={`relative z-10 min-w-0 flex-1 leading-tight ${isPodium ? 'text-center' : ''}`}>
                {isSelf && options.rankLabel && (
                  <div className="text-[9px] lg:text-[11px] font-heading font-extrabold text-amber-200 leading-none truncate mb-0.5">
                    {options.rankLabel}
                  </div>
                )}
                <div className={`flex items-center gap-1 min-w-0 ${isPodium ? 'justify-center' : ''}`}>
                  {!isPodium && <Crown className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-amber-300 shrink-0" />}
                  <span
                    className={`font-heading font-extrabold text-white truncate leading-none ${
                      isPodium
                        ? 'text-[9.5px] sm:text-[10.5px] lg:text-[14px] xl:text-[15.5px]'
                        : 'text-[11px] lg:text-sm'
                    }`}
                    style={{ textShadow: '0 1px 2px #000, 0 0 4px #000' }}
                  >
                    {entry.displayName}
                  </span>
                  {isMe && !isSelf && !isPodium && (
                    <span className="bg-amber-300 text-[#110b02] font-pixel text-[5.5px] px-1 py-0.2 shrink-0">
                      ВЫ
                    </span>
                  )}
                </div>
              </div>
              {!isPodium && (
                <div className="relative z-10 flex items-center gap-1 font-heading font-extrabold text-[10px] lg:text-xs text-amber-100 shrink-0 tabular-nums">
                  <Swords className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 text-amber-300 shrink-0" />
                  <span>{powerVal}</span>
                </div>
              )}
            </div>
          </div>

          {isPodium && (
            <div
              className={`relative z-30 -mt-1 inline-flex items-center gap-1 px-2 py-[2px] bg-[#12081c]/95 border border-amber-400/80 shadow-[0_2px_6px_rgba(0,0,0,0.9)] font-heading font-extrabold text-[9px] sm:text-[9.5px] lg:text-[11.5px] tabular-nums leading-none ${
                options.powerTextCls ?? 'text-amber-200'
              }`}
            >
              <Swords className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-amber-300 shrink-0" />
              <span>{powerVal}</span>
            </div>
          )}
        </div>
      );
    }

    // Default Card — STILL displays equipped Frame (VIP wings/crown/chains overflow freely!)
    return (
      <div className="relative w-full overflow-visible flex flex-col items-center">
        <div
          className={`relative w-full overflow-visible flex items-center ${
            isSelf
              ? 'bg-gradient-to-r from-[#2c1518]/96 via-[#1a0e22]/96 to-[#251314]/96 border-2 border-[#fbbf24] shadow-[0_0_14px_rgba(251,191,36,0.35)] px-2 lg:px-3 py-1 lg:py-1.5 gap-1.5'
              : isPodium
              ? 'bg-[#130b21]/94 border border-amber-400/55 pl-0.5 pr-1 py-1 lg:py-1.5 gap-0.5 min-h-[34px] lg:min-h-[44px]'
              : isMe
              ? 'bg-[#3d2912]/85 border-l-4 border-amber-300 px-2 lg:px-3 py-1 lg:py-1.5 gap-1.5'
              : 'bg-[#170e28]/78 border border-[#3b2950]/55 px-2 lg:px-3 py-1 lg:py-1.5 gap-1.5'
          }`}
        >
          <div
            className={`relative z-20 shrink-0 overflow-visible ${
              isPodium ? 'scale-[0.68] sm:scale-[0.72] lg:scale-[0.94] -my-2 -mx-1.5' : ''
            }`}
          >
            <AvatarWithFrame
              avatarType={aType}
              avatarHeroKey={aHero}
              avatarCustomDataUrl={aCustom}
              frameId={entryFrameId}
              name={entry.displayName}
              size={isSelf ? 'sm' : 'xs'}
            />
          </div>
          <div className={`min-w-0 flex-1 leading-tight ${isPodium ? 'text-center' : ''}`}>
            {isSelf && options.rankLabel && (
              <div className="text-[9px] lg:text-[11px] font-bold text-amber-200 leading-none truncate">
                {options.rankLabel}
              </div>
            )}
            <div className={`flex items-center gap-1 min-w-0 ${isPodium ? 'justify-center' : ''}`}>
              {isSelf && <Crown className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-amber-300 shrink-0" />}
              <span
                className={`font-heading font-extrabold text-white truncate leading-none ${
                  isPodium
                    ? 'text-[9.5px] sm:text-[10.5px] lg:text-[14px] xl:text-[15.5px]'
                    : isSelf
                    ? 'text-xs lg:text-base'
                    : 'text-[11px] lg:text-sm'
                }`}
                style={{ textShadow: '0 1px 2px #000' }}
              >
                {entry.displayName}
              </span>
              {isMe && !isSelf && !isPodium && (
                <span className="bg-amber-300 text-[#110b02] font-pixel text-[5.5px] px-1 py-0.2 shrink-0">
                  ВЫ
                </span>
              )}
            </div>
          </div>
          {!isPodium && (
            <div className="flex items-center gap-1 font-heading font-extrabold text-[10px] lg:text-xs text-amber-100 shrink-0 tabular-nums">
              <Swords className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 text-slate-200 shrink-0" />
              <span>{powerVal}</span>
            </div>
          )}
        </div>

        {isPodium && (
          <div
            className={`relative z-30 -mt-1 inline-flex items-center gap-1 px-2 py-[2px] bg-[#12081c]/95 border border-amber-400/70 shadow-[0_2px_6px_rgba(0,0,0,0.9)] font-heading font-extrabold text-[9px] sm:text-[9.5px] lg:text-[11.5px] tabular-nums leading-none ${
              options.powerTextCls ?? 'text-amber-200'
            }`}
          >
            <Swords className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-amber-300 shrink-0" />
            <span>{powerVal}</span>
          </div>
        )}
      </div>
    );
  };

  const renderPixelPedestal = (
    rank: 1 | 2 | 3,
    entry: LeaderboardEntry | null
  ) => {
    const cfg =
      rank === 1
        ? {
            img: LB_PODIUM_GOLD,
            aspect: '664 / 1128',
            hole: { left: '32%', top: '20.5%', width: '36%', height: '21%' },
            widthCls: 'w-[144px] sm:w-[152px] lg:w-[224px] xl:w-[250px]',
            pedestalWidthCls: 'w-[54%] sm:w-[56%] lg:w-[90%]',
            glow: 'drop-shadow(0 0 18px rgba(251, 191, 36, 0.75))',
            textCls: 'text-amber-200',
            spriteSize: 102,
          }
        : rank === 2
        ? {
            img: LB_PODIUM_SILVER,
            aspect: '689 / 1186',
            hole: { left: '23%', top: '14.5%', width: '54%', height: '31%' },
            widthCls: 'w-[130px] sm:w-[138px] lg:w-[196px] xl:w-[218px]',
            pedestalWidthCls: 'w-[52%] sm:w-[54%] lg:w-[86%]',
            glow: 'drop-shadow(0 0 14px rgba(147, 197, 253, 0.6))',
            textCls: 'text-sky-200',
            spriteSize: 82,
          }
        : {
            img: LB_PODIUM_BRONZE,
            aspect: '632 / 1174',
            hole: { left: '24%', top: '14.5%', width: '52%', height: '28%' },
            widthCls: 'w-[126px] sm:w-[134px] lg:w-[192px] xl:w-[214px]',
            pedestalWidthCls: 'w-[48%] sm:w-[50%] lg:w-[80%]',
            glow: 'drop-shadow(0 0 14px rgba(251, 146, 60, 0.54))',
            textCls: 'text-orange-200',
            spriteSize: 78,
          };

    const inner = (
      <div className={`flex flex-col items-center overflow-visible ${cfg.widthCls} max-w-full`}>
        <div
          className={`relative ${cfg.pedestalWidthCls} transition-transform ${entry ? 'group-hover:scale-[1.03]' : 'opacity-65'}`}
          style={{ aspectRatio: cfg.aspect, filter: cfg.glow }}
        >
          {/* Hollow Frame Avatar Slot aligned mathematically behind pixel-art pedestal */}
          <div
            className="absolute z-[2] bg-[#0b0718] overflow-hidden flex items-center justify-center"
            style={cfg.hole}
          >
            {entry ? (
              renderPodiumAvatarInner(entry, cfg.spriteSize)
            ) : (
              <span className="font-pixel text-[10px] lg:text-xs text-slate-500">?</span>
            )}
          </div>

          {/* 128x128 Pixel-Art Ornate Pedestal & Crowned Frame (true alpha PNG — zero black boxes!) */}
          <img
            src={cfg.img}
            alt={`Подиум #${rank}`}
            className="absolute inset-0 w-full h-full object-contain pixelated pointer-events-none select-none z-10"
          />
        </div>

        {/* Equipped Card + Equipped Frame Nameplate below pedestal (wider to prevent nickname crowding!) */}
        {entry ? (
          <div className="mt-1 w-[140%] -ml-[20%] sm:w-[150%] sm:-ml-[25%] lg:w-[160%] lg:-ml-[30%] overflow-visible relative z-20">
            {renderEntryCardBadge(entry, {
              variant: 'podium',
              powerTextCls: cfg.textCls,
            })}
          </div>
        ) : (
          <div className="mt-1 w-full bg-[#130b21]/60 border border-slate-600/40 px-1 py-0.5 text-center text-[8px] lg:text-[10px] text-slate-400 font-bold">
            Свободно
          </div>
        )}
      </div>
    );

    if (!entry) return inner;
    return (
      <button
        type="button"
        onClick={() => {
          soundManager.playClick();
          setInspectedEntry(entry);
        }}
        className="group cursor-pointer focus:outline-none overflow-visible"
        aria-label={`Открыть профиль ${entry.displayName}`}
      >
        {inner}
      </button>
    );
  };

  return (
    <ScreenBackdrop theme="leaderboard" className="p-1 lg:p-3 overflow-hidden flex flex-col">
      {/* Outer Ornate Crimson-Gold Framed Leaderboard Shell */}
      <div className="relative flex-1 min-h-0 flex flex-col border-[3px] border-[#d99b26] bg-[#0c0718]/78 shadow-[inset_0_0_0_2px_rgba(254,240,138,0.4),0_0_28px_rgba(139,92,246,0.35)] overflow-hidden">
        {/* Ornate Winged Crimson-Gold Pixel-Art Crown Header */}
        <div className="relative shrink-0 pt-0.5 pb-1 lg:pt-1 lg:pb-1.5 px-2 lg:px-4 flex items-center justify-between gap-2 border-b border-amber-400/45 bg-gradient-to-b from-[#230614]/92 via-[#150618]/80 to-transparent">
          <div className="hidden sm:flex items-center gap-1.5 text-[9px] lg:text-[11px] font-pixel text-amber-200/90 tabular-nums shrink-0 bg-[#180a20]/85 border border-amber-400/40 px-2 py-1">
            <Clock className="w-3 h-3 text-amber-300" />
            <span>{formatCountdown(nextResetMs)}</span>
          </div>

          {/* 128x128 Winged Velvet Banner with Crown */}
          <div
            className="relative mx-auto w-[190px] sm:w-[215px] lg:w-[320px] shrink-0"
            style={{
              aspectRatio: '1346 / 474',
              filter: 'drop-shadow(0 4px 12px rgba(245, 158, 11, 0.45))',
            }}
          >
            <img
              src={LB_HEADER_BANNER}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-contain pixelated pointer-events-none select-none"
            />
            <div
              className="absolute inset-x-[23%] top-[44%] bottom-[22%] flex items-center justify-center pointer-events-none"
            >
              <h2 className="font-heading font-extrabold text-[11px] sm:text-xs lg:text-xl text-amber-100 tracking-wide pixel-text-shadow whitespace-nowrap">
                Таблица лидеров
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="sm:hidden text-[8px] font-pixel text-amber-200 tabular-nums">
              {formatCountdown(nextResetMs)}
            </span>
            <span className="hidden lg:inline-flex items-center gap-1 text-[10px] font-pixel text-amber-200 bg-[#1a0f24]/90 border border-amber-400/70 px-2.5 py-1">
              ТОП-{LEADERBOARD_MAX_RANK}
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="mx-2 mt-1 text-[10px] font-bold text-rose-100 bg-[#471625]/95 border border-rose-400 px-2 py-1 shrink-0">
            {errorMsg}
          </div>
        )}

        {/* Main 2-Column Podium (Left) + Ranked Table (Right) */}
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-1.5 lg:gap-3 p-1.5 lg:p-3 overflow-visible">
          {/* LEFT: TOP-3 Pixel-Art Podium + Your Rank Badge */}
          <div className="col-span-7 flex flex-col justify-between min-h-0 gap-1.5 lg:gap-3 overflow-visible">
            {/* Podium Stage */}
            <div className="relative flex-1 min-h-0 flex items-end justify-center gap-1 sm:gap-1.5 lg:gap-2.5 px-1 pb-1.5 lg:pb-2 pt-1 overflow-visible">
              {/* Golden Sunburst Halo behind #1 */}
              <div
                className="pointer-events-none absolute top-[4%] left-1/2 -translate-x-1/2 w-[170px] h-[170px] lg:w-[320px] lg:h-[320px] rounded-full opacity-85"
                style={{
                  background:
                    'radial-gradient(circle, rgba(254,240,138,0.72) 0%, rgba(251,191,36,0.28) 38%, rgba(217,119,6,0.08) 62%, transparent 75%)',
                }}
              />

              {loading ? (
                <div className="my-auto flex flex-col items-center gap-2 text-amber-100">
                  <PixelSnowflake size={22} />
                  <span className="text-[10px] lg:text-xs font-bold">Загрузка...</span>
                </div>
              ) : mergedEntries.length === 0 ? (
                <div className="my-auto text-center text-xs lg:text-sm font-bold text-amber-100/90 px-2">
                  Пока нет записей в рейтинге. Войдите в Настройках!
                </div>
              ) : (
                <>
                  <div className="z-10 flex items-end justify-center min-w-0 overflow-visible">
                    {renderPixelPedestal(2, secondEntry)}
                  </div>
                  <div className="z-30 flex items-end justify-center min-w-0 overflow-visible">
                    {renderPixelPedestal(1, firstEntry)}
                  </div>
                  <div className="z-20 flex items-end justify-center min-w-0 overflow-visible">
                    {renderPixelPedestal(3, thirdEntry)}
                  </div>
                </>
              )}
            </div>

            {/* Bottom-Left "Ваш ранг" with REAL Equipped Card + Equipped Frame (overflow-visible!) */}
            <button
              type="button"
              onClick={() => {
                if (onOpenProfile) {
                  soundManager.playClick();
                  onOpenProfile();
                }
              }}
              className="shrink-0 w-full text-left overflow-visible cursor-pointer hover:brightness-110 transition-all relative z-30"
              aria-label="Открыть ваш профиль"
            >
              {renderEntryCardBadge(currentPlayerEntry, {
                variant: 'self',
                rankLabel: `Ваш ранг: ${myRank ? `#${myRank}` : `>${LEADERBOARD_MAX_RANK}`}`,
              })}
            </button>
          </div>

          {/* RIGHT: #4..#300 Dark Obsidian-Violet Ranking Table */}
          <div className="col-span-5 flex flex-col min-h-0 bg-[#120b20]/88 border-2 border-[#c28e2b] shadow-[inset_0_0_18px_rgba(0,0,0,0.65)] overflow-hidden">
            {/* Table Header */}
            <div className="flex items-center gap-1.5 lg:gap-2.5 px-2 lg:px-3 py-1.5 lg:py-2.5 bg-gradient-to-r from-[#281229] via-[#1c0e26] to-[#281229] border-b-2 border-[#d99b26] text-[9px] lg:text-sm font-heading font-extrabold text-amber-200 shrink-0">
              <div className="w-7 lg:w-9 text-center shrink-0">#</div>
              <div className="flex-1">Игрок</div>
              <div className="text-right pr-2 shrink-0">Сила</div>
            </div>

            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 text-slate-200">
                <PixelSnowflake size={20} />
                <span className="text-xs font-bold">Загрузка таблицы...</span>
              </div>
            ) : tableEntries.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center px-3 text-center gap-1 text-slate-300">
                <span className="text-xs lg:text-sm font-bold text-amber-200/90">
                  Места с 4-го пока свободны
                </span>
                <span className="text-[10px] lg:text-xs text-slate-400">
                  Прокачивайте отряд и врывайтесь в таблицу лидеров!
                </span>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto overflow-x-hidden px-2 lg:px-3.5 py-2 space-y-1.5 lg:space-y-2 tabular-nums">
                {tableEntries.map((entry, idx) => {
                  const rank = idx + 4;
                  const isMe = entry.uid === myUid;
                  const entryCardId = isMe ? profile.equippedCardId : (entry.cardId ?? 'card_default');
                  const isDragon = entryCardId === 'card_celestial_monarch';

                  return (
                    <button
                      key={entry.uid}
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setInspectedEntry(entry);
                      }}
                      className={`w-full text-left flex items-center gap-1.5 lg:gap-2.5 overflow-visible transition-transform hover:scale-[1.01] cursor-pointer ${
                        isDragon ? 'py-1 relative z-10' : ''
                      }`}
                    >
                      <div className="w-7 lg:w-9 shrink-0 text-center font-heading font-extrabold text-xs lg:text-lg text-amber-100">
                        {rank}
                      </div>
                      <div className="flex-1 min-w-0 overflow-visible">
                        {renderEntryCardBadge(entry, { variant: 'row' })}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Player Profile Inspect Modal */}
      {inspectedEntry && (
        <div
          className="fixed inset-0 z-[210] bg-black/85 flex items-center justify-center p-2 lg:p-3"
          role="dialog"
          aria-modal="true"
          aria-label={`Профиль ${inspectedEntry.displayName}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectedEntry(null);
          }}
        >
          <div className="frost-panel bg-[#13101f] border-amber-400/80 w-full max-w-lg lg:max-w-2xl p-2.5 lg:p-5 flex flex-col gap-2.5 lg:gap-3.5 text-slate-50">
            <div className="flex items-center justify-between border-b border-[#3d3154] pb-1.5 lg:pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <h3 className="font-heading font-bold text-sm lg:text-xl text-white">
                  Карточка игрока
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedEntry(null)}
                aria-label="Закрыть карточку игрока"
                className="frost-btn bg-[#25213b] p-1 text-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ProfileCardBanner
              cardId={
                inspectedEntry.uid === myUid
                  ? profile.equippedCardId
                  : (inspectedEntry.cardId ?? 'card_default')
              }
              frameId={
                inspectedEntry.uid === myUid
                  ? profile.equippedFrameId
                  : (inspectedEntry.frameId ?? 'frame_none')
              }
              avatarType={inspectedEntry.uid === myUid ? profile.avatarType : (inspectedEntry.avatarType ?? 'hero')}
              avatarHeroKey={inspectedEntry.uid === myUid ? myDisplayAvatarKey : inspectedEntry.avatarHeroKey}
              avatarCustomDataUrl={inspectedEntry.uid === myUid ? profile.avatarCustomDataUrl : inspectedEntry.avatarCustomDataUrl}
              displayName={inspectedEntry.displayName}
              bio={inspectedEntry.bio ?? ''}
              subtitle={`Ур.${inspectedEntry.playerLevel} · Волна ${inspectedEntry.bestWave}`}
            />

            <div className="grid grid-cols-3 gap-2 text-center bg-[#0c0916] border-2 border-[#3d3154] p-2 lg:p-2.5 tabular-nums">
              <div>
                <div className="text-[9px] lg:text-[10px] text-slate-300">Волна</div>
                <div className="font-pixel text-xs lg:text-sm text-amber-300 mt-0.5">{inspectedEntry.bestWave}</div>
              </div>
              <div>
                <div className="text-[9px] lg:text-[10px] text-slate-300">Сила отряда</div>
                <div className="font-pixel text-xs lg:text-sm text-cyan-200 mt-0.5">
                  {formatCompactNumber(getDisplayPower(inspectedEntry))}
                </div>
              </div>
              <div>
                <div className="text-[9px] lg:text-[10px] text-slate-300">Уровень</div>
                <div className="font-pixel text-xs lg:text-sm text-emerald-300 mt-0.5">
                  {inspectedEntry.playerLevel}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-200 bg-[#0c0916]/85 border border-[#32294a] p-2">
              <div>
                <span className="text-slate-400 block">Рамка:</span>
                <span className="font-bold text-white">
                  {
                    getFrameMeta(
                      inspectedEntry.uid === myUid
                        ? profile.equippedFrameId
                        : inspectedEntry.frameId
                    ).name
                  }
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Карточка:</span>
                <span className="font-bold text-white">
                  {
                    getCardMeta(
                      inspectedEntry.uid === myUid
                        ? profile.equippedCardId
                        : inspectedEntry.cardId
                    ).name
                  }
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </ScreenBackdrop>
  );
};
