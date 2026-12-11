export type GearCategory =
  | 'weapon'
  | 'head'
  | 'chest'
  | 'arms'
  | 'waist'
  | 'legs';

export type WeaponType =
  | 'Long Sword'
  | 'Great Sword'
  | 'Dual Blades'
  | 'Lance'
  | 'Hammer'
  | 'Charge Blade'
  | 'Bow'
  | 'Heavy Bowgun';

export type MaterialCategory =
  | 'currency'
  | 'jade_crystal'
  | 'monster'
  | 'ore_bone'
  | 'dew'
  | 'amber'
  | 'pigment'
  | 'custom';

export interface MaterialItem {
  id: string;
  name: string;
  category: MaterialCategory;
  amount: number;
}

export interface GearPlan {
  id: string;
  name: string;
  category: GearCategory;
  weaponType?: WeaponType;
  /** References MONSTER_TREES[].id (includes normal, radiant, iron/ore, and apex_luminous) */
  monsterTree: string;
  /** Whether to include initial Forging materials at currentRarity */
  includeForge: boolean;
  currentRarity: number; // 1 - 14
  targetRarity: number; // 1 - 14
  enabled: boolean;
  customMaterials?: MaterialItem[];
  useCustomMaterials: boolean;
  customZenny?: number;
}

export type AdventurerRarity = 'SSR' | 'SR';

export type KeepsakeMilestone = 0 | 20 | 30 | 40 | 50 | 60 | 70 | 80;

export interface AdventurerPlan {
  id: string;
  name: string;
  rarity: AdventurerRarity;
  currentLevel: KeepsakeMilestone;
  targetLevel: KeepsakeMilestone;
  /** Include Ascension material at currentLevel cap (e.g., if stuck at Lv 20 and haven't ascended yet) */
  includeStartAscension: boolean;
  enabled: boolean;
}

export type VisageQuality = 2 | 3 | 4;

export interface VisagePlan {
  id: string;
  name: string;
  quality: VisageQuality;
  currentLevel: number; // 1 - 10
  targetLevel: number; // 1 - 10
  enabled: boolean;
}

export interface InventoryMap {
  [materialKey: string]: number;
}

export interface AggregatedMaterial {
  key: string;
  name: string;
  category: MaterialCategory;
  required: number;
  owned: number;
  missing: number;
  sources: string[];
}

export interface ArCapInfo {
  minAr: number;
  maxRarity: number;
  label: string;
}

export interface EcoRankInfo {
  ecoRank: number;
  minAr: number;
  keepsakeCap: KeepsakeMilestone;
  buddyCap: number;
  monsterStars: string;
  challenge?: string;
}

export type ElementType = 'fire' | 'water' | 'thunder' | 'ice' | 'dragon';

export interface MonsterIntel {
  species: string;
  primaryWeaknesses: ElementType[];
  secondaryWeaknesses: ElementType[];
  habitats: string[];
  weakPoints: string;
  huntTip: string;
}

export type HuntEstimationMode = 'parallel' | 'conservative';

export type MonsterPartTier = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'Umum';

export interface MonsterTierHuntPlan {
  tier: MonsterPartTier;
  rarityRangeLabel: string;
  parts: AggregatedMaterial[];
  totalRequired: number;
  totalOwned: number;
  totalMissing: number;
  estHunts: number;
}

export interface MonsterHuntPlan {
  monsterId: string;
  monsterName: string;
  kind: 'standard' | 'radiant' | 'custom';
  baseRarity: number;
  intel?: MonsterIntel;
  tiers: MonsterTierHuntPlan[];
  totalPartsRequired: number;
  totalPartsOwned: number;
  totalPartsMissing: number;
  totalEstHunts: number;
  gearsUsing: string[];
}

export interface HuntBoardSummary {
  monsters: MonsterHuntPlan[];
  totalHunts: number;
  remainingMonsters: number;
  completedMonsters: number;
  radiantRaidMaterials: AggregatedMaterial[];
  jadeMaterials: AggregatedMaterial[];
  gatheringMaterials: AggregatedMaterial[];
}
