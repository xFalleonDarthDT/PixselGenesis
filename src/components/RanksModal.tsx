import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { User } from 'firebase/auth';
import { Crown, Sparkles, Swords, X } from 'lucide-react';
import {
  LeaderboardEntry,
  LEADERBOARD_MAX_RANK,
  getLeaderboardCycleId,
  getLeaderboardSnapshot,
  isOwnerAdmin,
  loadCachedLeaderboardSnapshot,
  mergeLeaderboardWithBots,
} from '../services/leaderboard';
import { HeroSpriteKey, PlayerProfile } from '../types';
import { getCardMeta, getFrameMeta } from '../data/cosmeticsData';
import {
  LB_PIXEL_CROWN_CREST_256,
  LB_PIXEL_HALL_PODIUM_256,
  UI_CREST_MAP,
} from '../assets/sprites';
import { AvatarWithFrame, ProfileCardBanner } from './ProfileCosmetics';
import { HeroSprite, PixelSnowflake } from './PixelArt';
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
  // Hydrate synchronously from local cache so opening Leaderboard never flashes blank loading
  const [entries, setEntries] = useState<LeaderboardEntry[]>(() => {
    const cached = loadCachedLeaderboardSnapshot();
    return cached ? cached.entries.slice(0, LEADERBOARD_MAX_RANK) : [];
  });
  const [loading, setLoading] = useState<boolean>(() => {
    const cached = loadCachedLeaderboardSnapshot();
    return !(cached && cached.entries.length > 0);
  });
  const [loadedCycleId, setLoadedCycleId] = useState(() => {
    const cached = loadCachedLeaderboardSnapshot();
    return cached ? cached.cycleId : getLeaderboardCycleId(Date.now());
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [inspectedEntry, setInspectedEntry] = useState<LeaderboardEntry | null>(null);

  const loadSnapshot = async (forceRefresh = false) => {
    if (entries.length === 0) setLoading(true);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      const currentCycle = getLeaderboardCycleId(Date.now());
      if (currentCycle !== loadedCycleId) {
        loadSnapshot(true);
      }
    }, 15_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedCycleId]);

  const myUid = user?.uid ?? 'local_player';
  const myDisplayAvatarKey = profile.avatarHeroKey || featuredHeroKey;
  const lowerName = playerName.toLowerCase();
  const isExcludedOwner =
    isOwnerAdmin(user?.email) ||
    lowerName.includes('falleondarth') ||
    lowerName.includes('darthwaider') ||
    myUid === 'xdarthwaider';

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

  const mergedEntries = mergeLeaderboardWithBots(
    entries,
    isExcludedOwner ? null : currentPlayerEntry
  );

  const myIndex = mergedEntries.findIndex((entry) => entry.uid === myUid);
  const myRank = myIndex >= 0 ? myIndex + 1 : null;
  const firstEntry = mergedEntries[0] ?? null;
  const secondEntry = mergedEntries[1] ?? null;
  const thirdEntry = mergedEntries[2] ?? null;
  const tableEntries = mergedEntries.slice(3);

  const getDisplayPower = (entry: LeaderboardEntry): number =>
    entry.uid === myUid ? squadPower : entry.power;

  const getEntryCosmetics = (entry: LeaderboardEntry) => {
    const isMe = entry.uid === myUid;
    return {
      isMe,
      frameId: isMe ? profile.equippedFrameId : (entry.frameId ?? 'frame_none'),
      cardId: isMe ? profile.equippedCardId : (entry.cardId ?? 'card_default'),
      avatarType: isMe ? profile.avatarType : (entry.avatarType ?? 'hero'),
      avatarHeroKey: isMe ? myDisplayAvatarKey : entry.avatarHeroKey,
      avatarCustomDataUrl: isMe ? profile.avatarCustomDataUrl : entry.avatarCustomDataUrl,
    };
  };

  const renderPlayerCardRow = (
    entry: LeaderboardEntry,
    options: { rank?: number; isSelf?: boolean; rankLabel?: string }
  ) => {
    const cos = getEntryCosmetics(entry);
    const powerVal = formatCompactNumber(getDisplayPower(entry));
    const isDragon = cos.cardId === 'card_celestial_monarch';

    return (
      <div
        className={`relative w-full overflow-visible flex items-center gap-2 ${
          options.isSelf
            ? 'bg-[#201032]/72 border-2 border-[#f0bd4d] p-1.5 sm:p-2'
            : isDragon
            ? 'bg-[#1c0f28]/65 border-2 border-[#d99b38] p-1.5'
            : 'bg-[#1b102c]/72 border border-[#7c5c9e]/65 hover:border-[#e6b64d] p-1.5 transition-colors'
        }`}
      >
        {/* Crisp Rank Box for table rows */}
        {typeof options.rank === 'number' && (
          <div className="shrink-0 w-8 h-8 sm:w-9 sm:h-9 bg-[#120820] border-2 border-[#a87c2d] flex items-center justify-center font-pixel text-[9px] sm:text-[11px] text-amber-200 tabular-nums">
            {options.rank}
          </div>
        )}

        {/* REAL Equipped Profile Card Banner + Avatar Frame + Live Dragon Fire */}
        <div className="min-w-0 flex-1 overflow-visible">
          {options.isSelf && options.rankLabel && (
            <div className="flex items-center justify-between gap-2 mb-1 px-0.5">
              <span className="font-pixel text-[7.5px] sm:text-[8.5px] text-amber-300 leading-none truncate">
                {options.rankLabel}
              </span>
              <span className="inline-flex items-center gap-1 font-heading font-extrabold text-[11px] text-amber-200 tabular-nums bg-[#120820]/90 border border-[#d69e36] px-1.5 py-0.5 leading-none shrink-0">
                <Swords className="w-3 h-3 text-amber-300 shrink-0" />
                {powerVal}
              </span>
            </div>
          )}

          <ProfileCardBanner
            cardId={cos.cardId}
            frameId={cos.frameId}
            avatarType={cos.avatarType}
            avatarHeroKey={cos.avatarHeroKey}
            avatarCustomDataUrl={cos.avatarCustomDataUrl}
            displayName={entry.displayName}
            bio=""
            subtitle={`Волна ${Math.max(1, entry.bestWave)} · Ур.${entry.playerLevel}`}
            compact
            rightSlot={
              !options.isSelf ? (
                <div className="bg-[#120820]/92 border border-[#d69e36] px-1.5 py-0.5 sm:px-2 sm:py-1 flex items-center gap-1 font-heading font-extrabold text-[10px] sm:text-xs text-amber-200 tabular-nums shrink-0">
                  <Swords className="w-3 h-3 text-amber-300 shrink-0" />
                  <span>{powerVal}</span>
                </div>
              ) : undefined
            }
          />
        </div>
      </div>
    );
  };

  const renderPodiumChampion = (rank: 1 | 2 | 3, entry: LeaderboardEntry | null) => {
    const cos = entry ? getEntryCosmetics(entry) : null;
    const isDragon = cos?.cardId === 'card_celestial_monarch';
    const isVip = cos?.cardId === 'card_vip_emperor';

    const tier =
      rank === 1
        ? {
            posClass: 'left-1/2 -translate-x-1/2 bottom-[66%]',
            borderCls: 'border-[#ffd45c]',
            headerBg: 'bg-[#693f06] text-[#fff0b3]',
            plateBg: 'bg-[#211306]/95 border-[#ffd45c]',
            label: '#1',
            frameSize: 'sm' as const,
            avatarCls: 'w-12 h-12 sm:w-13 sm:h-13',
          }
        : rank === 2
        ? {
            posClass: 'left-[15%] sm:left-[16%] -translate-x-1/2 bottom-[51%]',
            borderCls: 'border-[#a7c6e8]',
            headerBg: 'bg-[#1f3959] text-[#dceeff]',
            plateBg: 'bg-[#121c30]/95 border-[#a7c6e8]',
            label: '#2',
            frameSize: 'xs' as const,
            avatarCls: 'w-10 h-10 sm:w-11 sm:h-11',
          }
        : {
            posClass: 'left-[85%] sm:left-[84%] -translate-x-1/2 bottom-[39%]',
            borderCls: 'border-[#e08f54]',
            headerBg: 'bg-[#57260f] text-[#ffddc4]',
            plateBg: 'bg-[#22110b]/95 border-[#e08f54]',
            label: '#3',
            frameSize: 'xs' as const,
            avatarCls: 'w-10 h-10 sm:w-11 sm:h-11',
          };

    const card = (
      <div
        data-rank-tier={rank}
        className="flex flex-col items-center gap-0.5 select-none"
      >
        {rank === 1 && (
          <Crown className="w-5 h-5 text-amber-300 fill-amber-400/70 -mb-1 relative z-30" />
        )}

        {/* Real Equipped Avatar & Frame on Podium (no double box when frame_none) */}
        <div className="relative flex items-center justify-center">
          {entry && cos ? (
            cos.frameId === 'frame_user_vip' ? (
              <div className="relative flex items-center justify-center">
                <AvatarWithFrame
                  avatarType={cos.avatarType}
                  avatarHeroKey={cos.avatarHeroKey}
                  avatarCustomDataUrl={cos.avatarCustomDataUrl}
                  frameId={cos.frameId}
                  name={entry.displayName}
                  size={tier.frameSize}
                />
                {isDragon && (
                  <img
                    src={UI_CREST_MAP.dragonEclipse256}
                    alt=""
                    aria-hidden="true"
                    loading="eager"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    className="absolute -right-2 -bottom-1.5 w-6 h-6 object-contain pixelated z-20 pointer-events-none"
                  />
                )}
              </div>
            ) : (
              <div
                className={`relative ${tier.avatarCls} bg-[#130a22]/92 border-2 ${tier.borderCls} p-0.5 flex items-center justify-center overflow-hidden`}
              >
                {cos.avatarType === 'blocked' ? (
                  <div className="w-full h-full bg-white flex items-center justify-center">
                    <span className="font-heading font-black text-slate-950 text-base">!</span>
                  </div>
                ) : cos.avatarType === 'custom' && cos.avatarCustomDataUrl ? (
                  <img
                    src={cos.avatarCustomDataUrl}
                    alt={entry.displayName}
                    loading="eager"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <HeroSprite
                    spriteKey={cos.avatarHeroKey}
                    name={entry.displayName}
                    size={rank === 1 ? 46 : 38}
                    className="w-full h-full object-contain pixelated"
                  />
                )}
                {isDragon && (
                  <img
                    src={UI_CREST_MAP.dragonEclipse256}
                    alt=""
                    aria-hidden="true"
                    loading="eager"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    className="absolute -right-1.5 -bottom-1.5 w-5 h-5 object-contain pixelated z-20 pointer-events-none"
                  />
                )}
              </div>
            )
          ) : (
            <div
              className={`relative ${tier.avatarCls} bg-[#140b24]/90 border-2 ${tier.borderCls} flex items-center justify-center`}
            >
              <span className="font-pixel text-[10px] text-amber-100/70">?</span>
            </div>
          )}

          <span
            className={`absolute -top-1.5 -left-1.5 z-30 px-1 py-[1px] font-pixel text-[6px] sm:text-[7px] leading-none border ${tier.borderCls} ${tier.headerBg}`}
          >
            {tier.label}
          </span>
        </div>

        {/* Crisp Royal Nameplate */}
        <div
          className={`min-w-[74px] sm:min-w-[88px] lg:min-w-[106px] max-w-[104px] sm:max-w-[122px] border-2 ${tier.plateBg} px-1.5 py-0.5 text-center`}
        >
          <div className="font-heading font-extrabold text-[9.5px] sm:text-[11px] text-white truncate leading-tight flex items-center justify-center gap-0.5">
            {(isDragon || isVip) && (
              <Crown className="w-2.5 h-2.5 text-amber-300 shrink-0" />
            )}
            <span className="truncate">{entry ? entry.displayName : 'Свободно'}</span>
          </div>
          {entry && (
            <div className="flex items-center justify-center gap-1 font-heading font-bold text-[8.5px] sm:text-[9.5px] text-amber-200 tabular-nums leading-tight">
              <Swords className="w-2.5 h-2.5 text-amber-300 shrink-0" />
              <span>{formatCompactNumber(getDisplayPower(entry))}</span>
            </div>
          )}
        </div>
      </div>
    );

    if (!entry) {
      return <div className={`absolute z-20 ${tier.posClass}`}>{card}</div>;
    }

    return (
      <button
        type="button"
        data-testid={`podium-card-${rank}`}
        onClick={() => {
          soundManager.playClick();
          setInspectedEntry(entry);
        }}
        aria-label={`Открыть профиль ${entry.displayName}`}
        className={`absolute z-20 ${tier.posClass} cursor-pointer transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300`}
      >
        {card}
      </button>
    );
  };

  return (
    <ScreenBackdrop theme="leaderboard" className="p-1 sm:p-2 lg:p-3 overflow-hidden flex flex-col">
      {/* Rich Royal Plum-Obsidian & Antique Gold Shell letting the Citadel Backdrop Shine Through */}
      <div className="relative flex-1 min-h-0 flex flex-col border-2 border-[#e0ab38] bg-[#160b26]/42 overflow-hidden">
        {/* Royal Crest Header — compact on phones so podium + table stay tall and readable */}
        <div className="relative shrink-0 px-2.5 sm:px-4 py-1 sm:py-1.5 lg:py-2 border-b-2 border-[#e0ab38] bg-gradient-to-r from-[#24113b]/92 via-[#331546]/90 to-[#24113b]/92 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src={LB_PIXEL_CROWN_CREST_256}
              alt="Зал Славы"
              loading="eager"
              decoding="sync"
              referrerPolicy="no-referrer"
              className="w-7 h-7 sm:w-9 sm:h-9 lg:w-11 lg:h-11 object-contain pixelated shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-heading font-extrabold text-sm sm:text-lg lg:text-2xl text-amber-200 tracking-tight truncate pixel-text-shadow leading-tight">
                Таблица лидеров
              </h2>
              <p className="hidden lg:block text-xs text-amber-100/80 truncate leading-tight">
                Зал Чемпионов · Сила и пройденная волна
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="bg-[#180a2b]/90 border-2 border-[#c8962e] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-bold text-amber-200 tabular-nums whitespace-nowrap">
              {myRank ? `Место: #${myRank}` : isExcludedOwner ? 'Вне рейтинга' : 'Рейтинг'}
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="mx-2 mt-1.5 text-[11px] sm:text-xs font-bold text-rose-100 bg-[#471625]/92 border-2 border-rose-400 px-2.5 py-1 shrink-0">
            {errorMsg}
          </div>
        )}

        {/* Balanced 2-Column Layout from 560px+ so ALL landscape phones stay crisp side-by-side */}
        <div className="flex-1 min-h-0 flex flex-col min-[560px]:grid min-[560px]:grid-cols-12 gap-1.5 sm:gap-2 lg:gap-2.5 p-1.5 sm:p-2 lg:p-2.5 overflow-hidden">
          {/* LEFT: Podium Stage + Self Card Banner */}
          <div className="min-[560px]:col-span-5 shrink-0 min-[560px]:shrink flex flex-col gap-1.5 min-h-0">
            <div
              data-testid="podium-stage-box"
              className="relative border-2 border-[#c8962e]/75 bg-[#120720]/35 flex flex-col items-center justify-end overflow-hidden flex-1 min-h-[108px]"
            >
              {loading && entries.length === 0 ? (
                <div className="m-auto flex flex-col items-center gap-2 text-amber-100">
                  <PixelSnowflake size={20} />
                  <span className="text-xs font-bold">Загрузка...</span>
                </div>
              ) : mergedEntries.length === 0 ? (
                <div className="m-auto text-center text-xs font-bold text-amber-100 bg-[#190c2c]/80 border border-[#c8962e] px-3 py-2 mx-2">
                  Пока нет записей в рейтинге. Войдите в Настройках!
                </div>
              ) : (
                <>
                  {/* Compact Phone Landscape Podium (zero overlap or clipping on short screens <=540px) */}
                  <div className="hidden [@media(max-height:540px)]:grid grid-cols-3 items-end gap-1.5 w-full h-full px-1.5 py-1">
                    {([2, 1, 3] as const).map((tierRank) => {
                      const entry =
                        tierRank === 1 ? firstEntry : tierRank === 2 ? secondEntry : thirdEntry;
                      const cos = entry ? getEntryCosmetics(entry) : null;
                      const barCls =
                        tierRank === 1
                          ? 'bg-gradient-to-b from-[#693f06] to-[#2c1904] border-[#ffd45c] h-[54px]'
                          : tierRank === 2
                          ? 'bg-gradient-to-b from-[#234366] to-[#112033] border-[#a7c6e8] h-[46px]'
                          : 'bg-gradient-to-b from-[#5d2a12] to-[#241108] border-[#e08f54] h-[42px]';
                      return (
                        <button
                          key={tierRank}
                          type="button"
                          disabled={!entry}
                          onClick={() => {
                            if (entry) {
                              soundManager.playClick();
                              setInspectedEntry(entry);
                            }
                          }}
                          className={`flex flex-col items-center justify-end gap-0.5 min-w-0 ${entry ? 'cursor-pointer' : 'cursor-default'}`}
                        >
                          <div className="relative shrink-0">
                            {tierRank === 1 && (
                              <Crown className="w-3 h-3 text-amber-300 fill-amber-400/80 mx-auto -mb-0.5" />
                            )}
                            <div
                              className={`w-8 h-8 bg-[#120820] border-2 flex items-center justify-center overflow-hidden ${
                                tierRank === 1
                                  ? 'border-[#ffd45c]'
                                  : tierRank === 2
                                  ? 'border-[#a7c6e8]'
                                  : 'border-[#e08f54]'
                              }`}
                            >
                              {entry && cos ? (
                                cos.avatarType === 'custom' && cos.avatarCustomDataUrl ? (
                                  <img
                                    src={cos.avatarCustomDataUrl}
                                    alt={entry.displayName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <HeroSprite
                                    spriteKey={cos.avatarHeroKey}
                                    name={entry.displayName}
                                    size={26}
                                    className="w-full h-full object-contain pixelated"
                                  />
                                )
                              ) : (
                                <span className="font-pixel text-[9px] text-amber-100/60">?</span>
                              )}
                            </div>
                          </div>
                          <div className={`w-full border-2 ${barCls} px-1 py-0.5 flex flex-col items-center justify-center text-center min-w-0`}>
                            <span className="font-pixel text-[6.5px] text-amber-200 leading-none">
                              #{tierRank}
                            </span>
                            <span className="font-heading font-extrabold text-[9.5px] text-white truncate w-full leading-tight mt-[1px]">
                              {entry ? entry.displayName : 'Свободно'}
                            </span>
                            {entry && (
                              <span className="font-heading font-bold text-[8.5px] text-amber-200 tabular-nums leading-none">
                                {formatCompactNumber(getDisplayPower(entry))}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Full 256x256 Pixel-Art Temple Podium for taller screens (>540px height) */}
                  <div className="[@media(max-height:540px)]:hidden relative h-full max-h-[280px] lg:max-h-[340px] max-w-full aspect-square -mb-1 sm:-mb-2">
                    <img
                      src={LB_PIXEL_HALL_PODIUM_256}
                      alt="Пьедестал чемпионов"
                      loading="eager"
                      decoding="sync"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain pixelated pointer-events-none select-none"
                    />
                    {renderPodiumChampion(2, secondEntry)}
                    {renderPodiumChampion(1, firstEntry)}
                    {renderPodiumChampion(3, thirdEntry)}
                  </div>
                </>
              )}
            </div>

            {/* Your Real Equipped Card Banner (compact on short phones so zero clipping!) */}
            <button
              type="button"
              data-testid="self-rank-bar"
              onClick={() => {
                if (onOpenProfile) {
                  soundManager.playClick();
                  onOpenProfile();
                }
              }}
              className="shrink-0 w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 overflow-visible"
              aria-label="Открыть ваш профиль"
            >
              {renderPlayerCardRow(currentPlayerEntry, {
                isSelf: true,
                rankLabel: isExcludedOwner
                  ? 'Вне рейтинга'
                  : `Ваш ранг: ${myRank ? `#${myRank}` : `>${LEADERBOARD_MAX_RANK}`}`,
              })}
            </button>
          </div>

          {/* RIGHT: Rich Royal Plum Table (#4..#300) displaying Players' Real Cards & Frames */}
          <div className="flex-1 min-[560px]:col-span-7 min-h-0 flex flex-col bg-[#160b28]/82 border-2 border-[#c8962e]/85 overflow-hidden">
            <div className="flex items-center justify-between px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gradient-to-r from-[#2c1545]/95 to-[#221036]/95 border-b-2 border-[#a87c2d] text-[11px] sm:text-xs font-heading font-extrabold text-amber-200 shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <span className="w-8 sm:w-9 text-center">#</span>
                <span>Игрок и карточка</span>
              </div>
              <span className="pr-1">Сила</span>
            </div>

            {loading && entries.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 text-amber-100">
                <PixelSnowflake size={20} />
                <span className="text-xs font-bold">Загрузка таблицы...</span>
              </div>
            ) : tableEntries.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center px-5 py-4 text-center gap-2">
                <img
                  src={LB_PIXEL_CROWN_CREST_256}
                  alt=""
                  aria-hidden="true"
                  loading="eager"
                  decoding="sync"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 object-contain pixelated opacity-80"
                />
                <span className="text-xs sm:text-sm font-heading font-extrabold text-amber-200">
                  Места с 4-го пока свободны
                </span>
                <span className="text-[11px] text-amber-100/75 max-w-xs leading-snug">
                  Прокачивайте отряд, экипируйте редкие карточки и рамки и занимайте трон Зала Чемпионов!
                </span>
              </div>
            ) : (
              <div
                data-testid="leaderboard-scroll-list"
                className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y p-2 space-y-2 tabular-nums"
              >
                {tableEntries.map((entry, idx) => {
                  const rank = idx + 4;
                  return (
                    <button
                      key={entry.uid}
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setInspectedEntry(entry);
                      }}
                      className="w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                    >
                      {renderPlayerCardRow(entry, { rank })}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Player Profile Inspect Modal */}
      {inspectedEntry &&
        createPortal(
          <div
            className="fixed inset-0 z-[99995] bg-black/90 flex items-center justify-center p-3 sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-label={`Профиль ${inspectedEntry.displayName}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setInspectedEntry(null);
            }}
          >
            <div className="bg-[#1b0f30] border-2 border-[#e0ab38] w-full max-w-lg lg:max-w-2xl max-h-[88dvh] overflow-y-auto p-3 sm:p-5 flex flex-col gap-3 text-slate-50 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between border-b-2 border-[#7c5c9e] pb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <h3 className="font-heading font-bold text-base sm:text-xl text-amber-100">
                    Карточка игрока
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedEntry(null)}
                  aria-label="Закрыть карточку игрока"
                  className="bg-[#2c194a] hover:bg-rose-600 border border-[#c8962e] p-1.5 text-slate-100 cursor-pointer transition-colors"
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
                avatarType={
                  inspectedEntry.uid === myUid ? profile.avatarType : (inspectedEntry.avatarType ?? 'hero')
                }
                avatarHeroKey={
                  inspectedEntry.uid === myUid ? myDisplayAvatarKey : inspectedEntry.avatarHeroKey
                }
                avatarCustomDataUrl={
                  inspectedEntry.uid === myUid
                    ? profile.avatarCustomDataUrl
                    : inspectedEntry.avatarCustomDataUrl
                }
                displayName={inspectedEntry.displayName}
                bio={inspectedEntry.bio ?? ''}
                subtitle={`Ур.${inspectedEntry.playerLevel} · Волна ${inspectedEntry.bestWave}`}
              />

              <div className="grid grid-cols-3 gap-2 text-center bg-[#120820] border-2 border-[#7c5c9e] p-2.5 tabular-nums">
                <div>
                  <div className="text-[10px] text-amber-100/70">Волна</div>
                  <div className="font-pixel text-xs sm:text-sm text-amber-300 mt-0.5">
                    {inspectedEntry.bestWave}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-amber-100/70">Сила отряда</div>
                  <div className="font-pixel text-xs sm:text-sm text-cyan-200 mt-0.5">
                    {formatCompactNumber(getDisplayPower(inspectedEntry))}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-amber-100/70">Уровень</div>
                  <div className="font-pixel text-xs sm:text-sm text-emerald-300 mt-0.5">
                    {inspectedEntry.playerLevel}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-200 bg-[#120820] border border-[#7c5c9e] p-2.5">
                <div>
                  <span className="text-amber-100/60 block text-[10px]">Рамка:</span>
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
                  <span className="text-amber-100/60 block text-[10px]">Карточка:</span>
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
          </div>,
          document.body
        )}
    </ScreenBackdrop>
  );
};
