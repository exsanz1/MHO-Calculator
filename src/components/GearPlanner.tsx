import {
  ChevronDown,
  Coins,
  Crosshair,
  Crown,
  Droplets,
  Flame,
  Footprints,
  Hand,
  Layers,
  MapPin,
  Plus,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Swords,
  Trash2,
  TriangleAlert,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  ELEMENT_LABELS,
  GEAR_CATEGORY_LABELS,
  MONSTER_INTEL,
  MONSTER_TREES,
  WEAPON_TYPES,
} from '../data/mhoPresets';
import type {
  ElementType,
  GearCategory,
  GearPlan,
  HuntEstimationMode,
  MaterialCategory,
  MaterialItem,
  WeaponType,
} from '../types/mho';
import {
  aggregateMonsterHunts,
  calculateGearCost,
  formatNumber,
  getRequiredArForRarity,
} from '../utils/calculator';
import {
  getMaterialCategoryTone,
  getRarityTier,
} from '../utils/rarityTheme';
import { RarityTrack } from './RarityTrack';

interface GearPlannerProps {
  gears: GearPlan[];
  maxRarityCap: number;
  avgDropPerHunt: number;
  huntMode: HuntEstimationMode;
  onChange: (next: GearPlan[]) => void;
  onOpenHuntBoard: () => void;
}

const RARITIES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

function SlotIcon({ category }: { category: GearCategory }) {
  switch (category) {
    case 'weapon':
      return <Swords size={18} strokeWidth={1.75} aria-hidden="true" />;
    case 'head':
      return <Crown size={18} strokeWidth={1.75} aria-hidden="true" />;
    case 'chest':
      return <Shield size={18} strokeWidth={1.75} aria-hidden="true" />;
    case 'arms':
      return <Hand size={18} strokeWidth={1.75} aria-hidden="true" />;
    case 'waist':
      return <Layers size={18} strokeWidth={1.75} aria-hidden="true" />;
    case 'legs':
      return <Footprints size={18} strokeWidth={1.75} aria-hidden="true" />;
  }
}

function MiniElementIcon({ element }: { element: ElementType }) {
  switch (element) {
    case 'fire':
      return <Flame size={11} strokeWidth={2} aria-hidden="true" />;
    case 'water':
      return <Droplets size={11} strokeWidth={2} aria-hidden="true" />;
    case 'thunder':
      return <Zap size={11} strokeWidth={2} aria-hidden="true" />;
    case 'ice':
      return <Snowflake size={11} strokeWidth={2} aria-hidden="true" />;
    case 'dragon':
      return <Sparkles size={11} strokeWidth={2} aria-hidden="true" />;
  }
}

export function GearPlanner({
  gears,
  maxRarityCap,
  avgDropPerHunt,
  huntMode,
  onChange,
  onOpenHuntBoard,
}: GearPlannerProps) {
  const [expandedCustomId, setExpandedCustomId] = useState<string | null>(null);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!presetMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setPresetMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPresetMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [presetMenuOpen]);

  const addGear = (category: GearCategory = 'weapon', treeId = 'anjanath') => {
    const tree = MONSTER_TREES.find((t) => t.id === treeId) ?? MONSTER_TREES[0];
    const id = `gear-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const cleanTreeName = tree.name.split(' · ')[0];
    const baseName =
      tree.kind === 'apex_luminous'
        ? 'Luminous Durandal'
        : category === 'weapon'
          ? `${cleanTreeName} Long Sword`
          : `${cleanTreeName} ${GEAR_CATEGORY_LABELS[category].split(' ')[0]}`;

    const startR = tree.baseRarity;
    const targetR = Math.min(14, Math.max(startR + 2, Math.min(maxRarityCap, 11)));

    const newItem: GearPlan = {
      id,
      name: baseName,
      category: tree.kind === 'apex_luminous' ? 'weapon' : category,
      weaponType:
        category === 'weapon' || tree.kind === 'apex_luminous'
          ? tree.kind === 'apex_luminous'
            ? 'Great Sword'
            : 'Long Sword'
          : undefined,
      monsterTree: tree.id,
      includeForge: false,
      currentRarity: startR,
      targetRarity: Math.max(startR, targetR),
      enabled: true,
      useCustomMaterials: false,
    };
    onChange([...gears, newItem]);
    setPresetMenuOpen(false);
  };

  const addFullRathianSet = () => {
    const slots: GearCategory[] = ['head', 'chest', 'arms', 'waist', 'legs'];
    const tree = MONSTER_TREES.find((t) => t.id === 'rathian') ?? MONSTER_TREES[0];
    const created: GearPlan[] = slots.map((cat, idx) => ({
      id: `gear-${Date.now()}-${idx}`,
      name: `Rathian ${GEAR_CATEGORY_LABELS[cat].split(' ')[0]}`,
      category: cat,
      monsterTree: tree.id,
      includeForge: true,
      currentRarity: tree.baseRarity,
      targetRarity: Math.max(tree.baseRarity, Math.min(maxRarityCap, 10)),
      enabled: true,
      useCustomMaterials: false,
    }));
    onChange([...gears, ...created]);
    setPresetMenuOpen(false);
  };

  const updateGear = (id: string, patch: Partial<GearPlan>) => {
    onChange(gears.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  };

  const removeGear = (id: string) => {
    onChange(gears.filter((g) => g.id !== id));
  };

  const enableCustomMode = (gear: GearPlan) => {
    if (!gear.useCustomMaterials) {
      const preset = calculateGearCost({
        ...gear,
        useCustomMaterials: false,
      });
      updateGear(gear.id, {
        useCustomMaterials: true,
        customZenny: preset.zenny,
        customMaterials: preset.materials.map((m) => ({ ...m })),
      });
    }
    setExpandedCustomId(expandedCustomId === gear.id ? null : gear.id);
  };

  const resetToPreset = (gearId: string) => {
    updateGear(gearId, {
      useCustomMaterials: false,
      customMaterials: undefined,
      customZenny: undefined,
    });
    if (expandedCustomId === gearId) {
      setExpandedCustomId(null);
    }
  };

  const updateCustomMaterial = (
    gear: GearPlan,
    index: number,
    patch: Partial<MaterialItem>
  ) => {
    const list = [...(gear.customMaterials ?? [])];
    list[index] = { ...list[index], ...patch };
    updateGear(gear.id, { customMaterials: list });
  };

  const addCustomMaterialRow = (gear: GearPlan) => {
    const list = [...(gear.customMaterials ?? [])];
    list.push({
      id: `custom-${Date.now()}`,
      name: 'Material tambahan',
      category: 'custom',
      amount: 1,
    });
    updateGear(gear.id, { customMaterials: list });
  };

  const removeCustomMaterialRow = (gear: GearPlan, index: number) => {
    const list = [...(gear.customMaterials ?? [])];
    list.splice(index, 1);
    updateGear(gear.id, { customMaterials: list });
  };

  return (
    <section aria-labelledby="gear-page-title">
      <header className="page-header">
        <div>
          <h1 id="gear-page-title" className="page-title">
            Weapon &amp; Armor
          </h1>
          <p className="page-subhead">
            Rancang jalur tempa R1–R14, klik langsung track rarity untuk ganti target, dan pantau batas Adventurer Rank
          </p>
        </div>

        <div className="page-actions">
          <div className="quick-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="btn"
              aria-haspopup="menu"
              aria-expanded={presetMenuOpen}
              onClick={() => setPresetMenuOpen((o) => !o)}
            >
              <Sparkles size={15} strokeWidth={1.75} aria-hidden="true" />
              Preset cepat
              <ChevronDown size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
            {presetMenuOpen && (
              <div className="quick-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="quick-menu-item"
                  onClick={() => addGear('weapon', 'apex-luminous')}
                >
                  <span>Apex Luminous Weapon</span>
                  <span className="quick-menu-hint">R9–R14</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="quick-menu-item"
                  onClick={() => addGear('head', 'rathian')}
                >
                  <span>Tambah 1 slot Armor</span>
                  <span className="quick-menu-hint">R6+</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="quick-menu-item"
                  onClick={addFullRathianSet}
                >
                  <span>Set penuh Rathian</span>
                  <span className="quick-menu-hint">5 slot</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => addGear('weapon', 'anjanath')}
          >
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Tambah weapon
          </button>
        </div>
      </header>

      {gears.length === 0 ? (
        <div className="plan-card empty-state-card">
          <div className="empty-state-icon" aria-hidden="true">
            <Swords size={22} strokeWidth={1.75} />
          </div>
          <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>
            Belum ada Weapon atau Armor di daftar tempa
          </p>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
            Mulai tambahkan senjata atau set armor untuk menghitung total material dan Zenny
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => addGear('weapon', 'anjanath')}
          >
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Tambah weapon pertama
          </button>
        </div>
      ) : (
        <div className="card-stack">
          {gears.map((gear) => {
            const tree =
              MONSTER_TREES.find((t) => t.id === gear.monsterTree) ??
              MONSTER_TREES[0];
            const cost = calculateGearCost(gear);
            const gearHuntSummary = aggregateMonsterHunts(
              cost.materials.map((m) => ({
                key: m.id,
                name: m.name,
                category: m.category,
                required: m.amount,
                owned: 0,
                missing: m.amount,
                sources: [gear.name],
              })),
              avgDropPerHunt,
              huntMode
            );
            const primaryHunt = gearHuntSummary.monsters[0];
            const minR = tree.baseRarity;
            const safeStart = Math.max(minR, gear.currentRarity);
            const safeTarget = Math.max(safeStart, gear.targetRarity);
            const targetTier = getRarityTier(safeTarget);
            const exceedsAr = safeTarget > maxRarityCap;
            const neededAr = getRequiredArForRarity(safeTarget);
            const isCustomOpen = expandedCustomId === gear.id;
            const validStartRarities = RARITIES.filter((r) => r >= minR);
            const cleanTreeLabel = tree.name.split(' · ')[0];
            const monsterIntel = MONSTER_INTEL[tree.id];

            return (
              <article
                key={gear.id}
                data-tier={targetTier.key}
                data-apex={tree.kind === 'apex_luminous' ? 'true' : undefined}
                className={`plan-card ${!gear.enabled ? 'is-disabled' : ''}`}
              >
                <div className="plan-card-head">
                  <div className="plan-title-group">
                    <input
                      type="checkbox"
                      id={`enable-${gear.id}`}
                      checked={gear.enabled}
                      onChange={(e) =>
                        updateGear(gear.id, { enabled: e.target.checked })
                      }
                      aria-label={`Sertakan ${gear.name} dalam perhitungan`}
                    />

                    <div className="slot-emblem" aria-hidden="true">
                      <SlotIcon category={gear.category} />
                    </div>

                    <div className="title-stack">
                      <input
                        type="text"
                        id={`name-${gear.id}`}
                        className="title-input"
                        value={gear.name}
                        onChange={(e) =>
                          updateGear(gear.id, { name: e.target.value })
                        }
                        aria-label="Nama equipment"
                      />
                      <div className="title-subrow">
                        <span>
                          {gear.category === 'weapon'
                            ? gear.weaponType ?? 'Weapon'
                            : GEAR_CATEGORY_LABELS[gear.category]}
                        </span>
                        <span>·</span>
                        <span>{cleanTreeLabel}</span>
                        {tree.kind === 'radiant' && (
                          <span className="kind-badge is-radiant">Radiant</span>
                        )}
                        {tree.kind === 'apex_luminous' && (
                          <span className="kind-badge is-apex">Apex Luminous</span>
                        )}
                        {tree.kind === 'ore_bone' && (
                          <span className="kind-badge">Ore &amp; Bone</span>
                        )}
                        {monsterIntel && monsterIntel.primaryWeaknesses[0] && (
                          <span
                            className="element-badge is-compact"
                            data-el={monsterIntel.primaryWeaknesses[0]}
                            title={`Kelemahan ${cleanTreeLabel}: ${monsterIntel.primaryWeaknesses.map((e) => ELEMENT_LABELS[e]).join(', ')}`}
                          >
                            <MiniElementIcon element={monsterIntel.primaryWeaknesses[0]} />
                            <span>
                              Lemah {ELEMENT_LABELS[monsterIntel.primaryWeaknesses[0]]}
                            </span>
                          </span>
                        )}
                        {monsterIntel && monsterIntel.habitats[0] && (
                          <span
                            className="habitat-inline-meta"
                            title={`Habitat: ${monsterIntel.habitats.join(', ')}`}
                          >
                            <MapPin size={11} strokeWidth={2} aria-hidden="true" />
                            <span>{monsterIntel.habitats[0]}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="plan-head-meta">
                    <span className="status-pill is-tier">
                      R{safeStart} → R{safeTarget}
                    </span>

                    {primaryHunt && gearHuntSummary.totalHunts > 0 && (
                      <button
                        type="button"
                        className="hunt-pill-btn"
                        onClick={onOpenHuntBoard}
                        title={`Estimasi kasar item ini sebelum dikurangi stok tas (${avgDropPerHunt} drop/hunt). Klik untuk buka Target Buruan`}
                      >
                        <Crosshair size={12} strokeWidth={2} aria-hidden="true" />
                        ~{formatNumber(gearHuntSummary.totalHunts)}x{' '}
                        {primaryHunt.monsterName}
                      </button>
                    )}

                    {exceedsAr && (
                      <span className="status-pill is-negative">
                        <TriangleAlert size={12} strokeWidth={2} aria-hidden="true" />
                        Perlu AR {neededAr}
                      </span>
                    )}

                    {gear.useCustomMaterials && (
                      <span className="status-pill is-accent">Custom</span>
                    )}

                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => enableCustomMode(gear)}
                      aria-expanded={isCustomOpen}
                    >
                      <SlidersHorizontal size={14} strokeWidth={1.75} aria-hidden="true" />
                      {isCustomOpen ? 'Tutup' : 'Edit material'}
                    </button>

                    {gear.useCustomMaterials && (
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => resetToPreset(gear.id)}
                        title="Kembalikan ke data bawaan"
                      >
                        <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
                        Reset
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn-icon btn-danger-ghost"
                      onClick={() => removeGear(gear.id)}
                      aria-label={`Hapus ${gear.name}`}
                    >
                      <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Signature Detail: Interactive 14-step Rarity & AR Cap Gate Track */}
                <RarityTrack
                  baseRarity={minR}
                  currentRarity={safeStart}
                  targetRarity={safeTarget}
                  arCapRarity={maxRarityCap}
                  isWeapon={gear.category === 'weapon'}
                  isApex={tree.kind === 'apex_luminous'}
                  onSelectTarget={(nextTarget) =>
                    updateGear(gear.id, { targetRarity: nextTarget })
                  }
                />

                <div className="controls-grid">
                  <div className="field">
                    <label htmlFor={`cat-${gear.id}`}>Slot</label>
                    <select
                      id={`cat-${gear.id}`}
                      value={gear.category}
                      disabled={tree.kind === 'apex_luminous'}
                      onChange={(e) => {
                        const nextCat = e.target.value as GearCategory;
                        updateGear(gear.id, {
                          category: nextCat,
                          weaponType:
                            nextCat === 'weapon'
                              ? gear.weaponType ?? 'Long Sword'
                              : undefined,
                        });
                      }}
                    >
                      {(Object.keys(GEAR_CATEGORY_LABELS) as GearCategory[]).map(
                        (cat) => (
                          <option key={cat} value={cat}>
                            {GEAR_CATEGORY_LABELS[cat]}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  {gear.category === 'weapon' && (
                    <div className="field">
                      <label htmlFor={`wtype-${gear.id}`}>Jenis senjata</label>
                      <select
                        id={`wtype-${gear.id}`}
                        value={gear.weaponType ?? 'Long Sword'}
                        onChange={(e) =>
                          updateGear(gear.id, {
                            weaponType: e.target.value as WeaponType,
                          })
                        }
                      >
                        {WEAPON_TYPES.map((wt) => (
                          <option key={wt} value={wt}>
                            {wt}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="field">
                    <label htmlFor={`tree-${gear.id}`}>Monster tree</label>
                    <select
                      id={`tree-${gear.id}`}
                      value={gear.monsterTree}
                      disabled={gear.useCustomMaterials}
                      onChange={(e) => {
                        const nextTree =
                          MONSTER_TREES.find((t) => t.id === e.target.value) ??
                          MONSTER_TREES[0];
                        const nextCurrent = Math.max(
                          nextTree.baseRarity,
                          gear.currentRarity
                        );
                        const nextTarget = Math.max(nextCurrent, gear.targetRarity);
                        updateGear(gear.id, {
                          monsterTree: nextTree.id,
                          category:
                            nextTree.kind === 'apex_luminous'
                              ? 'weapon'
                              : gear.category,
                          currentRarity: nextCurrent,
                          targetRarity: nextTarget,
                        });
                      }}
                    >
                      {MONSTER_TREES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor={`rfrom-${gear.id}`}>Rentang rarity</label>
                    <div className="range-pair">
                      <select
                        id={`rfrom-${gear.id}`}
                        className="mono"
                        value={safeStart}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          updateGear(gear.id, {
                            currentRarity: val,
                            targetRarity: Math.max(val, gear.targetRarity),
                          });
                        }}
                        aria-label="Rarity awal"
                      >
                        {validStartRarities.map((r) => (
                          <option key={r} value={r}>
                            R{r}
                          </option>
                        ))}
                      </select>
                      <span className="range-arrow" aria-hidden="true">
                        →
                      </span>
                      <select
                        id={`rto-${gear.id}`}
                        className="mono"
                        value={safeTarget}
                        onChange={(e) =>
                          updateGear(gear.id, {
                            targetRarity: Math.max(
                              safeStart,
                              Number(e.target.value)
                            ),
                          })
                        }
                        aria-label="Rarity target"
                      >
                        {RARITIES.filter((r) => r >= safeStart).map((r) => (
                          <option key={r} value={r}>
                            R{r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="plan-footer-row">
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={gear.includeForge}
                      disabled={gear.useCustomMaterials}
                      onChange={(e) =>
                        updateGear(gear.id, { includeForge: e.target.checked })
                      }
                    />
                    Sertakan biaya forge awal di R{safeStart}
                  </label>
                  {tree.kind !== 'apex_luminous' && !gear.useCustomMaterials && (
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Zenny craft reguler bisa diisi lewat Edit material
                    </span>
                  )}
                </div>

                <div className="cost-ledger" aria-label="Kebutuhan material item ini">
                  {cost.zenny > 0 && (
                    <span className="mat-chip is-zenny">
                      <Coins size={13} strokeWidth={2} color="var(--accent)" aria-hidden="true" />
                      <span>Zenny</span>
                      <span className="mat-chip-qty">
                        {formatNumber(cost.zenny)} z
                      </span>
                    </span>
                  )}
                  {cost.materials.length === 0 ? (
                    <span className="mat-chip-note">
                      Pilih target rarity lebih tinggi atau aktifkan forge awal
                    </span>
                  ) : (
                    cost.materials.map((m) => (
                      <span
                        key={m.id}
                        className="mat-chip"
                        data-tone={getMaterialCategoryTone(m.category)}
                      >
                        <span className="mat-chip-dot" aria-hidden="true" />
                        <span>{m.name}</span>
                        <span className="mat-chip-qty">
                          ×{formatNumber(m.amount)}
                        </span>
                      </span>
                    ))
                  )}
                </div>

                {isCustomOpen && gear.useCustomMaterials && (
                  <div className="custom-editor">
                    <div className="custom-editor-head">
                      <span style={{ fontSize: 13, fontWeight: 600 }}>
                        Editor material custom
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <label
                          htmlFor={`czenny-${gear.id}`}
                          style={{ fontSize: 12, color: 'var(--text-muted)' }}
                        >
                          Total Zenny
                        </label>
                        <input
                          id={`czenny-${gear.id}`}
                          type="text"
                          inputMode="numeric"
                          className="num-input-cell"
                          value={gear.customZenny ?? 0}
                          onChange={(e) => {
                            const num =
                              Number(e.target.value.replace(/\D/g, '')) || 0;
                            updateGear(gear.id, { customZenny: num });
                          }}
                        />
                      </div>
                    </div>

                    {(gear.customMaterials ?? []).map((mat, idx) => (
                      <div key={mat.id + idx} className="custom-mat-row">
                        <input
                          type="text"
                          value={mat.name}
                          aria-label="Nama material"
                          onChange={(e) =>
                            updateCustomMaterial(gear, idx, {
                              name: e.target.value,
                            })
                          }
                        />
                        <select
                          value={mat.category}
                          aria-label="Kategori material"
                          onChange={(e) =>
                            updateCustomMaterial(gear, idx, {
                              category: e.target.value as MaterialCategory,
                            })
                          }
                        >
                          <option value="jade_crystal">Jade &amp; Crystal</option>
                          <option value="monster">Monster Parts</option>
                          <option value="ore_bone">Ore &amp; Bone</option>
                          <option value="custom">Custom</option>
                        </select>
                        <input
                          type="text"
                          inputMode="numeric"
                          className="mono"
                          style={{ textAlign: 'right' }}
                          value={mat.amount}
                          aria-label="Jumlah material"
                          onChange={(e) => {
                            const num =
                              Number(e.target.value.replace(/\D/g, '')) || 0;
                            updateCustomMaterial(gear, idx, { amount: num });
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-icon btn-danger-ghost"
                          onClick={() => removeCustomMaterialRow(gear, idx)}
                          aria-label="Hapus baris material"
                        >
                          <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </div>
                    ))}

                    <div>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => addCustomMaterialRow(gear)}
                      >
                        <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
                        Tambah baris
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
