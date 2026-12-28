import { Hero, Enemy, Item, Pet } from '../types';
import { buildWaveEnemies } from '../game/combat';

export const INITIAL_HEROES: Hero[] = [
  {
    id: 'hero_1',
    name: 'Рыжеволосый капитан',
    title: 'Пламенный Клинок',
    element: 'light',
    stars: 5,
    level: 1,
    maxLevel: 100,
    hp: 660,
    maxHp: 660,
    atk: 145,
    def: 60,
    speed: 110,
    energy: 35,
    maxEnergy: 100,
    spriteKey: 'captain',
    skillName: 'Пиксельный Огненный Шторм',
    skillDescription: 'Обрушивает шквал из 6 огненных клинков на врагов, нанося 350% урона.',
    unlocked: true,
    role: 'warrior'
  },
  {
    id: 'hero_2',
    name: 'Рыцарь-крестоносец',
    title: 'Святой Щит',
    element: 'light',
    stars: 4,
    level: 1,
    maxLevel: 100,
    hp: 992,
    maxHp: 992,
    atk: 95,
    def: 120,
    speed: 90,
    energy: 50,
    maxEnergy: 100,
    spriteKey: 'knight',
    skillName: 'Несокрушимая Защита',
    skillDescription: 'Создает божественный барьер для всей команды и провоцирует врагов.',
    unlocked: true,
    role: 'tank'
  },
  {
    id: 'hero_3',
    name: 'Глиняный бомбардировщик',
    title: 'Алхимический Подрывник',
    element: 'nature',
    stars: 4,
    level: 1,
    maxLevel: 100,
    hp: 489,
    maxHp: 489,
    atk: 160,
    def: 45,
    speed: 125,
    energy: 65,
    maxEnergy: 100,
    spriteKey: 'alchemist',
    skillName: 'Взрывной Каскад',
    skillDescription: 'Бросает алхимические заряды по площади, нанося критический урон.',
    unlocked: true,
    role: 'mage'
  },
  {
    id: 'hero_4',
    name: 'Золотой снайпер',
    title: 'Меткий Стрелок',
    element: 'fire',
    stars: 3,
    level: 1,
    maxLevel: 100,
    hp: 425,
    maxHp: 425,
    atk: 185,
    def: 40,
    speed: 140,
    energy: 40,
    maxEnergy: 100,
    spriteKey: 'sniper',
    skillName: 'Золотая Пуля',
    skillDescription: 'Производит залп золотых трассеров в уязвимую точку врага.',
    unlocked: true,
    role: 'sniper'
  },
  {
    id: 'hero_5',
    name: 'Теневая Куноичи',
    title: 'Призрак Ниндзя',
    element: 'dark',
    stars: 5,
    level: 1,
    maxLevel: 100,
    hp: 550,
    maxHp: 550,
    atk: 210,
    def: 50,
    speed: 160,
    energy: 0,
    maxEnergy: 100,
    spriteKey: 'kunoichi',
    skillName: 'Танец Теневых Клинков',
    skillDescription: 'Мгновенно перемещается за спину врагов и наносит смертельный удар.',
    unlocked: false,
    role: 'sniper'
  }
];

export const INITIAL_ENEMIES: Enemy[] = buildWaveEnemies(3);

export const INITIAL_ITEMS: Item[] = [
  {
    id: 'item_1',
    name: 'Меч Драконьего Пламени',
    type: 'weapon',
    rarity: 'epic',
    stats: { atk: 120 },
    spriteKey: 'flame_sword',
    count: 1,
    description: 'Легендарный клинок, излучающий тепло раскаленной лавы.'
  },
  {
    id: 'item_2',
    name: 'Мифриловые Доспехи',
    type: 'armor',
    rarity: 'rare',
    stats: { def: 85, hp: 200 },
    spriteKey: 'mithril_armor',
    count: 1,
    description: 'Легкие и прочные доспехи древних мастеров.'
  },
  {
    id: 'item_3',
    name: 'Кристалл Маны',
    type: 'shard',
    rarity: 'epic',
    stats: {},
    spriteKey: 'mana_crystal',
    count: 15,
    description: 'Используется для пробуждения и усиления героев.'
  }
];

export const INITIAL_PETS: Pet[] = [
  {
    id: 'pet_1',
    name: 'Пиксельный Дракончик',
    level: 1,
    bonus: '+15% Атаке всей команды',
    unlocked: true,
    spriteKey: 'dragon'
  },
  {
    id: 'pet_2',
    name: 'Небесный Кот-Самурай',
    level: 1,
    bonus: '+10% Скорости атаки',
    unlocked: false,
    spriteKey: 'samurai_cat'
  },
  {
    id: 'pet_3',
    name: 'Дух Древнего Леса',
    level: 1,
    bonus: '+20% Регенерации ОЗ',
    unlocked: false,
    spriteKey: 'forest_spirit'
  }
];
