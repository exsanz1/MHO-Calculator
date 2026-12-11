import type { MaterialCategory } from '../types/mho';

export type RarityTierKey =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'heroic'
  | 'master'
  | 'apex'
  | 'radiant';

export interface RarityTierInfo {
  key: RarityTierKey;
  label: string;
}

/**
 * Maps Monster Hunter Outlanders equipment rarity (R1–R14) to its visual tier token.
 */
export function getRarityTier(rarity: number): RarityTierInfo {
  if (rarity <= 2) return { key: 'common', label: 'Iron' };
  if (rarity <= 4) return { key: 'uncommon', label: 'Verdant' };
  if (rarity <= 6) return { key: 'rare', label: 'Azure' };
  if (rarity <= 8) return { key: 'heroic', label: 'Amethyst' };
  if (rarity <= 10) return { key: 'master', label: 'Solar' };
  if (rarity <= 12) return { key: 'apex', label: 'Crimson' };
  return { key: 'radiant', label: 'Radiant' };
}

export function getMaterialCategoryTone(category: MaterialCategory): string {
  switch (category) {
    case 'jade_crystal':
      return 'jade';
    case 'monster':
      return 'monster';
    case 'ore_bone':
      return 'ore';
    case 'dew':
      return 'dew';
    case 'amber':
      return 'amber';
    case 'pigment':
      return 'pigment';
    case 'currency':
      return 'zenny';
    case 'custom':
    default:
      return 'custom';
  }
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'MH';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
