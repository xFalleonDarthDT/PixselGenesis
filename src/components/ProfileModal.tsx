import React, { useRef, useState } from 'react';
import { X, Upload, Check, Lock, Sparkles } from 'lucide-react';
import {
  FrameId,
  Hero,
  HeroSpriteKey,
  PlayerProfile,
  ProfileCardId,
  TitleId,
} from '../types';
import {
  PROFILE_CARDS,
  PROFILE_FRAMES,
  PROFILE_TITLES,
  sanitizeBio,
} from '../data/cosmeticsData';
import { processAndGuardAvatarFile } from '../utils/avatarGuard';
import { soundManager } from '../utils/audio';
import { AvatarWithFrame, ProfileCardBanner, TitleBadge } from './ProfileCosmetics';
import { HeroSprite, PixelDiamond, PixelRuby } from './PixelArt';

interface ProfileModalProps {
  playerName: string;
  playerLevel: number;
  bestWave: number;
  squadPower: number;
  diamonds: number;
  rubies: number;
  heroes: Hero[];
  profile: PlayerProfile;
  onUpdatePlayerName: (name: string) => void;
  onUpdateBio: (bio: string) => void;
  onSelectHeroAvatar: (heroKey: HeroSpriteKey) => void;
  onApplyCustomAvatar: (blocked: boolean, dataUrl: string) => void;
  onUnlockOrEquipFrame: (frameId: FrameId) => string | null;
  onUnlockOrEquipTitle: (titleId: TitleId) => string | null;
  onUnlockOrEquipCard: (cardId: ProfileCardId) => string | null;
  onClose: () => void;
}

type ProfileSectionTab = 'general' | 'frames' | 'titles' | 'cards';

export const ProfileModal: React.FC<ProfileModalProps> = ({
  playerName,
  playerLevel,
  bestWave,
  squadPower,
  diamonds,
  rubies,
  heroes,
  profile,
  onUpdatePlayerName,
  onUpdateBio,
  onSelectHeroAvatar,
  onApplyCustomAvatar,
  onUnlockOrEquipFrame,
  onUnlockOrEquipTitle,
  onUnlockOrEquipCard,
  onClose,
}) => {
  const [section, setSection] = useState<ProfileSectionTab>('general');
  const [nameDraft, setNameDraft] = useState(playerName);
  const [bioDraft, setBioDraft] = useState(profile.bio);
  const [busyUpload, setBusyUpload] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const unlockedHeroes = heroes.filter((h) => h.unlocked);

  const handleSaveIdentity = () => {
    const cleanName = nameDraft.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (cleanName.length < 2) {
      setFeedback('Никнейм должен содержать минимум 2 символа.');
      return;
    }
    const cleanBio = sanitizeBio(bioDraft);
    onUpdatePlayerName(cleanName);
    onUpdateBio(cleanBio);
    setBioDraft(cleanBio);
    soundManager.playBell();
    setFeedback('Профиль обновлён и синхронизируется с таблицей лидеров.');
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
      setFeedback('Не удалось загрузить изображение. Выберите PNG, JPG или WebP.');
      return;
    }

    soundManager.playBell();
    onApplyCustomAvatar(result.blocked, result.dataUrl);
    setFeedback('Аватар профиля обновлён.');
  };

  return (
    <div
      className="fixed inset-0 z-[200] bg-[#050b16]/85 flex items-center justify-center p-2 lg:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Профиль игрока"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="frost-panel bg-[#13161f] w-full max-w-4xl max-h-[94dvh] flex flex-col overflow-hidden text-slate-50">
        {/* Top Modal Header */}
        <div className="bg-[#0e1118] border-b-2 border-[#475569] px-3 lg:px-5 py-2 lg:py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 lg:w-5 lg:h-5 text-amber-300 shrink-0" />
            <h2 className="font-heading font-bold text-base lg:text-2xl text-white pixel-text-shadow truncate">
              Профиль и оформление
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-2 bg-[#181c28] border border-[#475569] px-2.5 py-1 text-[10px] font-pixel tabular-nums">
              <span className="flex items-center gap-1 text-rose-200">
                <PixelRuby size={11} />
                {rubies}
              </span>
              <span className="text-slate-400">·</span>
              <span className="flex items-center gap-1 text-cyan-200">
                <PixelDiamond size={11} />
                {diamonds.toLocaleString()}
              </span>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onClose();
              }}
              aria-label="Закрыть профиль"
              className="frost-btn bg-[#252b3b] p-1.5 text-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>
          </div>
        </div>

        {/* Live Profile Banner Preview */}
        <div className="bg-[#0b0d13] border-b-2 border-[#3d4658] px-3 lg:px-5 py-2.5 lg:py-3 shrink-0 flex flex-col gap-2">
          <ProfileCardBanner
            cardId={profile.equippedCardId}
            frameId={profile.equippedFrameId}
            titleId={profile.equippedTitleId}
            avatarType={profile.avatarType}
            avatarHeroKey={profile.avatarHeroKey}
            avatarCustomDataUrl={profile.avatarCustomDataUrl}
            displayName={nameDraft.trim() || playerName}
            bio={bioDraft}
            subtitle={`Ур.${playerLevel} · Волна ${Math.max(1, bestWave)} · Сила ${squadPower.toLocaleString()}`}
            rightSlot={
              <div className="hidden md:flex flex-col items-end">
                <TitleBadge titleId={profile.equippedTitleId} size="sm" />
              </div>
            }
          />
          {feedback && (
            <div className="bg-[#1b222e] border border-amber-300/70 px-2.5 py-1 text-[11px] font-bold text-amber-100">
              {feedback}
            </div>
          )}
        </div>

        {/* Section Tabs */}
        <div className="bg-[#10131c] border-b border-[#3d4658] px-3 lg:px-5 py-1.5 flex flex-wrap gap-1.5 shrink-0">
          {(
            [
              { id: 'general', label: 'Аватар и данные' },
              { id: 'frames', label: `Рамки (${profile.unlockedFrames.length}/${PROFILE_FRAMES.length})` },
              { id: 'titles', label: `Титулы (${profile.unlockedTitles.length}/${PROFILE_TITLES.length})` },
              { id: 'cards', label: `Карточки (${profile.unlockedCards.length}/${PROFILE_CARDS.length})` },
            ] as Array<{ id: ProfileSectionTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                soundManager.playClick();
                setSection(tab.id);
                setFeedback(null);
              }}
              className={`frost-btn px-2.5 lg:px-3.5 py-1 text-xs lg:text-sm font-heading font-bold cursor-pointer ${
                section === tab.id ? 'bg-[#d97706] text-white' : 'bg-[#1c202e] text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3 lg:p-5 flex flex-col gap-4">
          {section === 'general' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Identity Form */}
              <div className="frost-panel bg-[#181c28] p-3 lg:p-4 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <AvatarWithFrame
                    avatarType={profile.avatarType}
                    avatarHeroKey={profile.avatarHeroKey}
                    avatarCustomDataUrl={profile.avatarCustomDataUrl}
                    frameId={profile.equippedFrameId}
                    name={playerName}
                    size="lg"
                  />
                  <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                    <div className="font-heading font-bold text-sm lg:text-base text-white">
                      Изображение профиля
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
                      className="frost-btn bg-[#2563eb] px-3 py-1.5 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{busyUpload ? 'Загрузка...' : 'Загрузить фото'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="profile-nickname-input" className="text-xs font-bold text-slate-200">
                    Никнейм
                  </label>
                  <input
                    id="profile-nickname-input"
                    type="text"
                    maxLength={24}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="bg-[#0e1118] border-2 border-[#4b5568] px-3 py-1.5 text-sm text-white focus:outline-none focus:border-amber-300"
                    placeholder="Введите никнейм (2–24)"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                    <label htmlFor="profile-bio-input">Описание профиля</label>
                    <span className="font-pixel text-[9px] text-slate-300 tabular-nums">
                      {bioDraft.length}/120
                    </span>
                  </div>
                  <textarea
                    id="profile-bio-input"
                    rows={2}
                    maxLength={120}
                    value={bioDraft}
                    onChange={(e) => setBioDraft(e.target.value)}
                    className="bg-[#0e1118] border-2 border-[#4b5568] px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-300 resize-none"
                    placeholder="Расскажите о себе и своём отряде..."
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveIdentity}
                  className="frost-btn bg-[#16a34a] py-2 text-xs lg:text-sm font-bold text-white cursor-pointer"
                >
                  Сохранить ник и описание
                </button>
              </div>

              {/* Pick from Unlocked Hero Sprites */}
              <div className="frost-panel bg-[#181c28] p-3 lg:p-4 flex flex-col gap-2.5">
                <div className="font-heading font-bold text-sm lg:text-base text-white">
                  Выбрать героя на аватар ({unlockedHeroes.length})
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[250px] overflow-y-auto pr-1">
                  {unlockedHeroes.map((h) => {
                    const selected =
                      profile.avatarType === 'hero' && profile.avatarHeroKey === h.spriteKey;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          onSelectHeroAvatar(h.spriteKey);
                          setFeedback(`Выбран аватар: ${h.name}`);
                        }}
                        className={`p-1.5 border-2 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                          selected
                            ? 'bg-amber-500/20 border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.4)]'
                            : 'bg-[#0e1118] border-[#3d4658] hover:border-amber-300/70'
                        }`}
                        title={h.name}
                      >
                        <HeroSprite spriteKey={h.spriteKey} name={h.name} size={42} />
                        <span className="text-[9px] text-slate-200 font-bold truncate w-full text-center">
                          {h.name.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {section === 'frames' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PROFILE_FRAMES.map((frame) => {
                const owned = profile.unlockedFrames.includes(frame.id);
                const equipped = profile.equippedFrameId === frame.id;
                const canMilestone = Boolean(frame.unlockWave && bestWave >= frame.unlockWave);
                return (
                  <div
                    key={frame.id}
                    className={`p-3 border-2 flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'frost-panel-amber bg-[#221c15]'
                        : 'frost-panel bg-[#171b26]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <AvatarWithFrame
                        avatarType={profile.avatarType}
                        avatarHeroKey={profile.avatarHeroKey}
                        avatarCustomDataUrl={profile.avatarCustomDataUrl}
                        frameId={frame.id}
                        name={frame.name}
                        size="md"
                      />
                      <div className="min-w-0">
                        <span className="text-[9px] font-pixel text-amber-300">
                          {frame.rarityLabel}
                        </span>
                        <h3 className="font-heading font-bold text-sm lg:text-base text-white leading-tight">
                          {frame.name}
                        </h3>
                        <p className="text-[10px] text-slate-300 mt-0.5 leading-snug">
                          {frame.subtitle}
                        </p>
                      </div>
                    </div>

                    {!owned && (
                      <div className="text-[10px] text-slate-200 flex flex-wrap items-center justify-between gap-1 bg-[#0e1118] border border-[#3d4658] px-2 py-1">
                        <span>Волна {frame.unlockWave ?? '—'}</span>
                        {frame.diamondsCost && (
                          <span className="flex items-center gap-1 text-cyan-200 font-pixel text-[9px]">
                            <PixelDiamond size={10} /> {frame.diamondsCost.toLocaleString()}
                          </span>
                        )}
                        {frame.rubiesCost && (
                          <span className="flex items-center gap-1 text-rose-200 font-pixel text-[9px]">
                            <PixelRuby size={10} /> {frame.rubiesCost}
                          </span>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={equipped}
                      onClick={() => {
                        soundManager.playClick();
                        const err = onUnlockOrEquipFrame(frame.id);
                        if (err) setFeedback(err);
                        else {
                          soundManager.playBell();
                          setFeedback(`Рамка «${frame.name}» надета!`);
                        }
                      }}
                      className={`frost-btn py-1.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                        equipped
                          ? 'bg-[#16a34a] text-white cursor-default'
                          : owned || canMilestone
                          ? 'bg-[#2563eb] text-white'
                          : 'bg-[#d97706] text-[#140a02]'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Надето</span>
                        </>
                      ) : owned ? (
                        <span>Надеть</span>
                      ) : canMilestone ? (
                        <span>Получить бесплатно (Волна {frame.unlockWave})</span>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Открыть</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {section === 'titles' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PROFILE_TITLES.map((title) => {
                const owned = profile.unlockedTitles.includes(title.id);
                const equipped = profile.equippedTitleId === title.id;
                const canMilestone = Boolean(title.unlockWave && bestWave >= title.unlockWave);
                return (
                  <div
                    key={title.id}
                    className={`p-3 border-2 flex flex-col justify-between gap-2.5 ${
                      equipped
                        ? 'frost-panel-amber bg-[#221c15]'
                        : 'frost-panel bg-[#171b26]'
                    }`}
                  >
                    <div className="flex flex-col items-center text-center gap-2">
                      <TitleBadge titleId={title.id} size="md" />
                      <p className="text-[11px] text-slate-300 leading-snug">{title.subtitle}</p>
                    </div>

                    {!owned && (
                      <div className="text-[10px] text-slate-200 flex items-center justify-between bg-[#0e1118] border border-[#3d4658] px-2.5 py-1">
                        <span>Волна {title.unlockWave ?? '—'}</span>
                        {title.diamondsCost && (
                          <span className="flex items-center gap-1 text-cyan-200 font-pixel text-[9px]">
                            <PixelDiamond size={10} /> {title.diamondsCost.toLocaleString()}
                          </span>
                        )}
                        {title.rubiesCost && (
                          <span className="flex items-center gap-1 text-rose-200 font-pixel text-[9px]">
                            <PixelRuby size={10} /> {title.rubiesCost}
                          </span>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={equipped}
                      onClick={() => {
                        soundManager.playClick();
                        const err = onUnlockOrEquipTitle(title.id);
                        if (err) setFeedback(err);
                        else {
                          soundManager.playBell();
                          setFeedback(`Титул «${title.name}» надет!`);
                        }
                      }}
                      className={`frost-btn py-1.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                        equipped
                          ? 'bg-[#16a34a] text-white cursor-default'
                          : owned || canMilestone
                          ? 'bg-[#2563eb] text-white'
                          : 'bg-[#d97706] text-[#140a02]'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Активен</span>
                        </>
                      ) : owned ? (
                        <span>Надеть титул</span>
                      ) : canMilestone ? (
                        <span>Получить бесплатно (Волна {title.unlockWave})</span>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Открыть титул</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {section === 'cards' && (
            <div className="flex flex-col gap-3">
              {PROFILE_CARDS.map((card) => {
                const owned = profile.unlockedCards.includes(card.id);
                const equipped = profile.equippedCardId === card.id;
                const canMilestone = Boolean(card.unlockWave && bestWave >= card.unlockWave);
                return (
                  <div
                    key={card.id}
                    className={`p-3 border-2 flex flex-col gap-2.5 ${
                      equipped
                        ? 'frost-panel-amber bg-[#221c15]'
                        : 'frost-panel bg-[#171b26]'
                    }`}
                  >
                    <ProfileCardBanner
                      cardId={card.id}
                      frameId={profile.equippedFrameId}
                      titleId={profile.equippedTitleId}
                      avatarType={profile.avatarType}
                      avatarHeroKey={profile.avatarHeroKey}
                      avatarCustomDataUrl={profile.avatarCustomDataUrl}
                      displayName={nameDraft.trim() || playerName}
                      bio={card.subtitle}
                      subtitle={`Ур.${playerLevel} · Волна ${Math.max(1, bestWave)}`}
                      rightSlot={
                        <div className="hidden sm:flex flex-col items-end">
                          <TitleBadge titleId={profile.equippedTitleId} size="sm" />
                        </div>
                      }
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-heading font-bold text-sm text-white">{card.name}</span>
                        {!owned && (
                          <div className="flex items-center gap-3 text-[10px] text-slate-300 mt-0.5">
                            <span>Цель: Волна {card.unlockWave ?? '—'}</span>
                            {card.diamondsCost && (
                              <span className="flex items-center gap-1 text-cyan-200 font-pixel text-[9px]">
                                <PixelDiamond size={10} /> {card.diamondsCost.toLocaleString()}
                              </span>
                            )}
                            {card.rubiesCost && (
                              <span className="flex items-center gap-1 text-rose-200 font-pixel text-[9px]">
                                <PixelRuby size={10} /> {card.rubiesCost}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={equipped}
                        onClick={() => {
                          soundManager.playClick();
                          const err = onUnlockOrEquipCard(card.id);
                          if (err) setFeedback(err);
                          else {
                            soundManager.playBell();
                            setFeedback(`Карточка «${card.name}» выбрана!`);
                          }
                        }}
                        className={`frost-btn py-1.5 px-4 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                          equipped
                            ? 'bg-[#16a34a] text-white cursor-default'
                            : owned || canMilestone
                            ? 'bg-[#0284c7] text-white'
                            : 'bg-[#d97706] text-[#140a02]'
                        }`}
                      >
                        {equipped ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Надето</span>
                          </>
                        ) : owned ? (
                          <span>Выбрать карточку</span>
                        ) : canMilestone ? (
                          <span>Получить бесплатно</span>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>Открыть</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
