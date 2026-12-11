import {
  Coins,
  Compass,
  Plus,
  Sparkles,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import {
  ADVENTURER_PRESETS,
  KEEPSAKE_MILESTONES,
  VISAGE_QUALITY_LABELS,
} from '../data/mhoPresets';
import type {
  AdventurerPlan,
  AdventurerRarity,
  KeepsakeMilestone,
  VisagePlan,
  VisageQuality,
} from '../types/mho';
import {
  calculateKeepsakeCost,
  calculateVisageCost,
  formatNumber,
  getRequiredEcoForKeepsake,
} from '../utils/calculator';
import {
  getInitials,
  getMaterialCategoryTone,
} from '../utils/rarityTheme';
import { KeepsakeTrack } from './RarityTrack';

interface AdventurerPlannerProps {
  adventurers: AdventurerPlan[];
  visages: VisagePlan[];
  currentEcoRank: number;
  keepsakeCap: KeepsakeMilestone;
  onChangeAdventurers: (next: AdventurerPlan[]) => void;
  onChangeVisages: (next: VisagePlan[]) => void;
}

const VISAGE_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function getVisageTierKey(quality: VisageQuality): 'uncommon' | 'rare' | 'heroic' {
  if (quality === 2) return 'uncommon';
  if (quality === 3) return 'rare';
  return 'heroic';
}

export function AdventurerPlanner({
  adventurers,
  visages,
  currentEcoRank,
  keepsakeCap,
  onChangeAdventurers,
  onChangeVisages,
}: AdventurerPlannerProps) {
  const addAdventurer = (
    presetName = 'Midori',
    rarity: AdventurerRarity = 'SSR'
  ) => {
    const newAdv: AdventurerPlan = {
      id: `adv-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: presetName,
      rarity,
      currentLevel: 0,
      targetLevel: Math.min(80, Math.max(40, keepsakeCap)) as KeepsakeMilestone,
      includeStartAscension: true,
      enabled: true,
    };
    onChangeAdventurers([...adventurers, newAdv]);
  };

  const updateAdv = (id: string, patch: Partial<AdventurerPlan>) => {
    onChangeAdventurers(
      adventurers.map((a) => (a.id === id ? { ...a, ...patch } : a))
    );
  };

  const removeAdv = (id: string) => {
    onChangeAdventurers(adventurers.filter((a) => a.id !== id));
  };

  const addVisage = () => {
    const newVis: VisagePlan = {
      id: `vis-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: `Visage Card #${visages.length + 1}`,
      quality: 4,
      currentLevel: 1,
      targetLevel: 10,
      enabled: true,
    };
    onChangeVisages([...visages, newVis]);
  };

  const updateVis = (id: string, patch: Partial<VisagePlan>) => {
    onChangeVisages(visages.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  };

  const removeVis = (id: string) => {
    onChangeVisages(visages.filter((v) => v.id !== id));
  };

  return (
    <div className="section-stack">
      <header className="page-header" style={{ marginBlockEnd: 0 }}>
        <div>
          <h1 className="page-title">Keepsake &amp; Visage</h1>
          <p className="page-subhead">
            Hitung kebutuhan Dew, Amber, Pigment, dan Zenny untuk karakter Adventurer dan koleksi Visage Card
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn" onClick={addVisage}>
            <Sparkles size={15} strokeWidth={1.75} aria-hidden="true" />
            Tambah Visage
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => addAdventurer('Midori', 'SSR')}
          >
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Tambah Adventurer
          </button>
        </div>
      </header>

      {/* Keepsake Section */}
      <section aria-labelledby="adv-section-heading">
        <div className="section-bar">
          <div>
            <h2 id="adv-section-heading" className="section-heading">
              Keepsake Adventurer
            </h2>
            <p className="section-caption">
              Biaya Lv 0–80 dibedakan antara SSR / Fated dan SR, lengkap dengan batas Ecological Rank
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => addAdventurer('Madelyn', 'SR')}
          >
            <Plus size={14} strokeWidth={2} aria-hidden="true" />
            Tambah SR
          </button>
        </div>

        {adventurers.length === 0 ? (
          <div className="plan-card empty-state-card">
            <div className="empty-state-icon" aria-hidden="true">
              <Compass size={22} strokeWidth={1.75} />
            </div>
            <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>
              Belum ada Adventurer di daftar rencana
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => addAdventurer('Fated Adventurer', 'SSR')}
            >
              <Plus size={16} strokeWidth={2} aria-hidden="true" />
              Tambah Adventurer
            </button>
          </div>
        ) : (
          <div className="card-stack">
            {adventurers.map((adv) => {
              const cost = calculateKeepsakeCost(adv);
              const reqEco = getRequiredEcoForKeepsake(adv.targetLevel);
              const exceedsEco = reqEco > currentEcoRank;

              return (
                <article
                  key={adv.id}
                  data-tier={adv.rarity === 'SSR' ? 'master' : 'heroic'}
                  className={`plan-card ${!adv.enabled ? 'is-disabled' : ''}`}
                >
                  <div className="plan-card-head">
                    <div className="plan-title-group">
                      <input
                        type="checkbox"
                        id={`adv-en-${adv.id}`}
                        checked={adv.enabled}
                        onChange={(e) =>
                          updateAdv(adv.id, { enabled: e.target.checked })
                        }
                        aria-label={`Sertakan ${adv.name}`}
                      />
                      <div className="slot-emblem" aria-hidden="true">
                        {getInitials(adv.name)}
                      </div>
                      <div className="title-stack">
                        <input
                          type="text"
                          id={`adv-name-${adv.id}`}
                          className="title-input"
                          value={adv.name}
                          onChange={(e) =>
                            updateAdv(adv.id, { name: e.target.value })
                          }
                          aria-label="Nama Adventurer"
                        />
                        <div className="title-subrow">
                          <span
                            className={`kind-badge ${
                              adv.rarity === 'SSR' ? 'is-ssr' : 'is-sr'
                            }`}
                          >
                            {adv.rarity === 'SSR' ? 'SSR · Fated' : 'SR Adventurer'}
                          </span>
                          <span>Keepsake Lv {adv.currentLevel} → {adv.targetLevel}</span>
                        </div>
                      </div>
                    </div>

                    <div className="plan-head-meta">
                      <span className="status-pill is-tier">
                        Lv {adv.currentLevel} → {adv.targetLevel}
                      </span>
                      {exceedsEco && (
                        <span className="status-pill is-negative">
                          <TriangleAlert size={12} strokeWidth={2} aria-hidden="true" />
                          Perlu ER {reqEco}
                        </span>
                      )}
                      <button
                        type="button"
                        className="btn btn-icon btn-danger-ghost"
                        onClick={() => removeAdv(adv.id)}
                        aria-label={`Hapus ${adv.name}`}
                      >
                        <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Interactive Keepsake Milestone & ER Gate Track */}
                  <KeepsakeTrack
                    currentLevel={adv.currentLevel}
                    targetLevel={adv.targetLevel}
                    keepsakeCap={keepsakeCap}
                    ecoRank={currentEcoRank}
                    onSelectTarget={(nextLv) =>
                      updateAdv(adv.id, { targetLevel: nextLv })
                    }
                  />

                  <div className="controls-grid">
                    <div className="field">
                      <label htmlFor={`adv-preset-${adv.id}`}>Karakter</label>
                      <select
                        id={`adv-preset-${adv.id}`}
                        value={
                          ADVENTURER_PRESETS.some((p) => p.name === adv.name)
                            ? adv.name
                            : ''
                        }
                        onChange={(e) => {
                          const found = ADVENTURER_PRESETS.find(
                            (p) => p.name === e.target.value
                          );
                          if (found) {
                            updateAdv(adv.id, {
                              name: found.name,
                              rarity: found.rarity,
                            });
                          }
                        }}
                      >
                        <option value="">Pilih karakter</option>
                        {ADVENTURER_PRESETS.map((p) => (
                          <option key={p.name} value={p.name}>
                            {p.name} · {p.rarity}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor={`adv-rarity-${adv.id}`}>Rarity</label>
                      <select
                        id={`adv-rarity-${adv.id}`}
                        value={adv.rarity}
                        onChange={(e) =>
                          updateAdv(adv.id, {
                            rarity: e.target.value as AdventurerRarity,
                          })
                        }
                      >
                        <option value="SSR">SSR / Fated</option>
                        <option value="SR">SR</option>
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor={`adv-lv-from-${adv.id}`}>
                        Rentang level
                      </label>
                      <div className="range-pair">
                        <select
                          id={`adv-lv-from-${adv.id}`}
                          className="mono"
                          value={adv.currentLevel}
                          onChange={(e) => {
                            const lv = Number(e.target.value) as KeepsakeMilestone;
                            updateAdv(adv.id, {
                              currentLevel: lv,
                              targetLevel: Math.max(
                                lv,
                                adv.targetLevel
                              ) as KeepsakeMilestone,
                            });
                          }}
                          aria-label="Level Keepsake awal"
                        >
                          {KEEPSAKE_MILESTONES.map((lv) => (
                            <option key={lv} value={lv}>
                              Lv {lv}
                            </option>
                          ))}
                        </select>
                        <span className="range-arrow" aria-hidden="true">
                          →
                        </span>
                        <select
                          id={`adv-lv-to-${adv.id}`}
                          className="mono"
                          value={adv.targetLevel}
                          onChange={(e) => {
                            const lv = Number(e.target.value) as KeepsakeMilestone;
                            updateAdv(adv.id, {
                              targetLevel: Math.max(
                                adv.currentLevel,
                                lv
                              ) as KeepsakeMilestone,
                            });
                          }}
                          aria-label="Level Keepsake target"
                        >
                          {KEEPSAKE_MILESTONES.filter(
                            (lv) => lv >= adv.currentLevel
                          ).map((lv) => (
                            <option key={lv} value={lv}>
                              Lv {lv}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {adv.currentLevel >= 20 &&
                    adv.currentLevel < adv.targetLevel && (
                      <div className="plan-footer-row">
                        <label className="check-label">
                          <input
                            type="checkbox"
                            checked={adv.includeStartAscension}
                            onChange={(e) =>
                              updateAdv(adv.id, {
                                includeStartAscension: e.target.checked,
                              })
                            }
                          />
                          Sertakan Ascension di batas Lv {adv.currentLevel}
                        </label>
                      </div>
                    )}

                  <div className="cost-ledger">
                    <span className="mat-chip is-zenny">
                      <Coins size={13} strokeWidth={2} color="var(--accent)" aria-hidden="true" />
                      <span>Zenny</span>
                      <span className="mat-chip-qty">
                        {formatNumber(cost.zenny)} z
                      </span>
                    </span>
                    {cost.ascensionZenny > 0 && (
                      <span className="mat-chip-note">
                        Node {formatNumber(cost.nodesZenny)} z + Asc{' '}
                        {formatNumber(cost.ascensionZenny)} z
                      </span>
                    )}
                    {cost.materials.length === 0 ? (
                      <span className="mat-chip-note">
                        Level awal dan target sama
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
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Visage Card Section (Collectible Card Grid) */}
      <section aria-labelledby="visage-section-heading">
        <div className="section-bar">
          <div>
            <h2 id="visage-section-heading" className="section-heading">
              Visage Card
            </h2>
            <p className="section-caption">
              Quality 2 (Fine) hingga Quality 4 (Epic) dengan rincian Pigment, EXP, dan bonus Power
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={addVisage}>
            <Plus size={14} strokeWidth={2} aria-hidden="true" />
            Tambah Visage
          </button>
        </div>

        {visages.length === 0 ? (
          <div className="plan-card empty-state-card">
            <div className="empty-state-icon" aria-hidden="true">
              <Sparkles size={22} strokeWidth={1.75} />
            </div>
            <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>
              Belum ada Visage Card di daftar rencana
            </p>
            <button type="button" className="btn" onClick={addVisage}>
              <Plus size={16} strokeWidth={2} aria-hidden="true" />
              Tambah Visage
            </button>
          </div>
        ) : (
          <div className="visage-grid">
            {visages.map((vis) => {
              const cost = calculateVisageCost(vis);
              const tierKey = getVisageTierKey(vis.quality);

              return (
                <article
                  key={vis.id}
                  data-tier={tierKey}
                  className={`plan-card ${!vis.enabled ? 'is-disabled' : ''}`}
                >
                  <div className="plan-card-head">
                    <div className="plan-title-group" style={{ minWidth: 180 }}>
                      <input
                        type="checkbox"
                        id={`vis-en-${vis.id}`}
                        checked={vis.enabled}
                        onChange={(e) =>
                          updateVis(vis.id, { enabled: e.target.checked })
                        }
                        aria-label={`Sertakan ${vis.name}`}
                      />
                      <div className="slot-emblem" aria-hidden="true">
                        <Sparkles size={18} strokeWidth={1.75} />
                      </div>
                      <div className="title-stack">
                        <input
                          type="text"
                          id={`vis-name-${vis.id}`}
                          className="title-input"
                          value={vis.name}
                          onChange={(e) =>
                            updateVis(vis.id, { name: e.target.value })
                          }
                          aria-label="Nama Visage Card"
                        />
                        <div className="title-subrow">
                          <span>{VISAGE_QUALITY_LABELS[vis.quality]}</span>
                        </div>
                      </div>
                    </div>

                    <div className="plan-head-meta">
                      <span className="status-pill is-tier">
                        +{formatNumber(cost.powerGain)} Power
                      </span>
                      <button
                        type="button"
                        className="btn btn-icon btn-danger-ghost"
                        onClick={() => removeVis(vis.id)}
                        aria-label={`Hapus ${vis.name}`}
                      >
                        <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="controls-grid">
                    <div className="field">
                      <label htmlFor={`vis-q-${vis.id}`}>Quality</label>
                      <select
                        id={`vis-q-${vis.id}`}
                        value={vis.quality}
                        onChange={(e) =>
                          updateVis(vis.id, {
                            quality: Number(e.target.value) as VisageQuality,
                          })
                        }
                      >
                        {([2, 3, 4] as VisageQuality[]).map((q) => (
                          <option key={q} value={q}>
                            {VISAGE_QUALITY_LABELS[q]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor={`vis-lv-from-${vis.id}`}>
                        Rentang level
                      </label>
                      <div className="range-pair">
                        <select
                          id={`vis-lv-from-${vis.id}`}
                          className="mono"
                          value={vis.currentLevel}
                          onChange={(e) => {
                            const lv = Number(e.target.value);
                            updateVis(vis.id, {
                              currentLevel: lv,
                              targetLevel: Math.max(lv, vis.targetLevel),
                            });
                          }}
                          aria-label="Level Visage awal"
                        >
                          {VISAGE_LEVELS.map((lv) => (
                            <option key={lv} value={lv}>
                              Lv {lv}
                            </option>
                          ))}
                        </select>
                        <span className="range-arrow" aria-hidden="true">
                          →
                        </span>
                        <select
                          id={`vis-lv-to-${vis.id}`}
                          className="mono"
                          value={vis.targetLevel}
                          onChange={(e) => {
                            const lv = Number(e.target.value);
                            updateVis(vis.id, {
                              targetLevel: Math.max(vis.currentLevel, lv),
                            });
                          }}
                          aria-label="Level Visage target"
                        >
                          {VISAGE_LEVELS.filter(
                            (lv) => lv >= vis.currentLevel
                          ).map((lv) => (
                            <option key={lv} value={lv}>
                              Lv {lv}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="cost-ledger">
                    <span className="mat-chip is-zenny">
                      <Coins size={13} strokeWidth={2} color="var(--accent)" aria-hidden="true" />
                      <span>Zenny</span>
                      <span className="mat-chip-qty">
                        {formatNumber(cost.zenny)} z
                      </span>
                    </span>
                    <span className="mat-chip" data-tone="custom">
                      <span className="mat-chip-dot" aria-hidden="true" />
                      <span>EXP</span>
                      <span className="mat-chip-qty">
                        {formatNumber(cost.totalExp)}
                      </span>
                    </span>
                    {cost.materials.map((m) => (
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
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
