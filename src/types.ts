export type TabType =
  | 'battle'
  | 'heroes'
  | 'inventory'
  | 'pets'
  | 'guild'
  | 'quests'
  | 'shop'
  | 'store'
  | 'ranks'
  | 'event';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'divine';

export type HeroSpriteKey =
  | 'captain'
  | 'knight'
  | 'alchemist'
  | 'sniper'
  | 'kunoichi'
  | 'frost_mage'
  | 'aurora_ronin'
  | 'festival_brawler'
  | 'sakura_healer'
  | 'storm_archer'
  | 'thunder_valkyrie'
  | 'blood_reaper'
  | 'ember_wizard'
  | 'ice_paladin'
  | 'jade_ronin'
  | 'archon_blades'
  | 'ember_empress'
  | 'celestial_seraph'
  | 'xmas_ginger'
  | 'xmas_bell'
  | 'xmas_nutcracker'
  | 'xmas_reindeer'
  | 'xmas_krampus'
  | 'xmas_frost_queen'
  | 'xmas_santa'
  | 'xmas_snow_vixen'
  | 'xmas_crimson_valkyrie';

export type EnemySpriteKey =
  | 'samurai'
  | 'oni'
  | 'boss'
  | 'golem'
  | 'blizzard_lord'
  | 'eclipse_overlord'
  | 'frost_titan'
  | 'abyss_seraph'
  | 'inferno_shogun'
  | 'void_monarch'
  | 'void_wendigo'
  | 'ash_knight'
  | 'blood_gargoyle'
  | 'rift_behemoth'
  | 'crystal_fiend'
  | 'shadow_wraith'
  | 'infernal_hound'
  | 'void_stalker'
  | 'frost_serpent'
  | 'magma_colossus'
  | 'plague_alchemist'
  | 'storm_harpy'
  | 'iron_berserker'
  | 'crystal_arachnid'
  | 'cursed_ronin'
  | 'void_mage'
  | 'ice_drake'
  | 'obsidian_reaper';

export type ItemSpriteKey =
  | 'pine_charm'
  | 'iron_dagger'
  | 'flame_sword'
  | 'mithril_armor'
  | 'mana_crystal'
  | 'frost_blade'
  | 'winter_coat'
  | 'ruby_ring'
  | 'aurora_crown'
  | 'storm_amulet';

export type PetSpriteKey =
  | 'dragon'
  | 'samurai_cat'
  | 'forest_spirit'
  | 'ice_owl'
  | 'flame_fox'
  | 'celestial_wolf'
  | 'divine_dragon';

export type FrameId = 'frame_none' | 'frame_user_vip';
export type ProfileCardId = 'card_default' | 'card_vip_emperor' | 'card_celestial_monarch';

export type AvatarType = 'hero' | 'custom' | 'blocked';

export interface PlayerProfile {
  bio: string;
  avatarType: AvatarType;
  avatarHeroKey: HeroSpriteKey;
  avatarCustomDataUrl: string;
  equippedFrameId: FrameId;
  equippedCardId: ProfileCardId;
  unlockedFrames: FrameId[];
  unlockedCards: ProfileCardId[];
}

export type AttackStyle =
  | 'slash'
  | 'frost_slash'
  | 'frost_beam'
  | 'gauntlet'
  | 'bullet_volley'
  | 'bomb'
  | 'shield_bash'
  | 'shadow_dash'
  | 'sakura_heal'
  | 'wind_arrow'
  | 'lightning'
  | 'scythe_sweep'
  | 'fireball';

export type SnowDensity = 'off' | 'light' | 'medium' | 'blizzard';
export type ArenaTheme = 'winter' | 'shrine';
export type ShaderPreset = 'bsl' | 'aurora' | 'vanilla';
export type GraphicsQuality = 'standard' | 'high' | 'ultra';

export interface GameSettings {
  playerName: string;
  shaderEnabled: boolean;
  shaderPreset: ShaderPreset;
  shaderIntensity: number; // 0.2 to 1
  graphicsQuality: GraphicsQuality;
  snowDensity: SnowDensity;
  arenaTheme: ArenaTheme;
  screenShake: boolean;
  soundEnabled: boolean;
  sfxVolume: number; // 0 to 1
}

export interface Hero {
  id: string;
  name: string;
  title: string;
  rarity: Rarity;
  element: 'fire' | 'water' | 'nature' | 'light' | 'dark';
  stars: number;
  level: number;
  maxLevel: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  speed: number;
  energy: number;
  maxEnergy: number;
  upgradeMultiplier: number; // Unique per-hero cost multiplier
  spriteKey: HeroSpriteKey;
  attackStyle: AttackStyle;
  skillName: string;
  skillDescription: string;
  unlocked: boolean;
  inSquad: boolean;
  shards: number;
  role: 'warrior' | 'mage' | 'sniper' | 'support' | 'tank';
  eventOnly?: 'xmas';
  shopExclusive?: boolean;
}

export interface Enemy {
  id: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  spriteKey: EnemySpriteKey;
  isBoss: boolean;
}

export interface Item {
  id: string;
  name: string;
  type: 'weapon' | 'armor' | 'accessory' | 'shard';
  rarity: Rarity;
  stats: {
    atk?: number;
    hp?: number;
    def?: number;
    critPct?: number;
    atkPct?: number;
  };
  spriteKey: ItemSpriteKey;
  count: number;
  equipped: boolean;
  description: string;
}

export interface Pet {
  id: string;
  name: string;
  rarity: Rarity;
  level: number;
  bonus: string;
  abilityName?: string;
  abilityDescription?: string;
  rageDescription?: string;
  loreDescription?: string;
  atkPctBonus: number;
  hpPctBonus: number;
  critPctBonus: number;
  goldPctBonus: number;
  critDmgPctBonus?: number;
  snowPctBonus?: number;
  unlocked: boolean;
  spriteKey: PetSpriteKey;
  shards: number;
}

export type QuestProgressKey =
  | 'wavesCleared'
  | 'heroesUpgraded'
  | 'summonsDone'
  | 'eventClaimed'
  | 'shaderUsed'
  | 'treesClicked'
  | 'bossesCleared'
  | 'petsUnlocked'
  | 'guildDonated';

export interface Quest {
  id: string;
  title: string;
  description: string;
  target: number;
  progressKey: QuestProgressKey;
  rewardDiamonds: number;
  rewardGold: number;
  claimed: boolean;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  isCrit?: boolean;
}

export interface ImpactSpark {
  id: string;
  x: number;
  y: number;
  color: string;
}

export interface Projectile {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  kind:
    | 'beam'
    | 'frost_beam'
    | 'bomb'
    | 'slash'
    | 'frost_slash'
    | 'gauntlet'
    | 'shadow_dash'
    | 'wind_arrow'
    | 'fireball'
    | 'lightning'
    | 'scythe_sweep'
    | 'ricochet_arc'
    | 'sakura_heal'
    | 'shield_bash'
    | 'ult'
    | 'heal';
  heroSpriteKey?: HeroSpriteKey;
  style?: AttackStyle;
  color?: string;
  vfxSprite?: string;
  vfxAnimClass?: string;
  vfxFilter?: string;
  glowFilter?: string;
  vfxScale?: number;
  angleOffsetDeg?: number;
  isBeamStyle?: boolean;
}

export type ShopCategory = 'heroes' | 'pets' | 'accessories';

export interface ChestPullResult {
  category: 'heroes' | 'pets' | 'accessories';
  highestRarity: Rarity;
  items: Array<{
    id: string;
    name: string;
    rarity: Rarity;
    isNew: boolean;
    shardsGained?: number;
    heroSpriteKey?: HeroSpriteKey;
    petSpriteKey?: PetSpriteKey;
    itemSpriteKey?: ItemSpriteKey;
    subtitle?: string;
  }>;
}

export interface HeroSaveState {
  unlocked: boolean;
  inSquad: boolean;
  level: number;
  stars: number;
  shards: number;
}

export interface PetSaveState {
  unlocked: boolean;
  level: number;
  shards: number;
}

export interface ItemSaveState {
  count: number;
  equipped: boolean;
}

export interface IceTowerState {
  currentFloor: number;
  bestFloor: number;
  bonfireLevel: number;
  thermalBarrierLevel: number;
  claimedChests: number[];
  frostbladeLevel?: number;
  emberHeartLevel?: number;
  iceChaliceLevel?: number;
}

export interface StoreBuffs {
  goldBoostOwned: boolean;
  iceBoostOwned: boolean;
  atkBoostOwned: boolean;
}

export interface GuildBlessings {
  atkLv: number;
  goldLv: number;
  critLv: number;
}

export interface GameSaveSnapshot {
  version: number;
  updatedAt: number;
  playerLevel: number;
  playerXp: number;
  rubies: number;
  diamonds: number;
  gold: number;
  snowflakes: number;
  ice: number;
  wave: number;
  bestWave: number;
  pityEpic: number;
  pityLegendary: number;
  guildLevel: number;
  guildXp: number;
  guildBlessings?: GuildBlessings;
  claimedDay: number;
  nextClaimAt: number;
  speed2xUnlocked: boolean;
  speed4xUnlocked: boolean;
  freeGemNextAt: number;
  heroes: Record<string, HeroSaveState>;
  pets: Record<string, PetSaveState>;
  items: Record<string, ItemSaveState>;
  questsClaimed: Record<string, boolean>;
  questProgress: Record<QuestProgressKey, number>;
  profile?: PlayerProfile;
  iceTower?: IceTowerState;
  storeBuffs?: StoreBuffs;
  questsResetDate?: string;
  achievementsClaimed?: Record<string, boolean>;
  guildExpeditions?: Record<string, number>;
}

export interface SupportMessage {
  id: string;
  senderRole: 'player' | 'admin';
  senderUid: string;
  senderName: string;
  text: string;
  createdAt: number;
  attachmentUrl?: string;
}

export interface SupportThread {
  uid: string;
  playerName: string;
  email: string;
  lastMessage: string;
  lastSenderRole: 'player' | 'admin';
  unreadByAdmin: boolean;
  unreadByPlayer: boolean;
  updatedAt: number;
  createdAt: number;
}

export interface ElementalResonance {
  id: string;
  label: string;
  description: string;
  atkPct: number;
  hpPct: number;
  critPct: number;
  color: string;
  active: boolean;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  metric:
    | 'bestWave'
    | 'unlockedHeroes'
    | 'unlockedPets'
    | 'bossesCleared'
    | 'towerBestFloor'
    | 'summonsDone'
    | 'guildLevel';
  target: number;
  rewardDiamonds: number;
  rewardRubies: number;
  rewardGold: number;
}

