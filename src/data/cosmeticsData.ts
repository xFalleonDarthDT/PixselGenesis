import {
  FrameId,
  HeroSpriteKey,
  PlayerProfile,
  ProfileCardId,
} from '../types';

export interface FrameMeta {
  id: FrameId;
  name: string;
  subtitle: string;
  rarityLabel: string;
  accentColor: string;
  hasGoldDrip?: boolean;
  hasIridescent?: boolean;
  hasVipWings?: boolean;
  hasVipFlame?: boolean;
  unlockWave?: number;
  diamondsCost?: number;
  rubiesCost?: number;
  starter?: boolean;
}

export interface ProfileCardMeta {
  id: ProfileCardId;
  name: string;
  subtitle: string;
  theme: 'royal';
  unlockWave?: number;
  diamondsCost?: number;
  rubiesCost?: number;
  starter?: boolean;
}

export const PROFILE_FRAMES: FrameMeta[] = [
  {
    id: 'frame_none',
    name: 'Без рамки',
    subtitle: 'Стандартный минималистичный контур аватара.',
    rarityLabel: 'Базовая',
    accentColor: '#64748b',
    starter: true,
  },
  {
    id: 'frame_user_vip',
    name: 'Золотая Небесная VIP-Рамка',
    subtitle: 'Элитная VIP-рамка: золотые крылья, красная RGB-подсветка, магический огонь и переливы.',
    rarityLabel: 'VIP',
    accentColor: '#ef4444',
    hasGoldDrip: true,
    hasIridescent: true,
    hasVipWings: true,
    hasVipFlame: true,
    diamondsCost: 250000,
    rubiesCost: 150,
    starter: false,
  },
];

export const PROFILE_CARDS: ProfileCardMeta[] = [
  {
    id: 'card_default',
    name: 'Базовая карточка',
    subtitle: 'Классическое оформление профиля искателя приключений.',
    theme: 'royal',
    starter: true,
    unlockWave: 1,
  },
  {
    id: 'card_vip_emperor',
    name: 'Императорский Штандарт Света',
    subtitle: 'Элитная карта профиля в золотом обрамлении с короной и огненными переливами.',
    theme: 'royal',
    starter: false,
    unlockWave: 1,
    diamondsCost: 500000,
    rubiesCost: 300,
  },
  {
    id: 'card_celestial_monarch',
    name: 'Дракон Затмения',
    subtitle: 'Багрово-золотая пиксель-карта 128×128 с крылатой оправой, пламенем и драконом.',
    theme: 'royal',
    starter: false,
    unlockWave: 1,
    diamondsCost: 1000000,
    rubiesCost: 100,
  },
];

export const FRAME_ID_LIST: FrameId[] = PROFILE_FRAMES.map((f) => f.id);
export const CARD_ID_LIST: ProfileCardId[] = PROFILE_CARDS.map((c) => c.id);

export function createDefaultProfile(heroKey: HeroSpriteKey = 'storm_archer'): PlayerProfile {
  return {
    bio: '',
    avatarType: 'hero',
    avatarHeroKey: heroKey,
    avatarCustomDataUrl: '',
    equippedFrameId: 'frame_none',
    equippedCardId: 'card_default',
    unlockedFrames: ['frame_none'],
    unlockedCards: ['card_default'],
  };
}

export function getFrameMeta(id?: string): FrameMeta {
  return PROFILE_FRAMES.find((f) => f.id === id) ?? PROFILE_FRAMES[0];
}

export function getCardMeta(id?: string): ProfileCardMeta {
  return PROFILE_CARDS.find((c) => c.id === id) ?? PROFILE_CARDS[0];
}

export function sanitizeBio(raw: string): string {
  return raw
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

export function isValidCustomAvatarDataUrl(val: unknown): val is string {
  return (
    typeof val === 'string' &&
    val.length <= 16384 &&
    /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(val)
  );
}
