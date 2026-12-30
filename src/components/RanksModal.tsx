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
            widthCls: 'w-[106px] sm:w-[132px] lg:w-[178px] xl:w-[198px]',
            glow: 'drop-shadow(0 0 18px rgba(251, 191, 36, 0.72))',
            textCls: 'text-amber-200',
            spriteSize: 82,
          }
        : rank === 2
        ? {
            img: LB_PODIUM_SILVER,
            aspect: '689 / 1186',
            hole: { left: '23%', top: '14.5%', width: '54%', height: '31%' },
            widthCls: 'w-[86px] sm:w-[108px] lg:w-[144px] xl:w-[158px]',
            glow: 'drop-shadow(0 0 14px rgba(147, 197, 253, 0.58))',
            textCls: 'text-sky-200',
            spriteSize: 66,
          }
        : {
            img: LB_PODIUM_BRONZE,
            aspect: '632 / 1174',
            hole: { left: '24%', top: '14.5%', width: '52%', height: '28%' },
            widthCls: 'w-[80px] sm:w-[102px] lg:w-[134px] xl:w-[148px]',
            glow: 'drop-shadow(0 0 14px rgba(251, 146, 60, 0.52))',
            textCls: 'text-orange-200',
            spriteSize: 62,
          };

    const inner = (
      <div className={`flex flex-col items-center ${cfg.widthCls} max-w-full`}>
        <div
          className={`relative w-full transition-transform ${entry ? 'group-hover:scale-[1.03]' : 'opacity-65'}`}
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

        {/* Crisp Name & Power Badge below pedestal */}
        {entry ? (
          <div className="mt-1 w-full bg-[#130b21]/92 border border-amber-400/55 px-1.5 py-0.5 text-center shadow-md">
            <div className="font-heading font-extrabold text-[10px] lg:text-xs text-white truncate leading-tight">
              {entry.displayName}
            </div>
            <div className={`font-pixel text-[7.5px] lg:text-[9px] tabular-nums flex items-center justify-center gap-0.5 ${cfg.textCls}`}>
              <Swords className="w-2.5 h-2.5 shrink-0" />
              <span>{formatCompactNumber(getDisplayPower(entry))}</span>
            </div>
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
        className="group cursor-pointer focus:outline-none"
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
            className="relative mx-auto w-[220px] sm:w-[270px] lg:w-[340px] shrink-0"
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
              <h2 className="font-heading font-extrabold text-xs sm:text-sm lg:text-xl text-amber-100 tracking-wide pixel-text-shadow whitespace-nowrap">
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
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-1.5 lg:gap-3 p-1.5 lg:p-3 overflow-hidden">
          {/* LEFT: TOP-3 Pixel-Art Podium + Your Rank Badge */}
          <div className="col-span-5 flex flex-col justify-between min-h-0 gap-1.5 lg:gap-2">
            {/* Podium Stage */}
            <div className="relative flex-1 min-h-0 flex items-end justify-center gap-1 sm:gap-2 lg:gap-3 px-0.5 pb-1 pt-2 overflow-hidden">
              {/* Golden Sunburst Halo behind #1 */}
              <div
                className="pointer-events-none absolute top-[4%] left-1/2 -translate-x-1/2 w-[170px] h-[170px] lg:w-[300px] lg:h-[300px] rounded-full opacity-80"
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
                  <div className="z-10 flex items-end justify-center min-w-0">
                    {renderPixelPedestal(2, secondEntry)}
                  </div>
                  <div className="z-20 flex items-end justify-center min-w-0 -mx-1">
                    {renderPixelPedestal(1, firstEntry)}
                  </div>
                  <div className="z-10 flex items-end justify-center min-w-0">
                    {renderPixelPedestal(3, thirdEntry)}
                  </div>
                </>
              )}
            </div>

            {/* Bottom-Left Ornate "Ваш ранг" Card */}
            <button
              type="button"
              onClick={() => {
                if (onOpenProfile) {
                  soundManager.playClick();
                  onOpenProfile();
                }
              }}
              className="shrink-0 w-full text-left bg-gradient-to-r from-[#2c1518]/96 via-[#1a0e22]/96 to-[#251314]/96 border-2 border-[#fbbf24] shadow-[0_0_18px_rgba(251,191,36,0.4),inset_0_0_10px_rgba(239,68,68,0.22)] px-2 lg:px-3.5 py-1.5 lg:py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:brightness-115 transition-all"
            >
              <div className="flex items-center gap-1.5 lg:gap-3 min-w-0">
                <Crown className="w-3.5 h-3.5 lg:w-5 lg:h-5 text-amber-300 shrink-0" />
                <AvatarWithFrame
                  avatarType={profile.avatarType}
                  avatarHeroKey={myDisplayAvatarKey}
                  avatarCustomDataUrl={profile.avatarCustomDataUrl}
                  frameId={profile.equippedFrameId}
                  name={playerName}
                  size="xs"
                />
                <div className="min-w-0">
                  <div className="text-[8px] lg:text-[11px] font-bold text-amber-200 leading-none">
                    Ваш ранг: <span className="font-pixel text-white">{myRank ? `#${myRank}` : `>${LEADERBOARD_MAX_RANK}`}</span>
                  </div>
                  <div className="font-heading font-extrabold text-xs lg:text-base text-white truncate mt-0.5 pixel-text-shadow">
                    {playerName}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 text-amber-200 font-pixel text-[9px] lg:text-xs shrink-0 tabular-nums">
                <Swords className="w-3 h-3 lg:w-4 lg:h-4 text-amber-300" />
                <span>{formatCompactNumber(squadPower)}</span>
              </div>
            </button>
          </div>

          {/* RIGHT: #4..#300 Dark Obsidian-Violet Ranking Table */}
          <div className="col-span-7 flex flex-col min-h-0 bg-[#120b20]/88 border-2 border-[#c28e2b] shadow-[inset_0_0_18px_rgba(0,0,0,0.65)] overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-12 items-center px-2 lg:px-4 py-1.5 lg:py-2.5 bg-gradient-to-r from-[#281229] via-[#1c0e26] to-[#281229] border-b-2 border-[#d99b26] text-[9px] lg:text-sm font-heading font-extrabold text-amber-200 shrink-0">
              <div className="col-span-2 text-center">#</div>
              <div className="col-span-6">Игрок</div>
              <div className="col-span-4 text-right pr-1">Сила</div>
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
              <div className="flex-1 overflow-y-auto divide-y divide-[#3b2950]/70 tabular-nums">
                {tableEntries.map((entry, idx) => {
                  const rank = idx + 4;
                  const isMe = entry.uid === myUid;
                  const entryFrameId = isMe ? profile.equippedFrameId : (entry.frameId ?? 'frame_none');
                  const entryCardId = isMe ? profile.equippedCardId : (entry.cardId ?? 'card_default');
                  const hasPremiumCard = entryCardId === 'card_vip_emperor' || entryCardId === 'card_celestial_monarch';

                  return (
                    <button
                      key={entry.uid}
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setInspectedEntry(entry);
                      }}
                      className={`w-full text-left grid grid-cols-12 items-center px-2 lg:px-4 py-1 lg:py-2 transition-colors cursor-pointer hover:bg-[#2d1845]/80 ${
                        isMe
                          ? 'bg-[#3d2912]/85 border-l-4 border-amber-300'
                          : hasPremiumCard
                          ? 'bg-[#2a1026]/85 border-l-4 border-fuchsia-400'
                          : idx % 2 === 0
                          ? 'bg-[#170e28]/78'
                          : 'bg-[#110a1f]/78'
                      }`}
                    >
                      <div className="col-span-2 text-center font-heading font-extrabold text-sm lg:text-lg text-amber-100">
                        {rank}
                      </div>
                      <div className="col-span-6 flex items-center gap-1.5 lg:gap-2.5 min-w-0">
                        <div className="w-7 h-7 lg:w-9 lg:h-9 rounded-full border-2 border-amber-300/80 bg-[#0d0917] overflow-hidden flex items-center justify-center shrink-0">
                          {(isMe ? profile.avatarType : entry.avatarType) === 'blocked' ? (
                            <div className="w-full h-full bg-white flex items-center justify-center text-slate-950 font-black text-xs">
                              !
                            </div>
                          ) : (isMe ? profile.avatarType : entry.avatarType) === 'custom' &&
                            (isMe ? profile.avatarCustomDataUrl : entry.avatarCustomDataUrl) ? (
                            <img
                              src={isMe ? profile.avatarCustomDataUrl : entry.avatarCustomDataUrl}
                              alt={entry.displayName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <HeroSprite
                              spriteKey={isMe ? myDisplayAvatarKey : entry.avatarHeroKey}
                              name={entry.displayName}
                              size={26}
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-heading font-bold text-xs lg:text-base text-white flex items-center gap-1 min-w-0 truncate">
                            {hasPremiumCard && <Crown className="w-3 h-3 text-amber-300 shrink-0" />}
                            <span className="truncate">{entry.displayName}</span>
                            {isMe && (
                              <span className="bg-amber-300 text-[#110b02] font-pixel text-[6px] px-1 py-0.5 shrink-0">
                                ВЫ
                              </span>
                            )}
                          </div>
                          {entryFrameId === 'frame_user_vip' && (
                            <span className="text-[7px] lg:text-[8px] font-pixel text-rose-300">VIP</span>
                          )}
                        </div>
                      </div>
                      <div className="col-span-4 flex items-center justify-end gap-1 lg:gap-1.5 pr-1 font-pixel text-[9px] lg:text-xs text-amber-100">
                        <Swords className="w-3 h-3 lg:w-4 lg:h-4 text-slate-200 shrink-0" />
                        <span>{formatCompactNumber(getDisplayPower(entry))}</span>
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
