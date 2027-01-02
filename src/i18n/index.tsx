import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Locale = 'ru' | 'en';

export const LOCALE_STORAGE_KEY = 'pac_locale_v1';

const RUSSIAN_TZ_PREFIXES = [
  'Europe/Moscow',
  'Europe/Samara',
  'Europe/Kaliningrad',
  'Europe/Volgograd',
  'Europe/Saratov',
  'Europe/Ulyanovsk',
  'Europe/Astrakhan',
  'Europe/Kirov',
  'Asia/Yekaterinburg',
  'Asia/Omsk',
  'Asia/Novosibirsk',
  'Asia/Barnaul',
  'Asia/Tomsk',
  'Asia/Novokuznetsk',
  'Asia/Krasnoyarsk',
  'Asia/Irkutsk',
  'Asia/Chita',
  'Asia/Yakutsk',
  'Asia/Khandyga',
  'Asia/Vladivostok',
  'Asia/Ust-Nera',
  'Asia/Magadan',
  'Asia/Sakhalin',
  'Asia/Srednekolymsk',
  'Asia/Kamchatka',
  'Asia/Anadyr',
  'Europe/Minsk',
  'Asia/Almaty',
  'Asia/Aqtau',
  'Asia/Aqtobe',
  'Asia/Atyrau',
  'Asia/Oral',
  'Asia/Qostanay',
  'Asia/Qyzylorda',
];

/**
 * Pure locale detector (safe in Node tests & browsers):
 * - Explicit saved override wins ('ru' | 'en').
 * - Russia / Russian-speaking timezones -> 'ru'.
 * - US / Americas timezones -> 'en'.
 * - Browser language (ru/be/kk/uk -> 'ru', en* -> 'en').
 * - Default fallback: 'ru'.
 */
export function detectDefaultLocale(opts?: {
  saved?: string | null;
  timeZone?: string | null;
  languages?: readonly string[];
}): Locale {
  const saved = opts?.saved;
  if (saved === 'ru' || saved === 'en') return saved;

  const tz = opts?.timeZone ?? '';
  if (tz && RUSSIAN_TZ_PREFIXES.some((prefix) => tz === prefix || tz.startsWith(prefix))) {
    return 'ru';
  }
  if (tz && tz.startsWith('America/')) {
    return 'en';
  }

  const langs = opts?.languages ?? [];
  for (const raw of langs) {
    const code = (raw || '').toLowerCase();
    if (code.startsWith('ru') || code.startsWith('be') || code.startsWith('kk') || code.startsWith('uk')) {
      return 'ru';
    }
    if (code.startsWith('en')) {
      return 'en';
    }
  }

  return 'ru';
}

export function getInitialBrowserLocale(): Locale {
  if (typeof window === 'undefined') return 'ru';
  let saved: string | null = null;
  try {
    saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    saved = null;
  }
  let timeZone: string | null = null;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    timeZone = null;
  }
  const languages =
    typeof navigator !== 'undefined'
      ? navigator.languages?.length
        ? navigator.languages
        : navigator.language
          ? [navigator.language]
          : []
      : [];
  return detectDefaultLocale({ saved, timeZone, languages });
}

export interface TranslationDict {
  // Navigation
  nav_battle: string;
  nav_heroes: string;
  nav_inventory: string;
  nav_pets: string;
  nav_guild: string;
  nav_quests: string;
  nav_ranks: string;
  nav_shop: string;
  nav_store: string;
  nav_event: string;
  // Header
  header_settings: string;
  header_admin: string;
  header_level: string;
  header_open_profile: string;
  header_sound_on: string;
  header_sound_off: string;
  header_ice: string;
  header_rubies: string;
  header_diamonds: string;
  header_gold: string;
  // Battle Arena
  battle_pause: string;
  battle_start: string;
  battle_auto: string;
  battle_wave: string;
  battle_summon: string;
  battle_event: string;
  battle_new_year: string;
  battle_ult: string;
  battle_pet_active: string;
  // Inventory / Accessories
  inv_title: string;
  inv_subtitle: string;
  inv_equipped_count: string;
  inv_slots_title: string;
  inv_slot_empty: string;
  inv_empty_title: string;
  inv_empty_desc: string;
  inv_go_summon: string;
  inv_equip: string;
  inv_unequip: string;
  inv_equipped_tag: string;
  inv_limit_reached: string;
  inv_ability_label: string;
  inv_stat_atk: string;
  inv_stat_def: string;
  inv_stat_hp: string;
  inv_stat_crit: string;
  // Pets
  pets_title: string;
  pets_subtitle: string;
  pets_chest_btn: string;
  pets_unlocked: string;
  pets_locked: string;
  pets_active_squad: string;
  pets_open_chest: string;
  pets_rage_title: string;
  pets_lore_title: string;
  pets_dragon_active: string;
  pets_dragon_summon: string;
  pets_dragon_reflect: string;
  pets_ability_badge: string;
  pets_visible_in_battle: string;
  // Accessory Summon (ShopModal)
  shop_accessory_title: string;
  shop_accessory_subtitle: string;
  shop_accessory_count: string;
  shop_summon_x1: string;
  shop_summon_x5: string;
  shop_summon_done: string;
  shop_not_enough_diamonds: string;
  // Settings
  settings_title: string;
  settings_tab_general: string;
  settings_tab_graphics: string;
  settings_tab_account: string;
  settings_tab_support: string;
  settings_tab_admin: string;
  settings_language: string;
  settings_language_desc: string;
  settings_lang_ru: string;
  settings_lang_en: string;
  settings_sound: string;
  settings_sound_off: string;
  settings_shake: string;
  settings_shake_desc: string;
  settings_fullscreen: string;
  settings_fullscreen_desc: string;
  settings_expand: string;
  settings_collapse: string;
  settings_arena: string;
}

const RU_DICT: TranslationDict = {
  nav_battle: 'Бой',
  nav_heroes: 'Герои',
  nav_inventory: 'Сумка',
  nav_pets: 'Петы',
  nav_guild: 'Гильдия',
  nav_quests: 'Квесты',
  nav_ranks: 'Топ',
  nav_shop: 'Призыв',
  nav_store: 'Шоп',
  nav_event: 'Ивент',
  header_settings: 'Настройки',
  header_admin: 'АДМИН',
  header_level: 'Ур.',
  header_open_profile: 'Открыть профиль игрока',
  header_sound_on: 'Включить звук',
  header_sound_off: 'Выключить звук',
  header_ice: 'Лёд (Новогоднее событие)',
  header_rubies: 'Рубины',
  header_diamonds: 'Кристаллы — открыть Магазин',
  header_gold: 'Золото — открыть Магазин',
  battle_pause: 'ПАУЗА',
  battle_start: 'СТАРТ',
  battle_auto: 'Авто',
  battle_wave: 'ВОЛНА',
  battle_summon: 'Призыв',
  battle_event: 'ИВЕНТ!',
  battle_new_year: 'Новый год',
  battle_ult: 'УЛЬТА',
  battle_pet_active: 'Питомец в бою',
  inv_title: 'Сумка и аксессуары',
  inv_subtitle: 'Можно надеть до 3 аксессуаров одновременно. У каждого своя боевая способность.',
  inv_equipped_count: 'Надето',
  inv_slots_title: 'Слоты отряда (макс. 3)',
  inv_slot_empty: 'Пустой слот',
  inv_empty_title: 'Сумка пока пуста',
  inv_empty_desc: 'Зарабатывай алмазы в боях и открывай Сундук Аксессуаров в Призыве, чтобы найти реликвии!',
  inv_go_summon: 'Перейти в Призыв',
  inv_equip: 'Надеть на отряд',
  inv_unequip: 'Снять с отряда',
  inv_equipped_tag: 'Надето',
  inv_limit_reached: 'Максимум 3 аксессуара! Снимите один предмет, чтобы надеть новый.',
  inv_ability_label: 'Способность реликвии',
  inv_stat_atk: 'АТК',
  inv_stat_def: 'ЗАЩ',
  inv_stat_hp: 'ХП',
  inv_stat_crit: 'Крит',
  pets_title: 'Петы',
  pets_subtitle: 'Открытые питомцы сражаются рядом с отрядом и применяют свои особые навыки.',
  pets_chest_btn: 'Сундук петов',
  pets_unlocked: 'Откр.',
  pets_locked: 'Закр.',
  pets_active_squad: 'Питомец активен в бою',
  pets_open_chest: 'Открыть Сундук Питомцев',
  pets_rage_title: 'Ярость (ХП ниже 30%)',
  pets_lore_title: 'Описание и костяные крылья',
  pets_dragon_active: 'Активен — небесная буря сражается с отрядом',
  pets_dragon_summon: 'Выбить в Сундуке Питомцев',
  pets_dragon_reflect: 'Костяные крылья отражают 20% входящего урона врагу',
  pets_ability_badge: 'НАВЫК 256px',
  pets_visible_in_battle: 'В бою',
  shop_accessory_title: 'ПРИЗЫВ АКСЕССУАРОВ',
  shop_accessory_subtitle: 'Боевые реликвии с особыми способностями · Максимум 3 слота в «Сумке»',
  shop_accessory_count: '9 АРТЕФАКТОВ',
  shop_summon_x1: 'ПРИЗВАТЬ x1 · 280',
  shop_summon_x5: 'ПРИЗВАТЬ x5 · 1.25K',
  shop_summon_done: 'ПРИЗЫВ ЗАВЕРШЁН',
  shop_not_enough_diamonds: 'Недостаточно алмазов',
  settings_title: 'Настройки',
  settings_tab_general: 'Основные',
  settings_tab_graphics: 'Графика',
  settings_tab_account: 'Аккаунт',
  settings_tab_support: 'Поддержка',
  settings_tab_admin: 'Админ',
  settings_language: 'Язык интерфейса',
  settings_language_desc: 'Автоопределение: Россия — русский, США — английский',
  settings_lang_ru: 'Русский (RU)',
  settings_lang_en: 'English (EN)',
  settings_sound: 'Звуковые эффекты',
  settings_sound_off: 'Звук выключен',
  settings_shake: 'Тряска экрана',
  settings_shake_desc: 'Отдача при критических ударах и атаках боссов',
  settings_fullscreen: 'Полный экран',
  settings_fullscreen_desc: 'Удобнее играть на весь дисплей без рамок браузера',
  settings_expand: 'Развернуть',
  settings_collapse: 'Свернуть',
  settings_arena: 'Арена сражений',
};

const EN_DICT: TranslationDict = {
  nav_battle: 'Battle',
  nav_heroes: 'Heroes',
  nav_inventory: 'Bag',
  nav_pets: 'Pets',
  nav_guild: 'Guild',
  nav_quests: 'Quests',
  nav_ranks: 'Top',
  nav_shop: 'Summon',
  nav_store: 'Shop',
  nav_event: 'Event',
  header_settings: 'Settings',
  header_admin: 'ADMIN',
  header_level: 'Lv.',
  header_open_profile: 'Open player profile',
  header_sound_on: 'Enable sound',
  header_sound_off: 'Mute sound',
  header_ice: 'Ice Crystals (Winter Event)',
  header_rubies: 'Rubies',
  header_diamonds: 'Diamonds — open Shop',
  header_gold: 'Gold — open Shop',
  battle_pause: 'PAUSE',
  battle_start: 'PLAY',
  battle_auto: 'Auto',
  battle_wave: 'WAVE',
  battle_summon: 'Summon',
  battle_event: 'EVENT!',
  battle_new_year: 'New Year',
  battle_ult: 'ULT',
  battle_pet_active: 'Pet in battle',
  inv_title: 'Bag & Accessories',
  inv_subtitle: 'Equip up to 3 accessories at once. Each relic grants a unique combat skill.',
  inv_equipped_count: 'Equipped',
  inv_slots_title: 'Active Slots (max 3)',
  inv_slot_empty: 'Empty Slot',
  inv_empty_title: 'Your bag is empty',
  inv_empty_desc: 'Earn diamonds in battle and summon from the Accessory Chest to unlock relics!',
  inv_go_summon: 'Go to Summon',
  inv_equip: 'Equip on Squad',
  inv_unequip: 'Unequip',
  inv_equipped_tag: 'Equipped',
  inv_limit_reached: 'Maximum 3 accessories! Unequip one item to equip another.',
  inv_ability_label: 'Relic Skill',
  inv_stat_atk: 'ATK',
  inv_stat_def: 'DEF',
  inv_stat_hp: 'HP',
  inv_stat_crit: 'Crit',
  pets_title: 'Pets',
  pets_subtitle: 'Unlocked pets fight right beside your squad and unleash unique abilities.',
  pets_chest_btn: 'Pet Chest',
  pets_unlocked: 'Owned',
  pets_locked: 'Locked',
  pets_active_squad: 'Active in battle',
  pets_open_chest: 'Open Pet Chest',
  pets_rage_title: 'Rage (HP below 30%)',
  pets_lore_title: 'Lore & Bone Wings',
  pets_dragon_active: 'Active — celestial storm fights with your squad',
  pets_dragon_summon: 'Summon in Pet Chest',
  pets_dragon_reflect: 'Bone wings reflect 20% incoming damage back to enemies',
  pets_ability_badge: 'SKILL 256px',
  pets_visible_in_battle: 'In Battle',
  shop_accessory_title: 'ACCESSORY SUMMON',
  shop_accessory_subtitle: 'Combat relics with unique abilities · Equip up to 3 in Bag',
  shop_accessory_count: '9 RELICS',
  shop_summon_x1: 'SUMMON x1 · 280',
  shop_summon_x5: 'SUMMON x5 · 1.25K',
  shop_summon_done: 'SUMMON COMPLETE',
  shop_not_enough_diamonds: 'Not enough diamonds',
  settings_title: 'Settings',
  settings_tab_general: 'General',
  settings_tab_graphics: 'Graphics',
  settings_tab_account: 'Account',
  settings_tab_support: 'Support',
  settings_tab_admin: 'Admin',
  settings_language: 'Language',
  settings_language_desc: 'Auto-detected: Russia → Russian, USA → English',
  settings_lang_ru: 'Русский (RU)',
  settings_lang_en: 'English (EN)',
  settings_sound: 'Sound Effects',
  settings_sound_off: 'Sound muted',
  settings_shake: 'Screen Shake',
  settings_shake_desc: 'Impact feedback on critical hits and boss strikes',
  settings_fullscreen: 'Fullscreen',
  settings_fullscreen_desc: 'Play edge-to-edge without browser borders',
  settings_expand: 'Expand',
  settings_collapse: 'Exit',
  settings_arena: 'Battle Arena',
};

const DICTS: Record<Locale, TranslationDict> = {
  ru: RU_DICT,
  en: EN_DICT,
};

export interface AbilityLocalization {
  nameRu: string;
  descRu: string;
  nameEn: string;
  descEn: string;
  statTagRu: string;
  statTagEn: string;
}

export const PET_ABILITY_META: Record<string, AbilityLocalization> = {
  pet_snow_spirit: {
    nameRu: 'Роса Вечной Хвои',
    descRu: 'Окутывает отряд целебным инеем: +12% АТК, +16% ХП и +5% к восстановлению энергии.',
    nameEn: 'Everpine Dew',
    descEn: 'Shrouds the squad in healing frost: +12% ATK, +16% HP, and smoother energy flow.',
    statTagRu: 'Поддержка · Защита',
    statTagEn: 'Support · Guard',
  },
  pet_ice_owl: {
    nameRu: 'Ночной Взор',
    descRu: 'Помечает слабые места врагов: +14% АТК, +8% шанс крита и +12% крит. урона.',
    nameEn: 'Nighthawk Gaze',
    descEn: 'Marks enemy weak spots: +14% ATK, +8% Crit chance, and +12% Crit damage.',
    statTagRu: 'Меткость · Крит',
    statTagEn: 'Precision · Crit',
  },
  pet_samurai_cat: {
    nameRu: 'Клинок Ронина',
    descRu: 'Внезапный двойной росчерк катаной: +24% АТК, +20% ХП, +10% Крит.',
    nameEn: 'Ronin Blade',
    descEn: 'Swift crimson katana flurry: +24% ATK, +20% HP, and +10% Crit chance.',
    statTagRu: 'Серия ударов',
    statTagEn: 'Flurry Strike',
  },
  pet_flame_fox: {
    nameRu: 'Пламя Кицунэ',
    descRu: 'Два хвоста огня сжигают броню и притягивают золото: +45% АТК, +34% ХП, +14% Крит, +20% Золота.',
    nameEn: 'Kitsune Foxfire',
    descEn: 'Twin foxfire tails sear armor and draw treasure: +45% ATK, +34% HP, +14% Crit, +20% Gold.',
    statTagRu: 'Огонь · Трофеи',
    statTagEn: 'Flame · Loot',
  },
  pet_dragon: {
    nameRu: 'Кристальное Дыхание',
    descRu: 'Залп ледяных игл по рядам врагов: +95% АТК, +75% ХП, +18% Крит, +32% Золота.',
    nameEn: 'Crystal Breath',
    descEn: 'Cone of glacial shards pierces enemy ranks: +95% ATK, +75% HP, +18% Crit, +32% Gold.',
    statTagRu: 'Ледяной залп',
    statTagEn: 'Frost Volley',
  },
  pet_celestial_wolf: {
    nameRu: 'Вой Затмения',
    descRu: 'Волна северной авроры пробуждает ярость отряда: +175% АТК, +135% ХП, +26% Крит, +55% Золота.',
    nameEn: 'Eclipse Howl',
    descEn: 'Crimson aurora shockwave ignites squad fury: +175% ATK, +135% HP, +26% Crit, +55% Gold.',
    statTagRu: 'Аура Затмения',
    statTagEn: 'Eclipse Aura',
  },
  pet_divine_dragon: {
    nameRu: 'Небесная Кара',
    descRu: 'Каждая 3-я атака пробивает 50% брони и бьёт молнией на 10% макс. ХП врага. Ярость при <30% ХП!',
    nameEn: 'Heavenly Smite',
    descEn: 'Every 3rd strike ignores 50% DEF and deals 10% enemy max HP lightning. Rage below 30% HP!',
    statTagRu: 'Божественная молния',
    statTagEn: 'Divine Storm',
  },
};

export const RELIC_ABILITY_META: Record<string, AbilityLocalization> = {
  acc_pine_charm: {
    nameRu: 'Щит Хвои',
    descRu: 'Смягчает удары врагов и укрепляет стойкость отряда: бонус +ХП и +ЗАЩ.',
    nameEn: 'Evergreen Ward',
    descEn: 'Softens incoming strikes and fortifies squad resilience with HP & DEF.',
    statTagRu: 'Обычный оберег',
    statTagEn: 'Forest Ward',
  },
  acc_iron_blade: {
    nameRu: 'Парный Крит',
    descRu: 'Резкий выпад кинжалов раскрывает уязвимость цели и повышает шанс критического удара.',
    nameEn: 'Twin Crit Edge',
    descEn: 'Rapid twin slashes expose weak points to boost attack and critical chance.',
    statTagRu: 'Точный выпад',
    statTagEn: 'Keen Strike',
  },
  acc_storm_amulet: {
    nameRu: 'Искра Бури',
    descRu: 'Накапливает грозовой заряд и усиливает критические молниеносные удары отряда.',
    nameEn: 'Storm Spark',
    descEn: 'Charges lightning arcs that amplify squad power and critical strike frequency.',
    statTagRu: 'Грозовая руна',
    statTagEn: 'Thunder Rune',
  },
  acc_mithril_plate: {
    nameRu: 'Бастион Севера',
    descRu: 'Отражает ледяные осколки, резко повышая броню и максимальный запас здоровья.',
    nameEn: 'Northern Bastion',
    descEn: 'Deflects frost shards, greatly reinforcing armor and maximum squad HP.',
    statTagRu: 'Барьер льда',
    statTagEn: 'Ice Barrier',
  },
  acc_winter_cloak: {
    nameRu: 'Звёздная Вуаль',
    descRu: 'Аметистовое сияние оберегает союзников и дарит благословение удачи критов.',
    nameEn: 'Starlit Veil',
    descEn: 'Amethyst starlight shields allies while elevating critical strike precision.',
    statTagRu: 'Звёздная защита',
    statTagEn: 'Star Aegis',
  },
  acc_flame_edge: {
    nameRu: 'Рассечение Пламенем',
    descRu: 'Драконье пламя охватывает клинок, повышая общий % урона и силу критов отряда.',
    nameEn: 'Dragonflame Cleave',
    descEn: 'Ignites blades in dragonfire, amplifying squad ATK% and fiery critical strikes.',
    statTagRu: 'Огненный удар',
    statTagEn: 'Inferno Cleave',
  },
  acc_aurora_crown: {
    nameRu: 'Ореол Авроры',
    descRu: 'Королевское сияние одновременно усиливает атаку, здоровье, броню и критический шанс.',
    nameEn: 'Aurora Sovereign Halo',
    descEn: 'Royal northern light empowers ATK, HP, DEF, and critical chance across the squad.',
    statTagRu: 'Царская аура',
    statTagEn: 'Royal Aura',
  },
  acc_frost_rel: {
    nameRu: 'Раскол Абсолюта',
    descRu: 'Абсолютный ноль промерзает сквозь броню врагов и даёт мощный прирост урона %.',
    nameEn: 'Absolute Zero Shatter',
    descEn: 'Freezes enemy defenses solid while surging squad ATK% and crit lethality.',
    statTagRu: 'Пробитие брони',
    statTagEn: 'Armor Shatter',
  },
  acc_ruby_ring: {
    nameRu: 'Печать Затмения',
    descRu: 'Верховная реликвия затмения наделяет отряд сокрушительным уроном (+45% АТК, +28% Крит).',
    nameEn: 'Eclipse Dominion Seal',
    descEn: 'Supreme eclipse signet unleashes crushing power (+45% ATK, +28% Crit) across all heroes.',
    statTagRu: 'Мифическая печать',
    statTagEn: 'Mythic Seal',
  },
};

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationDict;
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'ru',
  setLocale: () => {},
  t: RU_DICT,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(() => getInitialBrowserLocale());

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t: DICTS[locale],
    }),
    [locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
