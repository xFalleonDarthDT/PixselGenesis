import {
  FrameId,
  HeroSpriteKey,
  PlayerProfile,
  ProfileCardId,
  TitleId,
} from '../types';

export interface FrameMeta {
  id: FrameId;
  name: string;
  subtitle: string;
  rarityLabel: string;
  accentColor: string;
  hasGoldDrip?: boolean;
  hasIridescent?: boolean;
  unlockWave?: number;
  diamondsCost?: number;
  rubiesCost?: number;
  starter?: boolean;
}

export interface TitleMeta {
  id: TitleId;
  name: string;
  subtitle: string;
  theme: 'iron' | 'storm' | 'lion' | 'monarch' | 'eclipse';
  unlockWave?: number;
  diamondsCost?: number;
  rubiesCost?: number;
  starter?: boolean;
}

export interface ProfileCardMeta {
  id: ProfileCardId;
  name: string;
  subtitle: string;
  theme: 'default' | 'glacial' | 'infernal' | 'obsidian' | 'royal';
  unlockWave?: number;
  diamondsCost?: number;
  rubiesCost?: number;
  starter?: boolean;
}

export const PROFILE_FRAMES: FrameMeta[] = [
  {
    id: 'frame_iron',
    name: 'Серебряный Страж',
    subtitle: 'Базовая рамка искателя приключений.',
    rarityLabel: 'СТАРТ',
    accentColor: '#7dd3fc',
    starter: true,
  },
  {
    id: 'frame_frost_crown',
    name: 'Ледяная Диадема',
    subtitle: 'Переливающиеся кристаллы и морозная пыльца.',
    rarityLabel: 'РЕДКАЯ',
    accentColor: '#38bdf8',
    unlockWave: 15,
    diamondsCost: 1500,
  },
  {
    id: 'frame_golden_drip',
    name: 'Корона Живого Золота',
    subtitle: 'Крылатый венец с каплями расплавленного золота и алмазными камнями.',
    rarityLabel: 'ЭЛИТНАЯ',
    accentColor: '#fbbf24',
    hasGoldDrip: true,
    unlockWave: 30,
    diamondsCost: 4500,
  },
  {
    id: 'frame_crimson_wings',
    name: 'Крылья Затмения',
    subtitle: 'Огненно-алые крылья дракона с искрами и золотой чеканкой.',
    rarityLabel: 'МИФИК',
    accentColor: '#f43f5e',
    hasGoldDrip: true,
    unlockWave: 45,
    rubiesCost: 25,
  },
  {
    id: 'frame_abyssal_storm',
    name: 'Печать Грозы Разлома',
    subtitle: 'Тёмно-фиолетовые руны с алым разрядом и жидким золотом.',
    rarityLabel: 'ЛЕГЕНДА',
    accentColor: '#c084fc',
    hasGoldDrip: true,
    hasIridescent: true,
    unlockWave: 65,
    diamondsCost: 9000,
  },
  {
    id: 'frame_celestial_prism',
    name: 'Венец Архонта',
    subtitle: 'Высшая радужно-золотая рамка с непрерывными каплями света.',
    rarityLabel: 'БОЖ.',
    accentColor: '#67e8f9',
    hasGoldDrip: true,
    hasIridescent: true,
    unlockWave: 90,
    rubiesCost: 60,
  },
];

export const PROFILE_TITLES: TitleMeta[] = [
  {
    id: 'title_wanderer',
    name: 'Странник',
    subtitle: 'Начало пути в хрониках арены.',
    theme: 'iron',
    starter: true,
  },
  {
    id: 'title_storm_slayer',
    name: 'Охотник Бурь',
    subtitle: 'Знак закалённого воина метели с ледяным переливом.',
    theme: 'storm',
    unlockWave: 12,
    diamondsCost: 1200,
  },
  {
    id: 'title_crimson_lion',
    name: 'Багровый Лев',
    subtitle: 'Коронованный ало-золотой герб покорителя арены.',
    theme: 'lion',
    unlockWave: 25,
    rubiesCost: 18,
  },
  {
    id: 'title_winter_monarch',
    name: 'Монарх Стужи',
    subtitle: 'Сверкающий титул ледяного клинка с северным сиянием.',
    theme: 'monarch',
    unlockWave: 40,
    diamondsCost: 5500,
  },
  {
    id: 'title_eclipse_lord',
    name: 'Владыка Разлома',
    subtitle: 'Высший переливчатый титул повелителя огня и бездны.',
    theme: 'eclipse',
    unlockWave: 70,
    rubiesCost: 45,
  },
];

export const PROFILE_CARDS: ProfileCardMeta[] = [
  {
    id: 'card_default',
    name: 'Штандарт Стража',
    subtitle: 'Классическая карточка бойца.',
    theme: 'default',
    starter: true,
  },
  {
    id: 'card_glacial_star',
    name: 'Звезда Вечного Льда',
    subtitle: 'Кристальная карточка с сияющей ледяной звездой и бликом инея.',
    theme: 'glacial',
    unlockWave: 18,
    diamondsCost: 2400,
  },
  {
    id: 'card_infernal_blaze',
    name: 'Пламя Кузницы Бездны',
    subtitle: 'Металлическая рамка, пылающий огонь и золотой перелив.',
    theme: 'infernal',
    unlockWave: 35,
    rubiesCost: 22,
  },
  {
    id: 'card_obsidian_abyss',
    name: 'Обсидиановый Бастион',
    subtitle: 'Острые тёмные грани с раскалёнными янтарными жилами.',
    theme: 'obsidian',
    unlockWave: 55,
    diamondsCost: 7500,
  },
  {
    id: 'card_royal_eclipse',
    name: 'Императорское Затмение',
    subtitle: 'Элитная ало-золотая переливчатая карта с искрами триумфа.',
    theme: 'royal',
    unlockWave: 85,
    rubiesCost: 55,
  },
];

export const FRAME_ID_LIST: FrameId[] = PROFILE_FRAMES.map((f) => f.id);
export const TITLE_ID_LIST: TitleId[] = PROFILE_TITLES.map((t) => t.id);
export const CARD_ID_LIST: ProfileCardId[] = PROFILE_CARDS.map((c) => c.id);

export function createDefaultProfile(heroKey: HeroSpriteKey = 'storm_archer'): PlayerProfile {
  return {
    bio: '',
    avatarType: 'hero',
    avatarHeroKey: heroKey,
    avatarCustomDataUrl: '',
    equippedFrameId: 'frame_iron',
    equippedTitleId: 'title_wanderer',
    equippedCardId: 'card_default',
    unlockedFrames: ['frame_iron'],
    unlockedTitles: ['title_wanderer'],
    unlockedCards: ['card_default'],
  };
}

export function getFrameMeta(id?: string): FrameMeta {
  return PROFILE_FRAMES.find((f) => f.id === id) ?? PROFILE_FRAMES[0];
}

export function getTitleMeta(id?: string): TitleMeta {
  return PROFILE_TITLES.find((t) => t.id === id) ?? PROFILE_TITLES[0];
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
