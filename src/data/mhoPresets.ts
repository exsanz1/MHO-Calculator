import type {
  AdventurerRarity,
  ArCapInfo,
  EcoRankInfo,
  ElementType,
  GearCategory,
  KeepsakeMilestone,
  MonsterIntel,
  VisageQuality,
  WeaponType,
} from '../types/mho';

/**
 * Verified Adventurer Rank -> Max Weapon/Armor Rarity Cap
 * Sources: GameWith.ai, GameWith.jp, YouTube/Reddit endgame R12-R14 guides
 */
export const AR_RARITY_CAPS: ArCapInfo[] = [
  { minAr: 1, maxRarity: 2, label: 'AR 1–15 (Maks R2)' },
  { minAr: 16, maxRarity: 3, label: 'AR 16+ (Maks R3)' },
  { minAr: 18, maxRarity: 4, label: 'AR 18+ (Maks R4)' },
  { minAr: 21, maxRarity: 5, label: 'AR 21+ (Maks R5)' },
  { minAr: 26, maxRarity: 6, label: 'AR 26+ (Maks R6)' },
  { minAr: 31, maxRarity: 7, label: 'AR 31+ (Maks R7)' },
  { minAr: 34, maxRarity: 8, label: 'AR 34+ (Maks R8)' },
  { minAr: 41, maxRarity: 9, label: 'AR 41+ (Maks R9)' },
  { minAr: 44, maxRarity: 10, label: 'AR 44+ (Maks R10)' },
  { minAr: 47, maxRarity: 11, label: 'AR 47+ (Maks R11)' },
  { minAr: 52, maxRarity: 12, label: 'AR 52+ (Maks R12)' },
  { minAr: 54, maxRarity: 13, label: 'AR 54+ (Maks R13)' },
  { minAr: 56, maxRarity: 14, label: 'AR 56+ (Maks R14)' },
];

/**
 * Verified Ecological Rank -> Keepsake & Buddy level caps
 * Source: gacha.gg/monster-hunter-outlanders/progression
 */
export const ECO_RANK_PROGRESSION: EcoRankInfo[] = [
  { ecoRank: 1, minAr: 1, keepsakeCap: 30, buddyCap: 20, monsterStars: '1★' },
  { ecoRank: 2, minAr: 15, keepsakeCap: 30, buddyCap: 30, monsterStars: '2★', challenge: 'Barroth' },
  { ecoRank: 3, minAr: 20, keepsakeCap: 40, buddyCap: 40, monsterStars: '4★', challenge: 'Anjanath' },
  { ecoRank: 4, minAr: 25, keepsakeCap: 50, buddyCap: 50, monsterStars: '6★' },
  { ecoRank: 5, minAr: 30, keepsakeCap: 60, buddyCap: 60, monsterStars: '8★', challenge: 'Radiant Barroth' },
  { ecoRank: 6, minAr: 35, keepsakeCap: 70, buddyCap: 60, monsterStars: '10★' },
  { ecoRank: 7, minAr: 40, keepsakeCap: 70, buddyCap: 70, monsterStars: '11★', challenge: 'Radiant Paolumu' },
  { ecoRank: 8, minAr: 45, keepsakeCap: 80, buddyCap: 70, monsterStars: '12★', challenge: 'Radiant Tobi-Kadachi' },
  { ecoRank: 9, minAr: 50, keepsakeCap: 80, buddyCap: 80, monsterStars: '13★', challenge: 'Radiant Anjanath' },
  { ecoRank: 10, minAr: 55, keepsakeCap: 80, buddyCap: 80, monsterStars: '16★', challenge: 'Radiant Diablos' },
];

export const WEAPON_TYPES: WeaponType[] = [
  'Long Sword',
  'Great Sword',
  'Dual Blades',
  'Lance',
  'Hammer',
  'Charge Blade',
  'Bow',
  'Heavy Bowgun',
];

export const GEAR_CATEGORY_LABELS: Record<GearCategory, string> = {
  weapon: 'Weapon',
  head: 'Helm (Head)',
  chest: 'Mail (Chest)',
  arms: 'Vambraces (Arms)',
  waist: 'Coil (Waist)',
  legs: 'Greaves (Legs)',
};

export interface MonsterTreeDef {
  id: string;
  name: string;
  kind: 'standard' | 'radiant' | 'ore_bone' | 'apex_luminous';
  /** Base starting rarity of this tree */
  baseRarity: number;
  /**
   * Part Roman numeral alignment verified from gacha.gg & gamewith.jp:
   * - 'early': R1-4=I, R5-6=II, R7-8=III, R9-10=IV, R11-12=V, R13-14=VI (starts R1/R2)
   * - 'shifted': R3-5=I, R6-7=II, R8-9=III, R10-11=IV, R12-13=V, R14=VI (starts R3+)
   * - 'flat': non-tiered gathering item like Iron Ore
   */
  tierAlignment: 'early' | 'shifted' | 'flat';
  /** Parts used per equipment slot (weapon, head, chest, arms, waist, legs) */
  partsBySlot: Record<GearCategory, string[]>;
}

/**
 * Verified Monster / Equipment Trees from gacha.gg & gamewith.jp
 */
export const MONSTER_TREES: MonsterTreeDef[] = [
  {
    id: 'great-jagras',
    name: 'Great Jagras · R1+',
    kind: 'standard',
    baseRarity: 1,
    tierAlignment: 'early',
    partsBySlot: {
      weapon: ['Great Jagras Scale', 'Great Jagras Hide'],
      head: ['Great Jagras Scale', 'Great Jagras Mane'],
      chest: ['Great Jagras Scale', 'Great Jagras Hide'],
      arms: ['Great Jagras Hide', 'Great Jagras Claw'],
      waist: ['Great Jagras Scale', 'Great Jagras Mane'],
      legs: ['Great Jagras Hide', 'Great Jagras Claw'],
    },
  },
  {
    id: 'iron-ore',
    name: 'Iron / Ore · R1+',
    kind: 'ore_bone',
    baseRarity: 1,
    tierAlignment: 'flat',
    partsBySlot: {
      weapon: ['Iron Ore'],
      head: ['Iron Ore'],
      chest: ['Iron Ore'],
      arms: ['Iron Ore'],
      waist: ['Iron Ore'],
      legs: ['Iron Ore'],
    },
  },
  {
    id: 'kulu-ya-ku',
    name: 'Kulu-Ya-Ku · R1+',
    kind: 'standard',
    baseRarity: 1,
    tierAlignment: 'early',
    partsBySlot: {
      weapon: ['Kulu-Ya-Ku Scale', 'Kulu-Ya-Ku Beak'],
      head: ['Kulu-Ya-Ku Scale', 'Kulu-Ya-Ku Plume'],
      chest: ['Kulu-Ya-Ku Scale', 'Kulu-Ya-Ku Hide'],
      arms: ['Kulu-Ya-Ku Hide', 'Kulu-Ya-Ku Plume'],
      waist: ['Kulu-Ya-Ku Scale', 'Kulu-Ya-Ku Hide'],
      legs: ['Kulu-Ya-Ku Scale', 'Kulu-Ya-Ku Plume'],
    },
  },
  {
    id: 'pukei-pukei',
    name: 'Pukei-Pukei · R1+',
    kind: 'standard',
    baseRarity: 1,
    tierAlignment: 'early',
    partsBySlot: {
      weapon: ['Pukei-Pukei Scale', 'Pukei-Pukei Quill'],
      head: ['Pukei-Pukei Scale', 'Pukei-Pukei Quill'],
      chest: ['Pukei-Pukei Scale', 'Pukei-Pukei Shell'],
      arms: ['Pukei-Pukei Scale', 'Pukei-Pukei Sac'],
      waist: ['Pukei-Pukei Scale', 'Pukei-Pukei Tail'],
      legs: ['Pukei-Pukei Scale', 'Pukei-Pukei Quill'],
    },
  },
  {
    id: 'jyuratodus',
    name: 'Jyuratodus · R2+',
    kind: 'standard',
    baseRarity: 2,
    tierAlignment: 'early',
    partsBySlot: {
      weapon: ['Jyuratodus Scale', 'Jyuratodus Fin'],
      head: ['Jyuratodus Scale', 'Jyuratodus Shell'],
      chest: ['Jyuratodus Scale', 'Jyuratodus Fin'],
      arms: ['Jyuratodus Shell', 'Jyuratodus Fin'],
      waist: ['Jyuratodus Scale', 'Jyuratodus Shell'],
      legs: ['Jyuratodus Scale', 'Jyuratodus Fin'],
    },
  },
  {
    id: 'anjanath',
    name: 'Anjanath · R3+',
    kind: 'standard',
    baseRarity: 3,
    tierAlignment: 'shifted',
    partsBySlot: {
      weapon: ['Anjanath Pelt', 'Anjanath Fang'],
      head: ['Anjanath Pelt', 'Anjanath Nosebone'],
      chest: ['Anjanath Scale', 'Anjanath Pelt'],
      arms: ['Anjanath Scale', 'Anjanath Fang'],
      waist: ['Anjanath Pelt', 'Anjanath Tail'],
      legs: ['Anjanath Scale', 'Anjanath Pelt'],
    },
  },
  {
    id: 'radiant-rathian',
    name: 'Radiant Rathian · R3+',
    kind: 'radiant',
    baseRarity: 3,
    tierAlignment: 'shifted',
    partsBySlot: {
      weapon: ['Radiant Rathian Scale', 'Radiant Rathian Shell'],
      head: ['Radiant Rathian Shell'],
      chest: ['Radiant Rathian Scale', 'Radiant Rathian Shell'],
      arms: ['Radiant Rathian Scale', 'Radiant Rathian Webbing', 'Radiant Rathian Plate'],
      waist: ['Radiant Rathian Scale', 'Radiant Rathian Webbing', 'Radiant Rathian Spike'],
      legs: ['Radiant Rathian Shell'],
    },
  },
  {
    id: 'radiant-anjanath',
    name: 'Radiant Anjanath · R5+',
    kind: 'radiant',
    baseRarity: 5,
    tierAlignment: 'shifted',
    partsBySlot: {
      weapon: ['Radiant Anjanath Pelt', 'Radiant Anjanath Fang'],
      head: ['Radiant Anjanath Pelt', 'Radiant Anjanath Nosebone'],
      chest: ['Radiant Anjanath Scale', 'Radiant Anjanath Pelt'],
      arms: ['Radiant Anjanath Scale', 'Radiant Anjanath Fang'],
      waist: ['Radiant Anjanath Pelt', 'Radiant Anjanath Tail'],
      legs: ['Radiant Anjanath Scale', 'Radiant Anjanath Pelt'],
    },
  },
  {
    id: 'tobi-kadachi',
    name: 'Tobi-Kadachi · R5+',
    kind: 'standard',
    baseRarity: 5,
    tierAlignment: 'shifted',
    partsBySlot: {
      weapon: ['Tobi-Kadachi Pelt', 'Tobi-Kadachi Claw'],
      head: ['Tobi-Kadachi Pelt', 'Tobi-Kadachi Electrode'],
      chest: ['Tobi-Kadachi Scale', 'Tobi-Kadachi Pelt'],
      arms: ['Tobi-Kadachi Pelt', 'Tobi-Kadachi Claw'],
      waist: ['Tobi-Kadachi Scale', 'Tobi-Kadachi Membrane'],
      legs: ['Tobi-Kadachi Scale', 'Tobi-Kadachi Pelt'],
    },
  },
  {
    id: 'rathian',
    name: 'Rathian · R6+',
    kind: 'standard',
    baseRarity: 6,
    tierAlignment: 'shifted',
    partsBySlot: {
      weapon: ['Rathian Scale', 'Rathian Shell'],
      head: ['Rathian Shell'],
      chest: ['Rathian Scale', 'Rathian Shell'],
      arms: ['Rathian Scale', 'Rathian Webbing', 'Rathian Plate'],
      waist: ['Rathian Scale', 'Rathian Webbing', 'Rathian Spike'],
      legs: ['Rathian Shell'],
    },
  },
  {
    id: 'rathalos',
    name: 'Rathalos · R6+',
    kind: 'standard',
    baseRarity: 6,
    tierAlignment: 'shifted',
    partsBySlot: {
      weapon: ['Rathalos Scale', 'Rathalos Shell'],
      head: ['Rathalos Shell', 'Rathalos Plate'],
      chest: ['Rathalos Scale', 'Rathalos Shell'],
      arms: ['Rathalos Scale', 'Rathalos Webbing'],
      waist: ['Rathalos Scale', 'Rathalos Marrow'],
      legs: ['Rathalos Scale', 'Rathalos Shell'],
    },
  },
  {
    id: 'diablos',
    name: 'Diablos · R7+',
    kind: 'standard',
    baseRarity: 7,
    tierAlignment: 'shifted',
    partsBySlot: {
      weapon: ['Diablos Shell', 'Diablos Fang'],
      head: ['Diablos Shell', 'Twisted Horn'],
      chest: ['Diablos Shell', 'Diablos Ridge'],
      arms: ['Diablos Shell', 'Diablos Fang'],
      waist: ['Diablos Shell', 'Diablos Tailcase'],
      legs: ['Diablos Shell', 'Diablos Ridge'],
    },
  },
  {
    id: 'legiana',
    name: 'Legiana · R8+',
    kind: 'standard',
    baseRarity: 8,
    tierAlignment: 'shifted',
    partsBySlot: {
      weapon: ['Legiana Hide', 'Legiana Claw'],
      head: ['Legiana Hide', 'Legiana Scale'],
      chest: ['Legiana Hide', 'Legiana Webbing'],
      arms: ['Legiana Hide', 'Legiana Claw'],
      waist: ['Legiana Scale', 'Legiana Tail Webbing'],
      legs: ['Legiana Hide', 'Legiana Scale'],
    },
  },
  {
    id: 'radiant-legiana',
    name: 'Radiant Legiana · R11+',
    kind: 'radiant',
    baseRarity: 11,
    tierAlignment: 'shifted',
    partsBySlot: {
      weapon: ['Radiant Legiana Hide', 'Radiant Legiana Claw'],
      head: ['Radiant Legiana Hide', 'Radiant Legiana Scale'],
      chest: ['Radiant Legiana Hide', 'Radiant Legiana Webbing'],
      arms: ['Radiant Legiana Hide', 'Radiant Legiana Claw'],
      waist: ['Radiant Legiana Scale', 'Radiant Legiana Webbing'],
      legs: ['Radiant Legiana Hide', 'Radiant Legiana Scale'],
    },
  },
  {
    id: 'apex-luminous',
    name: 'Apex Luminous · R9–R14',
    kind: 'apex_luminous',
    baseRarity: 9,
    tierAlignment: 'flat',
    partsBySlot: {
      weapon: [],
      head: [],
      chest: [],
      arms: [],
      waist: [],
      legs: [],
    },
  },
];

/**
 * Verified Universal Upgrade Step Table (R1 -> R14) for Standard & Radiant Weapon/Armor
 * Source: gacha.gg/monster-hunter-outlanders/weapons & gamewith.jp
 */
export interface VerifiedRarityStep {
  toRarity: number;
  jadeTier: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
  jadeQty: number;
  partQty: number;
  /** Radiant Crystal is required ONLY for Weapons at R12, R13, R14 (Armor = 0) */
  weaponRadiantCrystal: number;
  /** Roman numeral tier for early-start (R1/R2) vs shifted-start (R3+) gear */
  partTierEarly: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
  partTierShifted: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
}

export const VERIFIED_RARITY_STEPS: VerifiedRarityStep[] = [
  { toRarity: 1, jadeTier: 'I', jadeQty: 1, partQty: 1, weaponRadiantCrystal: 0, partTierEarly: 'I', partTierShifted: 'I' },
  { toRarity: 2, jadeTier: 'I', jadeQty: 1, partQty: 1, weaponRadiantCrystal: 0, partTierEarly: 'I', partTierShifted: 'I' },
  { toRarity: 3, jadeTier: 'I', jadeQty: 1, partQty: 1, weaponRadiantCrystal: 0, partTierEarly: 'I', partTierShifted: 'I' },
  { toRarity: 4, jadeTier: 'I', jadeQty: 1, partQty: 1, weaponRadiantCrystal: 0, partTierEarly: 'I', partTierShifted: 'I' },
  { toRarity: 5, jadeTier: 'II', jadeQty: 1, partQty: 2, weaponRadiantCrystal: 0, partTierEarly: 'II', partTierShifted: 'I' },
  { toRarity: 6, jadeTier: 'II', jadeQty: 1, partQty: 2, weaponRadiantCrystal: 0, partTierEarly: 'II', partTierShifted: 'II' },
  { toRarity: 7, jadeTier: 'III', jadeQty: 2, partQty: 3, weaponRadiantCrystal: 0, partTierEarly: 'III', partTierShifted: 'II' },
  { toRarity: 8, jadeTier: 'III', jadeQty: 2, partQty: 3, weaponRadiantCrystal: 0, partTierEarly: 'III', partTierShifted: 'III' },
  { toRarity: 9, jadeTier: 'IV', jadeQty: 2, partQty: 3, weaponRadiantCrystal: 0, partTierEarly: 'IV', partTierShifted: 'III' },
  { toRarity: 10, jadeTier: 'IV', jadeQty: 2, partQty: 3, weaponRadiantCrystal: 0, partTierEarly: 'IV', partTierShifted: 'IV' },
  { toRarity: 11, jadeTier: 'V', jadeQty: 4, partQty: 4, weaponRadiantCrystal: 0, partTierEarly: 'V', partTierShifted: 'IV' },
  { toRarity: 12, jadeTier: 'V', jadeQty: 4, partQty: 4, weaponRadiantCrystal: 12, partTierEarly: 'V', partTierShifted: 'V' },
  { toRarity: 13, jadeTier: 'VI', jadeQty: 4, partQty: 4, weaponRadiantCrystal: 15, partTierEarly: 'VI', partTierShifted: 'V' },
  { toRarity: 14, jadeTier: 'VI', jadeQty: 4, partQty: 4, weaponRadiantCrystal: 20, partTierEarly: 'VI', partTierShifted: 'VI' },
];

/**
 * Verified Apex / Luminous Weapon Table (Luminous Durandal, Dawnlit Joyeuse, etc.)
 * Source: gacha.gg/monster-hunter-outlanders/weapons
 */
export const APEX_LUMINOUS_FORGE = {
  zenny: 0,
  radiantGem: 1,
  radiantCrystal: 12,
};

export const APEX_LUMINOUS_STEPS: Record<
  number,
  { zenny: number; radiantCrystal: number }
> = {
  10: { zenny: 80000, radiantCrystal: 8 },
  11: { zenny: 100000, radiantCrystal: 10 },
  12: { zenny: 120000, radiantCrystal: 12 },
  13: { zenny: 150000, radiantCrystal: 15 },
  14: { zenny: 200000, radiantCrystal: 20 },
};

/**
 * Verified Keepsake Level & Ascension Phases (0 -> 80) for SSR/Fated and SR Adventurers
 * Source: gacha.gg/monster-hunter-outlanders/planner (datamined)
 */
export interface KeepsakePhase {
  from: KeepsakeMilestone;
  to: KeepsakeMilestone;
  nodesZenny: number;
  dewName: 'Verdant Dew' | 'Aqua Dew' | 'Mystic Dew';
  dewQty: number;
  ascensionEcoRank: number | null;
  ascensionZenny: number;
  amberName: 'Clear Amber' | 'Gleam Amber' | 'Shimmer Amber' | null;
  amberQty: number;
}

export const KEEPSAKE_MILESTONES: KeepsakeMilestone[] = [0, 20, 30, 40, 50, 60, 70, 80];

export const KEEPSAKE_PHASES: Record<AdventurerRarity, KeepsakePhase[]> = {
  SSR: [
    { from: 0, to: 20, nodesZenny: 29000, dewName: 'Verdant Dew', dewQty: 29, ascensionEcoRank: null, ascensionZenny: 0, amberName: null, amberQty: 0 },
    { from: 20, to: 30, nodesZenny: 40000, dewName: 'Verdant Dew', dewQty: 40, ascensionEcoRank: 1, ascensionZenny: 9000, amberName: 'Clear Amber', amberQty: 3 },
    { from: 30, to: 40, nodesZenny: 80000, dewName: 'Verdant Dew', dewQty: 80, ascensionEcoRank: 3, ascensionZenny: 18000, amberName: 'Clear Amber', amberQty: 6 },
    { from: 40, to: 50, nodesZenny: 160000, dewName: 'Aqua Dew', dewQty: 40, ascensionEcoRank: 4, ascensionZenny: 54000, amberName: 'Gleam Amber', amberQty: 6 },
    { from: 50, to: 60, nodesZenny: 320000, dewName: 'Aqua Dew', dewQty: 80, ascensionEcoRank: 5, ascensionZenny: 81000, amberName: 'Gleam Amber', amberQty: 9 },
    { from: 60, to: 70, nodesZenny: 640000, dewName: 'Aqua Dew', dewQty: 160, ascensionEcoRank: 6, ascensionZenny: 162000, amberName: 'Shimmer Amber', amberQty: 6 },
    { from: 70, to: 80, nodesZenny: 1600000, dewName: 'Mystic Dew', dewQty: 100, ascensionEcoRank: 8, ascensionZenny: 324000, amberName: 'Shimmer Amber', amberQty: 12 },
  ],
  SR: [
    { from: 0, to: 20, nodesZenny: 19000, dewName: 'Verdant Dew', dewQty: 19, ascensionEcoRank: null, ascensionZenny: 0, amberName: null, amberQty: 0 },
    { from: 20, to: 30, nodesZenny: 30000, dewName: 'Verdant Dew', dewQty: 30, ascensionEcoRank: 1, ascensionZenny: 6000, amberName: 'Clear Amber', amberQty: 2 },
    { from: 30, to: 40, nodesZenny: 50000, dewName: 'Verdant Dew', dewQty: 50, ascensionEcoRank: 3, ascensionZenny: 12000, amberName: 'Clear Amber', amberQty: 4 },
    { from: 40, to: 50, nodesZenny: 120000, dewName: 'Aqua Dew', dewQty: 30, ascensionEcoRank: 4, ascensionZenny: 36000, amberName: 'Gleam Amber', amberQty: 4 },
    { from: 50, to: 60, nodesZenny: 200000, dewName: 'Aqua Dew', dewQty: 50, ascensionEcoRank: 5, ascensionZenny: 54000, amberName: 'Gleam Amber', amberQty: 6 },
    { from: 60, to: 70, nodesZenny: 400000, dewName: 'Aqua Dew', dewQty: 100, ascensionEcoRank: 6, ascensionZenny: 108000, amberName: 'Shimmer Amber', amberQty: 4 },
    { from: 70, to: 80, nodesZenny: 960000, dewName: 'Mystic Dew', dewQty: 60, ascensionEcoRank: 8, ascensionZenny: 216000, amberName: 'Shimmer Amber', amberQty: 8 },
  ],
};

export const ADVENTURER_PRESETS: Array<{ name: string; rarity: AdventurerRarity }> = [
  { name: 'Fated Adventurer', rarity: 'SSR' },
  { name: 'Midori', rarity: 'SSR' },
  { name: 'Arkaya', rarity: 'SSR' },
  { name: 'Freya', rarity: 'SSR' },
  { name: 'Haze', rarity: 'SSR' },
  { name: 'Keres', rarity: 'SSR' },
  { name: 'Luka', rarity: 'SSR' },
  { name: 'Pepper', rarity: 'SSR' },
  { name: 'Pyro', rarity: 'SSR' },
  { name: 'Rhodes', rarity: 'SSR' },
  { name: 'Luxheart', rarity: 'SR' },
  { name: 'Madelyn', rarity: 'SR' },
  { name: 'Ouyang Varen', rarity: 'SR' },
  { name: 'Raya', rarity: 'SR' },
  { name: 'Ryunosuke', rarity: 'SR' },
];

/**
 * Verified Visage Card Upgrade Table (Level 1 -> 10, Quality 2/3/4)
 * Source: gacha.gg/monster-hunter-outlanders/planner (datamined)
 */
export const VISAGE_PIGMENTS = [
  { name: 'Luminous Pigment', exp: 5000 },
  { name: 'Scale Pigment', exp: 2000 },
  { name: 'Mineral Pigment', exp: 500 },
  { name: 'Rough Pigment', exp: 100 },
] as const;

export const VISAGE_QUALITY_LABELS: Record<VisageQuality, string> = {
  2: 'Quality 2 · Fine',
  3: 'Quality 3 · Rare',
  4: 'Quality 4 · Epic',
};

export const VISAGE_LEVEL_COSTS: Record<
  VisageQuality,
  Array<{ level: number; exp: number; zenny: number; power: number }>
> = {
  2: [
    { level: 1, exp: 0, zenny: 0, power: 45 },
    { level: 2, exp: 200, zenny: 480, power: 48 },
    { level: 3, exp: 400, zenny: 960, power: 52 },
    { level: 4, exp: 400, zenny: 960, power: 55 },
    { level: 5, exp: 600, zenny: 1440, power: 58 },
    { level: 6, exp: 600, zenny: 1440, power: 62 },
    { level: 7, exp: 800, zenny: 1920, power: 65 },
    { level: 8, exp: 1000, zenny: 2400, power: 68 },
    { level: 9, exp: 2000, zenny: 4800, power: 72 },
    { level: 10, exp: 2000, zenny: 4800, power: 75 },
  ],
  3: [
    { level: 1, exp: 0, zenny: 0, power: 58 },
    { level: 2, exp: 800, zenny: 1920, power: 69 },
    { level: 3, exp: 1600, zenny: 3840, power: 79 },
    { level: 4, exp: 1600, zenny: 3840, power: 89 },
    { level: 5, exp: 2400, zenny: 5760, power: 99 },
    { level: 6, exp: 2400, zenny: 5760, power: 109 },
    { level: 7, exp: 3200, zenny: 7680, power: 119 },
    { level: 8, exp: 4000, zenny: 9600, power: 130 },
    { level: 9, exp: 8000, zenny: 19200, power: 140 },
    { level: 10, exp: 8000, zenny: 19200, power: 150 },
  ],
  4: [
    { level: 1, exp: 0, zenny: 0, power: 118 },
    { level: 2, exp: 2000, zenny: 4800, power: 139 },
    { level: 3, exp: 4000, zenny: 9600, power: 159 },
    { level: 4, exp: 4000, zenny: 9600, power: 179 },
    { level: 5, exp: 6000, zenny: 14400, power: 199 },
    { level: 6, exp: 6000, zenny: 14400, power: 219 },
    { level: 7, exp: 8000, zenny: 19200, power: 239 },
    { level: 8, exp: 10000, zenny: 24000, power: 260 },
    { level: 9, exp: 20000, zenny: 48000, power: 280 },
    { level: 10, exp: 20000, zenny: 48000, power: 300 },
  ],
};

export const ELEMENT_LABELS: Record<ElementType, string> = {
  fire: 'Fire',
  water: 'Water',
  thunder: 'Thunder',
  ice: 'Ice',
  dragon: 'Dragon',
};

/**
 * Verified Monster Hunter Outlanders Monster Intel (Elemental Weaknesses, Aesoland Habitats, Weak Points & Tips)
 * Sources: GameWith.ai, ESO-UI / MHO Wikis, BlueStacks / Community Guides
 */
export const MONSTER_INTEL: Record<string, MonsterIntel> = {
  'great-jagras': {
    species: 'Fanged Wyvern',
    primaryWeaknesses: ['fire'],
    secondaryWeaknesses: ['thunder', 'ice'],
    habitats: ['Giantwood Locale', 'Mistwood', 'Muddy Swamp'],
    weakPoints: 'Kepala · Perut',
    huntTip: 'Incar perut saat membengkak untuk memicu topple cepat',
  },
  'kulu-ya-ku': {
    species: 'Bird Wyvern',
    primaryWeaknesses: ['water'],
    secondaryWeaknesses: ['thunder'],
    habitats: ['Giantwood Locale', 'Searing Plains'],
    weakPoints: 'Kepala · Cakar Depan',
    huntTip: 'Serang cakar depan saat memegang batu agar perisainya terlepas',
  },
  'pukei-pukei': {
    species: 'Bird Wyvern',
    primaryWeaknesses: ['thunder'],
    secondaryWeaknesses: ['fire', 'ice'],
    habitats: ['Giantwood Locale', 'Muddy Swamp', 'Searing Plains'],
    weakPoints: 'Kepala · Sayap · Ekor',
    huntTip: 'Potong ekor lebih awal untuk meredam semburan racunnya',
  },
  jyuratodus: {
    species: 'Piscine Wyvern',
    primaryWeaknesses: ['thunder', 'water'],
    secondaryWeaknesses: ['fire'],
    habitats: ['Muddy Swamp', 'Searing Plains'],
    weakPoints: 'Kepala · Ekor',
    huntTip: 'Gunakan Water untuk meluruhkan armor lumpur, lalu habisi dengan Thunder',
  },
  anjanath: {
    species: 'Brute Wyvern',
    primaryWeaknesses: ['water'],
    secondaryWeaknesses: ['ice', 'thunder'],
    habitats: ['Searing Plains', 'Giantwood Locale'],
    weakPoints: 'Tenggorokan · Kepala · Ekor',
    huntTip: 'Incar tenggorokan saat menyala api untuk memicu knockdown panjang',
  },
  'radiant-rathian': {
    species: 'Radiant Flying Wyvern',
    primaryWeaknesses: ['thunder', 'dragon'],
    secondaryWeaknesses: [],
    habitats: ['Mistwood', 'Searing Plains', 'Grand Archipelago'],
    weakPoints: 'Kepala · Ekor',
    huntTip: 'Potong ekornya secepat mungkin untuk menghentikan genangan racun Radiant',
  },
  'radiant-anjanath': {
    species: 'Radiant Brute Wyvern',
    primaryWeaknesses: ['water'],
    secondaryWeaknesses: ['ice'],
    habitats: ['Searing Plains', 'Outlands'],
    weakPoints: 'Tenggorokan (Overcharged) · Kepala',
    huntTip: 'Pecahkan titik lemah Radiant yang menyala saat mode thermal aktif',
  },
  'tobi-kadachi': {
    species: 'Fanged Wyvern',
    primaryWeaknesses: ['water'],
    secondaryWeaknesses: ['fire', 'ice'],
    habitats: ['Mistwood', 'Giantwood Locale'],
    weakPoints: 'Ekor · Kepala',
    huntTip: 'Fokus serang ekor untuk memutus muatan listrik statis di bulunya',
  },
  rathian: {
    species: 'Flying Wyvern',
    primaryWeaknesses: ['dragon', 'thunder'],
    secondaryWeaknesses: [],
    habitats: ['Searing Plains', 'Giantwood Locale'],
    weakPoints: 'Kepala · Sayap · Ekor',
    huntTip: 'Potong ekor lebih awal agar serangan backflip tidak menyebar racun',
  },
  rathalos: {
    species: 'Flying Wyvern',
    primaryWeaknesses: ['dragon', 'thunder'],
    secondaryWeaknesses: [],
    habitats: ['Grand Archipelago', 'Giantwood Locale'],
    weakPoints: 'Kepala · Sayap · Ekor',
    huntTip: 'Pecahkan sayap atau jatuhkan saat terbang agar lebih mudah diserang',
  },
  diablos: {
    species: 'Flying Wyvern',
    primaryWeaknesses: ['ice'],
    secondaryWeaknesses: ['water', 'dragon'],
    habitats: ['Searing Plains'],
    weakPoints: 'Perut · Sayap · Kepala',
    huntTip: 'Waspadai serangan gali tanah; hancurkan tanduk untuk peluang Twisted Horn',
  },
  legiana: {
    species: 'Flying Wyvern',
    primaryWeaknesses: ['thunder'],
    secondaryWeaknesses: ['fire'],
    habitats: ['Grand Archipelago'],
    weakPoints: 'Kepala · Sayap · Ekor',
    huntTip: 'Pecahkan sayap untuk mengurangi serangan udara dan efek Iceblight',
  },
  'radiant-legiana': {
    species: 'Radiant Flying Wyvern',
    primaryWeaknesses: ['fire'],
    secondaryWeaknesses: [],
    habitats: ['Grand Archipelago'],
    weakPoints: 'Kepala · Sayap',
    huntTip: 'Bawa elemen Fire (bukan Thunder) dan hancurkan fase es untuk jendela burst',
  },
};
