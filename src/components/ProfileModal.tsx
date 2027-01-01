import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Upload, Check, Lock, Sparkles, User as UserIcon, Frame, CreditCard, Swords, Shield, Star } from 'lucide-react';
import {
  FrameId,
  Hero,
  HeroSpriteKey,
  PlayerProfile,
  ProfileCardId,
} from '../types';
import {
  PROFILE_CARDS,
  PROFILE_FRAMES,
  sanitizeBio,
} from '../data/cosmeticsData';
import { BG_PROFILE_SANCTUARY, UI_CREST_MAP } from '../assets/sprites';
import { processAndGuardAvatarFile } from '../utils/avatarGuard';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import { AvatarWithFrame, ProfileCardBanner } from './ProfileCosmetics';
import { PixelDiamond, PixelRuby } from './PixelArt';

interface ProfileModalProps {
  playerName: string;
  playerLevel: number;
  bestWave: number;
  squadPower: number;
  diamonds: number;
  rubies: number;
  heroes?: Hero[];
  profile: PlayerProfile;
  onUpdatePlayerName: (name: string) => void;
  onUpdateBio: (bio: string) => void;
  onSelectHeroAvatar?: (heroKey: HeroSpriteKey) => void;
  onApplyCustomAvatar: (blocked: boolean, dataUrl: string) => void;
  onUnlockOrEquipFrame: (frameId: FrameId) => string | null;
  onUnlockOrEquipCard: (cardId: ProfileCardId) => string | null;
  onClose: () => void;
}

type ProfileSectionTab = 'general' | 'frames' | 'cards';

export const ProfileModal: React.FC<ProfileModalProps> = ({
  playerName,
  playerLevel,
  bestWave,
  squadPower,
  diamonds,
  rubies,
  profile,
  onUpdatePlayerName,
  onUpdateBio,
  onApplyCustomAvatar,
  onUnlockOrEquipFrame,
  onUnlockOrEquipCard,
  onClose,
}) => {
  const [section, setSection] = useState<ProfileSectionTab>('general');
  const [nameDraft, setNameDraft] = useState(playerName);
  const [bioDraft, setBioDraft] = useState(profile.bio);
  const [busyUpload, setBusyUpload] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'ok' | 'warn' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveIdentity = () => {
    const cleanName = nameDraft.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (cleanName.length < 2) {
      setFeedback({ text: 'Никнейм должен содержать минимум 2 символа.', tone: 'warn' });
      return;
    }
    const cleanBio = sanitizeBio(bioDraft);
    onUpdatePlayerName(cleanName);
    onUpdateBio(cleanBio);
    setBioDraft(cleanBio);
    soundManager.playBell();
    setFeedback({ text: 'Профиль сохранён и обновится в рейтинге.', tone: 'ok' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBusyUpload(true);
    setFeedback(null);
    const result = await processAndGuardAvatarFile(file);
    setBusyUpload(false);

    if (!result) {
      setFeedback({ text: 'Не удалось загрузить файл. Подойдут PNG, JPG или WebP.', tone: 'warn' });
      return;
    }

    soundManager.playBell();
    onApplyCustomAvatar(result.blocked, result.dataUrl);
    setFeedback({ text: 'Фото профиля обновлено.', tone: 'ok' });
  };

  const tabs: Array<{ id: ProfileSectionTab; label: string; icon: React.ReactNode }> = [
    { id: 'general', label: 'Профиль', icon: <UserIcon className="w-3.5 h-3.5" /> },
    { id: 'frames', label: 'Рамки', icon: <Frame className="w-3.5 h-3.5" /> },
    { id: 'cards', label: 'Карточки', icon: <CreditCard className="w-3.5 h-3.5" /> },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[9990] bg-black/85 flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Профиль игрока"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mobile-panel-zoom pixel-rpg-window relative w-full max-w-3xl max-h-[94dvh] flex flex-col bg-[#0a1022] overflow-hidden text-slate-100">
        {/* Vibrant Royal Aurora Starlight Sanctuary Backdrop */}
        <img
          src={BG_PROFILE_SANCTUARY}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none select-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(14,22,52,0.52) 0%, rgba(16,24,58,0.44) 42%, rgba(8,14,34,0.82) 100%)',
          }}
          aria-hidden="true"
        />
        {/* Subtle Drifting Starlight & Gold Dust Motes */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <span className="profile-star-mote absolute top-[18%] left-[12%] w-1.5 h-1.5 rounded-full bg-cyan-200 shadow-[0_0_8px_#67e8f9]" style={{ animationDelay: '0s' }} />
          <span className="profile-star-mote absolute top-[28%] left-[44%] w-1 h-1 rounded-full bg-amber-200 shadow-[0_0_8px_#fde68a]" style={{ animationDelay: '1.1s' }} />
          <span className="profile-star-mote absolute top-[16%] right-[22%] w-1.5 h-1.5 rounded-full bg-fuchsia-200 shadow-[0_0_8px_#e879f9]" style={{ animationDelay: '2s' }} />
          <span className="profile-star-mote absolute top-[46%] right-[14%] w-1 h-1 rounded-full bg-yellow-200 shadow-[0_0_8px_#fbbf24]" style={{ animationDelay: '0.6s' }} />
          <span className="profile-star-mote absolute top-[38%] left-[24%] w-1 h-1 rounded-full bg-sky-200 shadow-[0_0_8px_#38bdf8]" style={{ animationDelay: '2.8s' }} />
        </div>

        {/* Crisp Pixel-RPG Header with 128x128 Crest */}
        <div className="relative z-10 flex items-center justify-between gap-3 px-3.5 sm:px-5 py-2.5 sm:py-3.5 border-b-2 border-amber-400/60 bg-gradient-to-r from-[#111a3a] via-[#1c2a57] to-[#111a3a] shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-11 h-11 sm:w-14 sm:h-14 aspect-square border-2 border-amber-300 bg-[#080d1e] flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(245,158,11,0.35)]">
              <img
                src={UI_CREST_MAP.profileCrown}
                alt="Эмблема профиля"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-10 h-10 sm:w-12 sm:h-12 object-contain pixelated"
              />
            </div>
            <div className="min-w-0">
              <h2 className="font-heading font-extrabold text-base sm:text-xl text-amber-100 tracking-tight truncate pixel-text-shadow">
                Профиль Хранителя
              </h2>
              <p className="text-[10px] sm:text-xs text-sky-200/85 tabular-nums mt-0.5 hidden sm:block">
                Паспорт воина · рамки и карточки Зала Славы
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="pixel-rpg-box flex items-center gap-2 px-2.5 py-1 bg-[#090f22] text-xs font-semibold tabular-nums text-slate-100">
              <span className="flex items-center gap-1 text-rose-200">
                <PixelRuby size={12} />
                {formatCompactNumber(rubies)}
              </span>
              <span className="text-slate-600">/</span>
              <span className="flex items-center gap-1 text-cyan-200">
                <PixelDiamond size={12} />
                {formatCompactNumber(diamonds)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onClose();
              }}
              aria-label="Закрыть профиль"
              className="frost-btn w-8 h-8 bg-[#1d284b] hover:bg-[#2a3966] border-2 border-[#6082c4] flex items-center justify-center text-slate-200 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Card Preview Stage */}
        <div
          className={`relative z-10 px-4 sm:px-6 border-b-2 border-amber-400/50 bg-[#0b1330]/48 backdrop-blur-[2px] shrink-0 overflow-visible ${
            profile.equippedCardId === 'card_celestial_monarch' ? 'py-3 sm:py-4' : 'py-2.5 sm:py-4'
          }`}
        >
          <div className="sm:hidden">
            <ProfileCardBanner
              cardId={profile.equippedCardId}
              frameId={profile.equippedFrameId}
              avatarType={profile.avatarType}
              avatarHeroKey={profile.avatarHeroKey}
              avatarCustomDataUrl={profile.avatarCustomDataUrl}
              displayName={nameDraft.trim() || playerName}
              bio={bioDraft}
              subtitle={`Ур.${playerLevel} · Волна ${Math.max(1, bestWave)} · ${formatCompactNumber(squadPower)}`}
              compact
            />
          </div>
          <div className="hidden sm:block">
            <ProfileCardBanner
              cardId={profile.equippedCardId}
              frameId={profile.equippedFrameId}
              avatarType={profile.avatarType}
              avatarHeroKey={profile.avatarHeroKey}
              avatarCustomDataUrl={profile.avatarCustomDataUrl}
              displayName={nameDraft.trim() || playerName}
              bio={bioDraft}
              subtitle={`Ур.${playerLevel} · Волна ${Math.max(1, bestWave)} · Сила ${formatCompactNumber(squadPower)}`}
            />
          </div>

          {feedback && (
            <div
              className={`mt-2.5 px-3 py-1.5 text-xs font-semibold border-2 ${
                feedback.tone === 'ok'
                  ? 'bg-emerald-950/90 border-emerald-400/75 text-emerald-200'
                  : 'bg-amber-950/90 border-amber-400/75 text-amber-200'
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>

        {/* Pixel Tab Navigation */}
        <div className="relative z-10 px-4 sm:px-6 py-2 border-b-2 border-[#3a4e82]/80 bg-[#0d142c]/95 shrink-0 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 p-1 bg-[#070b18] border-2 border-[#4a649c]">
            {tabs.map((tab) => {
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setSection(tab.id);
                    setFeedback(null);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#120c04]'
                      : 'text-sky-100/80 hover:text-white hover:bg-[#1a2548]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Pixel Stat Boxes */}
          <div className="flex items-center gap-1.5 text-[11px] font-bold tabular-nums">
            <span className="pixel-rpg-box inline-flex items-center gap-1 px-2.5 py-1 bg-[#162144] text-amber-200">
              <Star className="w-3 h-3 text-amber-300" />
              Ур.{playerLevel}
            </span>
            <span className="pixel-rpg-box inline-flex items-center gap-1 px-2.5 py-1 bg-[#162144] text-cyan-200">
              <Shield className="w-3 h-3 text-cyan-300" />
              Волна {Math.max(1, bestWave)}
            </span>
            <span className="pixel-rpg-box inline-flex items-center gap-1 px-2.5 py-1 bg-[#162144] text-rose-200">
              <Swords className="w-3 h-3 text-rose-300" />
              {formatCompactNumber(squadPower)}
            </span>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-5">
          {section === 'general' && (
            <div className="max-w-xl mx-auto flex flex-col gap-4 pixel-rpg-box bg-[#0f1733]/95 p-4 sm:p-5">
              {/* Avatar Photo Upload */}
              <div className="flex items-center gap-4">
                <div className="shrink-0">
                  <AvatarWithFrame
                    avatarType={profile.avatarType}
                    avatarHeroKey={profile.avatarHeroKey}
                    avatarCustomDataUrl={profile.avatarCustomDataUrl}
                    frameId={profile.equippedFrameId}
                    name={playerName}
                    size="md"
                  />
                </div>
                <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                  <div>
                    <div className="font-heading font-bold text-sm sm:text-base text-white">Фото профиля</div>
                    <p className="text-[11px] text-sky-200/80">Загрузите свой аватар (PNG, JPG или WebP)</p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    aria-label="Загрузить фото аватара"
                  />
                  <button
                    type="button"
                    disabled={busyUpload}
                    onClick={() => fileInputRef.current?.click()}
                    className="self-start frost-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#1f2e59] hover:bg-[#293d75] border-2 border-[#6482c4] text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                  >
                    <Upload className="w-3.5 h-3.5 text-cyan-300" />
                    <span>{busyUpload ? 'Загрузка…' : 'Выбрать фото'}</span>
                  </button>
                </div>
              </div>

              <div className="h-[2px] bg-[#40558c]/65" />

              <div className="grid grid-cols-1 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-nickname-input" className="text-xs font-semibold text-amber-100">
                    Никнейм игрока
                  </label>
                  <input
                    id="profile-nickname-input"
                    type="text"
                    maxLength={24}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="w-full bg-[#080d1f] border-2 border-[#5673ad] px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                    placeholder="От 2 до 24 символов"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-amber-100">
                    <label htmlFor="profile-bio-input">Статус / о себе</label>
                    <span className="text-[11px] text-sky-300/75 tabular-nums">{bioDraft.length}/120</span>
                  </div>
                  <textarea
                    id="profile-bio-input"
                    rows={2}
                    maxLength={120}
                    value={bioDraft}
                    onChange={(e) => setBioDraft(e.target.value)}
                    className="w-full bg-[#080d1f] border-2 border-[#5673ad] px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors resize-none"
                    placeholder="Коротко о себе или вашем отряде…"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveIdentity}
                className="frost-btn w-full py-2.5 px-4 bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-105 text-[#120c04] font-bold text-sm cursor-pointer"
              >
                Сохранить профиль
              </button>
            </div>
          )}

          {section === 'frames' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PROFILE_FRAMES.map((frame) => {
                const unlocked = profile.unlockedFrames.includes(frame.id);
                const equipped = profile.equippedFrameId === frame.id;
                const needDiamonds = frame.diamondsCost || 0;
                const needRubies = frame.rubiesCost || 0;
                const canAfford = diamonds >= needDiamonds && rubies >= needRubies;

                return (
                  <div
                    key={frame.id}
                    className={`border-2 p-4 flex flex-col justify-between gap-4 transition-colors ${
                      frame.id === 'frame_user_vip'
                        ? 'frost-panel-amber'
                        : 'pixel-rpg-box bg-[#0f1733]/95'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="shrink-0">
                        <AvatarWithFrame
                          avatarType={profile.avatarType}
                          avatarHeroKey={profile.avatarHeroKey}
                          avatarCustomDataUrl={profile.avatarCustomDataUrl}
                          frameId={frame.id}
                          name={frame.name}
                          size="md"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-amber-300">
                          {frame.rarityLabel}
                        </div>
                        <h3 className="font-heading font-bold text-base text-white mt-0.5 leading-tight">
                          {frame.name}
                        </h3>
                        <p className="text-xs text-sky-100/80 mt-1 leading-relaxed">
                          {frame.subtitle}
                        </p>
                        {!unlocked && (needDiamonds > 0 || needRubies > 0) && (
                          <div className="flex items-center gap-3 mt-2 text-xs font-semibold text-slate-100 tabular-nums">
                            <span className="flex items-center gap-1 text-cyan-200">
                              <PixelDiamond size={13} /> {formatCompactNumber(needDiamonds)}
                            </span>
                            <span className="flex items-center gap-1 text-rose-200">
                              <PixelRuby size={13} /> {formatCompactNumber(needRubies)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {equipped ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2 px-4 bg-emerald-600/30 border-2 border-emerald-400/70 text-emerald-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-default"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Используется</span>
                      </button>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          const err = onUnlockOrEquipFrame(frame.id);
                          if (err) setFeedback({ text: err, tone: 'warn' });
                          else {
                            setFeedback({ text: `Надета рамка «${frame.name}».`, tone: 'ok' });
                            soundManager.playBell();
                          }
                        }}
                        className="frost-btn w-full py-2 px-4 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        Надеть
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const err = onUnlockOrEquipFrame(frame.id);
                          if (err) setFeedback({ text: err, tone: 'warn' });
                          else {
                            setFeedback({ text: `Рамка «${frame.name}» куплена и надета!`, tone: 'ok' });
                            soundManager.playBell();
                          }
                        }}
                        disabled={!canAfford}
                        className={`frost-btn w-full py-2 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                          canAfford
                            ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#120c04]'
                            : 'bg-[#1a223e]/80 text-slate-400 border border-[#425482] cursor-not-allowed'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          Купить · {formatCompactNumber(needDiamonds)} / {formatCompactNumber(needRubies)}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {section === 'cards' && (
            <div className="flex flex-col gap-4">
              {PROFILE_CARDS.map((card) => {
                const unlocked = profile.unlockedCards.includes(card.id);
                const equipped = profile.equippedCardId === card.id;
                const waveOk = !card.unlockWave || bestWave >= card.unlockWave;
                const needDiamonds = card.diamondsCost || 0;
                const needRubies = card.rubiesCost || 0;
                const canAfford = diamonds >= needDiamonds && rubies >= needRubies;
                const canBuy = waveOk && canAfford;

                return (
                  <div
                    key={card.id}
                    className={`border-2 p-4 flex flex-col gap-3 overflow-visible ${
                      card.id === 'card_celestial_monarch'
                        ? 'bg-gradient-to-b from-[#23163b]/95 to-[#130d24]/95 border-fuchsia-400/75'
                        : card.id === 'card_vip_emperor'
                        ? 'frost-panel-amber'
                        : 'pixel-rpg-box bg-[#0f1733]/95'
                    }`}
                  >
                    <div className="py-1 overflow-visible">
                      <ProfileCardBanner
                        cardId={card.id}
                        frameId={profile.equippedFrameId}
                        avatarType={profile.avatarType}
                        avatarHeroKey={profile.avatarHeroKey}
                        avatarCustomDataUrl={profile.avatarCustomDataUrl}
                        displayName={nameDraft.trim() || playerName}
                        bio={card.subtitle}
                        subtitle={`Ур.${playerLevel} · Волна ${Math.max(1, bestWave)}`}
                        compact
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div className="min-w-0">
                        <div className="font-heading font-bold text-sm sm:text-base text-white">
                          {card.name}
                        </div>
                        <p className="text-xs text-sky-100/80 mt-0.5 leading-relaxed">
                          {card.subtitle}
                        </p>
                        {!unlocked && (needDiamonds > 0 || needRubies > 0) && (
                          <div className="flex items-center gap-3 mt-1.5 text-xs font-semibold tabular-nums">
                            <span className="flex items-center gap-1 text-cyan-200">
                              <PixelDiamond size={13} /> {formatCompactNumber(needDiamonds)}
                            </span>
                            <span className="flex items-center gap-1 text-rose-200">
                              <PixelRuby size={13} /> {formatCompactNumber(needRubies)}
                            </span>
                          </div>
                        )}
                      </div>

                      {equipped ? (
                        <button
                          type="button"
                          disabled
                          className="shrink-0 py-2 px-4 bg-emerald-600/30 border-2 border-emerald-400/70 text-emerald-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-default"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Выбрана</span>
                        </button>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => {
                            const err = onUnlockOrEquipCard(card.id);
                            if (err) setFeedback({ text: err, tone: 'warn' });
                            else {
                              setFeedback({ text: `Выбрана карточка «${card.name}».`, tone: 'ok' });
                              soundManager.playBell();
                            }
                          }}
                          className="frost-btn shrink-0 py-2 px-5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          Выбрать
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const err = onUnlockOrEquipCard(card.id);
                            if (err) setFeedback({ text: err, tone: 'warn' });
                            else {
                              setFeedback({ text: `Карточка «${card.name}» куплена!`, tone: 'ok' });
                              soundManager.playBell();
                            }
                          }}
                          disabled={!canBuy}
                          className={`frost-btn shrink-0 py-2 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                            canBuy
                              ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#120c04]'
                              : 'bg-[#1a223e]/80 text-slate-400 border border-[#425482] cursor-not-allowed'
                          }`}
                        >
                          {!waveOk ? <Lock className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                          <span>{!waveOk ? `Волна ${card.unlockWave}` : 'Купить'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
