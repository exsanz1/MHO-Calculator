import {
  APEX_LUMINOUS_FORGE,
  APEX_LUMINOUS_STEPS,
  AR_RARITY_CAPS,
  ECO_RANK_PROGRESSION,
  KEEPSAKE_PHASES,
  MONSTER_INTEL,
  MONSTER_TREES,
  VERIFIED_RARITY_STEPS,
  VISAGE_LEVEL_COSTS,
  VISAGE_PIGMENTS,
} from '../data/mhoPresets';
import type {
  AdventurerPlan,
  AggregatedMaterial,
  GearPlan,
  HuntBoardSummary,
  HuntEstimationMode,
  InventoryMap,
  KeepsakeMilestone,
  MaterialCategory,
  MaterialItem,
  MonsterHuntPlan,
  MonsterPartTier,
  MonsterTierHuntPlan,
  VisagePlan,
} from '../types/mho';

export function getMaxRarityForAr(ar: number): number {
  let maxRarity = 2;
  for (const cap of AR_RARITY_CAPS) {
    if (ar >= cap.minAr) {
      maxRarity = cap.maxRarity;
    }
  }
  return maxRarity;
}

export function getRequiredArForRarity(rarity: number): number {
  const found = AR_RARITY_CAPS.find((c) => c.maxRarity >= rarity);
  return found ? found.minAr : 56;
}

export function getEcoInfoForAr(ar: number) {
  let current = ECO_RANK_PROGRESSION[0];
  for (const row of ECO_RANK_PROGRESSION) {
    if (ar >= row.minAr) {
      current = row;
    }
  }
  return current;
}

export function getRequiredEcoForKeepsake(level: KeepsakeMilestone): number {
  const found = ECO_RANK_PROGRESSION.find((e) => e.keepsakeCap >= level);
  return found ? found.ecoRank : 8;
}

export function calculateGearCost(plan: GearPlan): {
  zenny: number;
  materials: MaterialItem[];
} {
  if (plan.useCustomMaterials && plan.customMaterials) {
    return {
      zenny: plan.customZenny ?? 0,
      materials: plan.customMaterials.filter((m) => m.amount > 0),
    };
  }

  const tree =
    MONSTER_TREES.find((t) => t.id === plan.monsterTree) ?? MONSTER_TREES[0];

  const from = Math.max(tree.baseRarity, Math.min(14, plan.currentRarity));
  const to = Math.max(from, Math.min(14, plan.targetRarity));

  const map = new Map<string, MaterialItem>();
  let totalZenny = 0;

  const addMat = (name: string, category: MaterialCategory, qty: number) => {
    if (qty <= 0) return;
    const key = name.toLowerCase();
    const existing = map.get(key);
    if (existing) {
      existing.amount += qty;
    } else {
      map.set(key, {
        id: key,
        name,
        category,
        amount: qty,
      });
    }
  };

  // Special case: Apex / Luminous Weapons (R9 -> R14, exact gacha.gg table)
  if (tree.kind === 'apex_luminous') {
    if (plan.includeForge) {
      totalZenny += APEX_LUMINOUS_FORGE.zenny;
      addMat('Radiant Gem', 'jade_crystal', APEX_LUMINOUS_FORGE.radiantGem);
      addMat('Radiant Crystal', 'jade_crystal', APEX_LUMINOUS_FORGE.radiantCrystal);
    }
    for (let r = Math.max(10, from + 1); r <= to; r++) {
      const step = APEX_LUMINOUS_STEPS[r];
      if (!step) continue;
      totalZenny += step.zenny;
      addMat('Radiant Crystal', 'jade_crystal', step.radiantCrystal);
    }
    return { zenny: totalZenny, materials: Array.from(map.values()) };
  }

  // Standard, Radiant, and Iron/Ore Weapons & Armor (verified universal formula)
  const slotParts = tree.partsBySlot[plan.category] ?? tree.partsBySlot.weapon;
  const partCategory: MaterialCategory =
    tree.kind === 'ore_bone' ? 'ore_bone' : 'monster';

  const applyStep = (rarityNum: number, isForgeStep: boolean) => {
    const step = VERIFIED_RARITY_STEPS.find((s) => s.toRarity === rarityNum);
    if (!step) return;

    addMat(`Hunter's Jade ${step.jadeTier}`, 'jade_crystal', step.jadeQty);

    // Radiant Crystal applies ONLY to Weapon upgrades at R12/R13/R14 (not Forging, not Armor)
    if (!isForgeStep && plan.category === 'weapon' && step.weaponRadiantCrystal > 0) {
      addMat('Radiant Crystal', 'jade_crystal', step.weaponRadiantCrystal);
    }

    const romanTier =
      tree.tierAlignment === 'early'
        ? step.partTierEarly
        : step.partTierShifted;

    for (const partBase of slotParts) {
      const fullName =
        tree.tierAlignment === 'flat' ? partBase : `${partBase} ${romanTier}`;
      addMat(fullName, partCategory, step.partQty);
    }
  };

  if (plan.includeForge) {
    applyStep(from, true);
  }

  for (let r = from + 1; r <= to; r++) {
    applyStep(r, false);
  }

  return {
    zenny: totalZenny,
    materials: Array.from(map.values()),
  };
}

export function calculateKeepsakeCost(plan: AdventurerPlan): {
  zenny: number;
  nodesZenny: number;
  ascensionZenny: number;
  requiredEcoRank: number;
  materials: MaterialItem[];
} {
  const phases = KEEPSAKE_PHASES[plan.rarity];
  let nodesZenny = 0;
  let ascensionZenny = 0;
  let requiredEcoRank = 1;
  const map = new Map<string, MaterialItem>();

  const addMat = (name: string, category: MaterialCategory, qty: number) => {
    if (qty <= 0) return;
    const key = name.toLowerCase();
    const existing = map.get(key);
    if (existing) {
      existing.amount += qty;
    } else {
      map.set(key, { id: key, name, category, amount: qty });
    }
  };

  for (const phase of phases) {
    if (phase.from >= plan.currentLevel && phase.to <= plan.targetLevel) {
      // Ascension sits at the start of phase (e.g. phase 20->30 requires ascending at Lv 20)
      const shouldIncludeAsc =
        phase.amberName !== null &&
        (phase.from > plan.currentLevel || plan.includeStartAscension);

      if (shouldIncludeAsc && phase.amberName) {
        ascensionZenny += phase.ascensionZenny;
        addMat(phase.amberName, 'amber', phase.amberQty);
        if (phase.ascensionEcoRank && phase.ascensionEcoRank > requiredEcoRank) {
          requiredEcoRank = phase.ascensionEcoRank;
        }
      }

      nodesZenny += phase.nodesZenny;
      addMat(phase.dewName, 'dew', phase.dewQty);
    }
  }

  return {
    zenny: nodesZenny + ascensionZenny,
    nodesZenny,
    ascensionZenny,
    requiredEcoRank,
    materials: Array.from(map.values()),
  };
}

export function calculateVisageCost(plan: VisagePlan): {
  totalExp: number;
  zenny: number;
  powerGain: number;
  materials: MaterialItem[];
} {
  const rows = VISAGE_LEVEL_COSTS[plan.quality];
  const from = Math.max(1, Math.min(10, plan.currentLevel));
  const to = Math.max(from, Math.min(10, plan.targetLevel));

  let totalExp = 0;
  let zenny = 0;

  for (let lv = from + 1; lv <= to; lv++) {
    const row = rows.find((r) => r.level === lv);
    if (!row) continue;
    totalExp += row.exp;
    zenny += row.zenny;
  }

  const fromPower = rows.find((r) => r.level === from)?.power ?? 0;
  const toPower = rows.find((r) => r.level === to)?.power ?? 0;

  // Greedy pigment breakdown (exact EXP values: 5000 / 2000 / 500 / 100)
  let rem = totalExp;
  const materials: MaterialItem[] = [];
  for (const p of VISAGE_PIGMENTS) {
    const count = Math.floor(rem / p.exp);
    if (count > 0) {
      materials.push({
        id: p.name.toLowerCase(),
        name: p.name,
        category: 'pigment',
        amount: count,
      });
      rem -= count * p.exp;
    }
  }
  if (rem > 0) {
    const last = VISAGE_PIGMENTS[VISAGE_PIGMENTS.length - 1];
    const existing = materials.find((m) => m.name === last.name);
    if (existing) existing.amount += 1;
    else {
      materials.push({
        id: last.name.toLowerCase(),
        name: last.name,
        category: 'pigment',
        amount: 1,
      });
    }
  }

  return {
    totalExp,
    zenny,
    powerGain: Math.max(0, toPower - fromPower),
    materials,
  };
}

export function aggregateAllRequirements(
  gears: GearPlan[],
  adventurers: AdventurerPlan[],
  visages: VisagePlan[],
  inventory: InventoryMap
): {
  totalZenny: number;
  ownedZenny: number;
  missingZenny: number;
  materials: AggregatedMaterial[];
} {
  let totalZenny = 0;
  const matMap = new Map<
    string,
    { name: string; category: MaterialCategory; required: number; sources: Set<string> }
  >();

  const addReq = (
    name: string,
    category: MaterialCategory,
    amount: number,
    sourceLabel: string
  ) => {
    if (amount <= 0) return;
    const key = name.trim().toLowerCase();
    const existing = matMap.get(key);
    if (existing) {
      existing.required += amount;
      existing.sources.add(sourceLabel);
    } else {
      matMap.set(key, {
        name: name.trim(),
        category,
        required: amount,
        sources: new Set([sourceLabel]),
      });
    }
  };

  for (const gear of gears) {
    if (!gear.enabled) continue;
    const cost = calculateGearCost(gear);
    totalZenny += cost.zenny;
    for (const m of cost.materials) {
      addReq(m.name, m.category, m.amount, gear.name);
    }
  }

  for (const adv of adventurers) {
    if (!adv.enabled) continue;
    const cost = calculateKeepsakeCost(adv);
    totalZenny += cost.zenny;
    for (const m of cost.materials) {
      addReq(m.name, m.category, m.amount, `${adv.name} (${adv.rarity})`);
    }
  }

  for (const vis of visages) {
    if (!vis.enabled) continue;
    const cost = calculateVisageCost(vis);
    totalZenny += cost.zenny;
    for (const m of cost.materials) {
      addReq(m.name, m.category, m.amount, vis.name);
    }
  }

  const ownedZenny = Math.max(0, inventory['zenny'] ?? 0);
  const missingZenny = Math.max(0, totalZenny - ownedZenny);

  const categoryOrder: Record<MaterialCategory, number> = {
    jade_crystal: 1,
    monster: 2,
    ore_bone: 3,
    dew: 4,
    amber: 5,
    pigment: 6,
    custom: 7,
    currency: 8,
  };

  const materials: AggregatedMaterial[] = Array.from(matMap.entries())
    .map(([key, val]) => {
      const owned = Math.max(0, inventory[key] ?? 0);
      return {
        key,
        name: val.name,
        category: val.category,
        required: val.required,
        owned,
        missing: Math.max(0, val.required - owned),
        sources: Array.from(val.sources),
      };
    })
    .sort((a, b) => {
      if (a.missing > 0 && b.missing === 0) return -1;
      if (a.missing === 0 && b.missing > 0) return 1;
      const catDiff = categoryOrder[a.category] - categoryOrder[b.category];
      if (catDiff !== 0) return catDiff;
      return a.name.localeCompare(b.name);
    });

  return { totalZenny, ownedZenny, missingZenny, materials };
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('id-ID').format(Math.round(n));
}

const TIER_ORDER: Record<MonsterPartTier, number> = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
  VI: 6,
  Umum: 7,
};

function getRarityRangeForTier(
  tierAlignment: 'early' | 'shifted' | 'flat',
  tier: MonsterPartTier
): string {
  if (tier === 'Umum' || tierAlignment === 'flat') return 'Custom / Umum';
  const matching = VERIFIED_RARITY_STEPS.filter((step) =>
    tierAlignment === 'early'
      ? step.partTierEarly === tier
      : step.partTierShifted === tier
  );
  if (matching.length === 0) return `Tier ${tier}`;
  const minR = matching[0].toRarity;
  const maxR = matching[matching.length - 1].toRarity;
  return minR === maxR ? `Gear R${minR}` : `Gear R${minR}–R${maxR}`;
}

interface MonsterLookupEntry {
  id: string;
  name: string;
  kind: 'standard' | 'radiant';
  baseRarity: number;
  tierAlignment: 'early' | 'shifted' | 'flat';
}

const PART_TO_MONSTER_MAP: Map<string, MonsterLookupEntry> = (() => {
  const map = new Map<string, MonsterLookupEntry>();
  for (const tree of MONSTER_TREES) {
    if (tree.kind !== 'standard' && tree.kind !== 'radiant') continue;
    const cleanName = tree.name.split(' · ')[0];
    const entry: MonsterLookupEntry = {
      id: tree.id,
      name: cleanName,
      kind: tree.kind,
      baseRarity: tree.baseRarity,
      tierAlignment: tree.tierAlignment,
    };
    for (const parts of Object.values(tree.partsBySlot)) {
      for (const part of parts) {
        map.set(part.trim().toLowerCase(), entry);
      }
    }
  }
  return map;
})();

function parseMonsterPartName(name: string): {
  baseName: string;
  tier: MonsterPartTier;
} {
  const match = name.trim().match(/^(.*?)\s+(I|II|III|IV|V|VI)$/);
  if (match) {
    return {
      baseName: match[1].trim(),
      tier: match[2] as MonsterPartTier,
    };
  }
  return { baseName: name.trim(), tier: 'Umum' };
}

/**
 * Computes which monsters need to be hunted, broken down by monster tier (I–VI),
 * and estimates required kills from missing part counts and drops per hunt.
 */
export function aggregateMonsterHunts(
  materials: AggregatedMaterial[],
  avgDropPerHunt: number,
  mode: HuntEstimationMode = 'parallel'
): HuntBoardSummary {
  const safeDrop = Math.max(1, Math.round(avgDropPerHunt));

  interface MonsterBucket {
    id: string;
    name: string;
    kind: 'standard' | 'radiant' | 'custom';
    baseRarity: number;
    tierAlignment: 'early' | 'shifted' | 'flat';
    tiers: Map<MonsterPartTier, AggregatedMaterial[]>;
    gears: Set<string>;
  }

  const monsterMap = new Map<string, MonsterBucket>();
  const radiantRaidMaterials: AggregatedMaterial[] = [];
  const jadeMaterials: AggregatedMaterial[] = [];
  const gatheringMaterials: AggregatedMaterial[] = [];

  for (const mat of materials) {
    if (mat.category === 'monster') {
      const { baseName, tier } = parseMonsterPartName(mat.name);
      const matched = PART_TO_MONSTER_MAP.get(baseName.toLowerCase());

      const bucketId = matched ? matched.id : 'custom-monster';
      let bucket = monsterMap.get(bucketId);
      if (!bucket) {
        bucket = matched
          ? {
              id: matched.id,
              name: matched.name,
              kind: matched.kind,
              baseRarity: matched.baseRarity,
              tierAlignment: matched.tierAlignment,
              tiers: new Map(),
              gears: new Set(),
            }
          : {
              id: 'custom-monster',
              name: 'Monster Custom / Lainnya',
              kind: 'custom',
              baseRarity: 1,
              tierAlignment: 'flat',
              tiers: new Map(),
              gears: new Set(),
            };
        monsterMap.set(bucketId, bucket);
      }

      const tierList = bucket.tiers.get(tier) ?? [];
      tierList.push(mat);
      bucket.tiers.set(tier, tierList);
      for (const src of mat.sources) {
        bucket.gears.add(src);
      }
    } else if (mat.category === 'jade_crystal') {
      if (mat.key.includes('radiant')) {
        radiantRaidMaterials.push(mat);
      } else {
        jadeMaterials.push(mat);
      }
    } else if (mat.category === 'ore_bone') {
      gatheringMaterials.push(mat);
    }
  }

  const monsters: MonsterHuntPlan[] = Array.from(monsterMap.values())
    .map((bucket) => {
      const tiers: MonsterTierHuntPlan[] = Array.from(bucket.tiers.entries())
        .sort(([a], [b]) => TIER_ORDER[a] - TIER_ORDER[b])
        .map(([tier, parts]) => {
          const sortedParts = [...parts].sort((a, b) => {
            if (a.missing > 0 && b.missing === 0) return -1;
            if (a.missing === 0 && b.missing > 0) return 1;
            return b.missing - a.missing;
          });

          const totalRequired = sortedParts.reduce((s, p) => s + p.required, 0);
          const totalOwned = sortedParts.reduce(
            (s, p) => s + Math.min(p.owned, p.required),
            0
          );
          const totalMissing = sortedParts.reduce((s, p) => s + p.missing, 0);

          let estHunts = 0;
          if (totalMissing > 0) {
            if (mode === 'conservative') {
              estHunts = sortedParts.reduce(
                (s, p) =>
                  s + (p.missing > 0 ? Math.ceil(p.missing / safeDrop) : 0),
                0
              );
            } else {
              estHunts = sortedParts.reduce(
                (maxH, p) =>
                  Math.max(
                    maxH,
                    p.missing > 0 ? Math.ceil(p.missing / safeDrop) : 0
                  ),
                0
              );
            }
          }

          return {
            tier,
            rarityRangeLabel: getRarityRangeForTier(bucket.tierAlignment, tier),
            parts: sortedParts,
            totalRequired,
            totalOwned,
            totalMissing,
            estHunts,
          };
        });

      const totalPartsRequired = tiers.reduce((s, t) => s + t.totalRequired, 0);
      const totalPartsOwned = tiers.reduce((s, t) => s + t.totalOwned, 0);
      const totalPartsMissing = tiers.reduce((s, t) => s + t.totalMissing, 0);
      const totalEstHunts = tiers.reduce((s, t) => s + t.estHunts, 0);

      return {
        monsterId: bucket.id,
        monsterName: bucket.name,
        kind: bucket.kind,
        baseRarity: bucket.baseRarity,
        intel: MONSTER_INTEL[bucket.id],
        tiers,
        totalPartsRequired,
        totalPartsOwned,
        totalPartsMissing,
        totalEstHunts,
        gearsUsing: Array.from(bucket.gears),
      };
    })
    .sort((a, b) => {
      if (a.totalEstHunts > 0 && b.totalEstHunts === 0) return -1;
      if (a.totalEstHunts === 0 && b.totalEstHunts > 0) return 1;
      if (b.totalEstHunts !== a.totalEstHunts) {
        return b.totalEstHunts - a.totalEstHunts;
      }
      return a.baseRarity - b.baseRarity;
    });

  const totalHunts = monsters.reduce((s, m) => s + m.totalEstHunts, 0);
  const remainingMonsters = monsters.filter((m) => m.totalEstHunts > 0).length;
  const completedMonsters = monsters.filter((m) => m.totalEstHunts === 0).length;

  return {
    monsters,
    totalHunts,
    remainingMonsters,
    completedMonsters,
    radiantRaidMaterials,
    jadeMaterials,
    gatheringMaterials,
  };
}
