import {
  Check,
  CheckCheck,
  Crosshair,
  Droplets,
  Flame,
  Gem,
  MapPin,
  Minus,
  Pickaxe,
  Plus,
  Skull,
  Snowflake,
  Sparkles,
  Swords,
  Target,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { ELEMENT_LABELS } from '../data/mhoPresets';
import type {
  AggregatedMaterial,
  ElementType,
  HuntBoardSummary,
  HuntEstimationMode,
  MonsterHuntPlan,
  MonsterTierHuntPlan,
} from '../types/mho';
import { formatNumber } from '../utils/calculator';
import { getRarityTier } from '../utils/rarityTheme';

function ElementIcon({ element, size = 12 }: { element: ElementType; size?: number }) {
  switch (element) {
    case 'fire':
      return <Flame size={size} strokeWidth={2} aria-hidden="true" />;
    case 'water':
      return <Droplets size={size} strokeWidth={2} aria-hidden="true" />;
    case 'thunder':
      return <Zap size={size} strokeWidth={2} aria-hidden="true" />;
    case 'ice':
      return <Snowflake size={size} strokeWidth={2} aria-hidden="true" />;
    case 'dragon':
      return <Sparkles size={size} strokeWidth={2} aria-hidden="true" />;
  }
}

interface HuntBoardProps {
  huntBoard: HuntBoardSummary;
  avgDropPerHunt: number;
  huntMode: HuntEstimationMode;
  onChangeAvgDrop: (next: number) => void;
  onChangeHuntMode: (mode: HuntEstimationMode) => void;
  onBatchUpdateInventory: (
    updates: Record<string, number>,
    message?: string
  ) => void;
  onGoToGear: () => void;
}

type HuntFilter = 'all' | 'remaining' | 'radiant';

export function HuntBoard({
  huntBoard,
  avgDropPerHunt,
  huntMode,
  onChangeAvgDrop,
  onChangeHuntMode,
  onBatchUpdateInventory,
  onGoToGear,
}: HuntBoardProps) {
  const [filter, setFilter] = useState<HuntFilter>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');

  const availableRegions = Array.from(
    new Set(
      huntBoard.monsters.flatMap((m) => m.intel?.habitats ?? [])
    )
  ).sort((a, b) => a.localeCompare(b));

  const effectiveRegion =
    regionFilter === 'all' || availableRegions.includes(regionFilter)
      ? regionFilter
      : 'all';

  const filteredMonsters = huntBoard.monsters.filter((m) => {
    if (filter === 'remaining' && m.totalEstHunts === 0) return false;
    if (filter === 'radiant' && m.kind !== 'radiant') return false;
    if (
      effectiveRegion !== 'all' &&
      !(m.intel?.habitats ?? []).includes(effectiveRegion)
    ) {
      return false;
    }
    return true;
  });

  const topPriority = huntBoard.monsters.find((m) => m.totalEstHunts > 0);
  const radiantCount = huntBoard.monsters.filter(
    (m) => m.kind === 'radiant'
  ).length;

  const handleLogTierHunt = (
    monster: MonsterHuntPlan,
    tierPlan: MonsterTierHuntPlan
  ) => {
    const updates: Record<string, number> = {};
    for (const part of tierPlan.parts) {
      if (part.missing > 0) {
        updates[part.key] = part.owned + avgDropPerHunt;
      }
    }
    if (Object.keys(updates).length === 0) return;
    const tierLabel =
      tierPlan.tier === 'Umum' ? '' : ` (Tier ${tierPlan.tier})`;
    onBatchUpdateInventory(
      updates,
      `+1 hunt ${monster.monsterName}${tierLabel} dicatat (+${avgDropPerHunt} per part yang kurang)`
    );
  };

  const handleCompleteTier = (
    monster: MonsterHuntPlan,
    tierPlan: MonsterTierHuntPlan
  ) => {
    const updates: Record<string, number> = {};
    for (const part of tierPlan.parts) {
      if (part.missing > 0) {
        updates[part.key] = part.required;
      }
    }
    if (Object.keys(updates).length === 0) return;
    const tierLabel =
      tierPlan.tier === 'Umum' ? '' : ` Tier ${tierPlan.tier}`;
    onBatchUpdateInventory(
      updates,
      `Semua part ${monster.monsterName}${tierLabel} ditandai terpenuhi`
    );
  };

  const handleCompleteMonster = (monster: MonsterHuntPlan) => {
    const updates: Record<string, number> = {};
    for (const tier of monster.tiers) {
      for (const part of tier.parts) {
        if (part.missing > 0) {
          updates[part.key] = part.required;
        }
      }
    }
    if (Object.keys(updates).length === 0) return;
    onBatchUpdateInventory(
      updates,
      `Semua kebutuhan part ${monster.monsterName} ditandai terpenuhi`
    );
  };

  const handleCompleteExtraList = (
    list: AggregatedMaterial[],
    label: string
  ) => {
    const updates: Record<string, number> = {};
    for (const m of list) {
      if (m.missing > 0) {
        updates[m.key] = m.required;
      }
    }
    if (Object.keys(updates).length === 0) return;
    onBatchUpdateInventory(updates, `Stok ${label} dipenuhi sesuai target`);
  };

  const missingRadiant = huntBoard.radiantRaidMaterials.filter(
    (m) => m.missing > 0
  );
  const missingJade = huntBoard.jadeMaterials.filter((m) => m.missing > 0);
  const missingGathering = huntBoard.gatheringMaterials.filter(
    (m) => m.missing > 0
  );
  const hasExtraSources =
    huntBoard.radiantRaidMaterials.length > 0 ||
    huntBoard.jadeMaterials.length > 0 ||
    huntBoard.gatheringMaterials.length > 0;

  return (
    <div className="section-stack">
      <header className="page-header" style={{ marginBlockEnd: 0 }}>
        <div>
          <h1 id="hunt-page-title" className="page-title">
            Target Buruan
          </h1>
          <p className="page-subhead">
            Daftar monster yang harus dibunuh per Tier (I–VI) beserta estimasi jumlah hunt untuk upgrade &amp; forge equipment
          </p>
        </div>

        <div className="hunt-toolbar">
          <div className="hunt-control-chip">
            <span className="hunt-control-label">Drop / hunt</span>
            <div className="ar-stepper">
              <button
                type="button"
                className="stepper-btn"
                aria-label="Kurangi asumsi drop per hunt"
                onClick={() => onChangeAvgDrop(Math.max(1, avgDropPerHunt - 1))}
              >
                <Minus size={12} strokeWidth={2} aria-hidden="true" />
              </button>
              <span className="mono hunt-drop-val">{avgDropPerHunt}</span>
              <button
                type="button"
                className="stepper-btn"
                aria-label="Tambah asumsi drop per hunt"
                onClick={() => onChangeAvgDrop(Math.min(10, avgDropPerHunt + 1))}
              >
                <Plus size={12} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className="mode-toggle"
            role="group"
            aria-label="Mode estimasi jumlah hunt"
          >
            <button
              type="button"
              className="mode-toggle-btn"
              aria-pressed={huntMode === 'parallel'}
              onClick={() => onChangeHuntMode('parallel')}
              title="1 hunt di tier yang sama dapat menjatuhkan beberapa part sekaligus"
            >
              Paralel per tier
            </button>
            <button
              type="button"
              className="mode-toggle-btn"
              aria-pressed={huntMode === 'conservative'}
              onClick={() => onChangeHuntMode('conservative')}
              title="Hitung tiap jenis part secara terpisah untuk skenario RNG terburuk"
            >
              Konservatif RNG
            </button>
          </div>
        </div>
      </header>

      {/* Bounty Overview Summary */}
      <div className="hunt-overview-grid">
        <div className="hunt-stat-card">
          <span className="hud-stat-label">
            <Crosshair size={13} strokeWidth={2} color="var(--cat-monster)" aria-hidden="true" />
            Total Estimasi Bunuh
          </span>
          <div className="hunt-stat-big">
            {huntBoard.totalHunts === 0
              ? 'Selesai'
              : `~${formatNumber(huntBoard.totalHunts)}x hunt`}
          </div>
          <span className="hud-stat-sub">
            {huntBoard.remainingMonsters === 0
              ? 'Semua monster part sudah terpenuhi'
              : `${huntBoard.remainingMonsters} monster perlu diburu · ${huntBoard.completedMonsters} selesai`}
          </span>
        </div>

        <div className="hunt-stat-card">
          <span className="hud-stat-label">
            <Flame size={13} strokeWidth={2} color="var(--accent)" aria-hidden="true" />
            Prioritas Utama
          </span>
          <div className="hunt-stat-big" style={{ fontSize: 19 }}>
            {topPriority ? topPriority.monsterName : 'Tidak ada antrean'}
          </div>
          <span className="hud-stat-sub">
            {topPriority
              ? `~${formatNumber(topPriority.totalEstHunts)}x hunt · kurang ${formatNumber(topPriority.totalPartsMissing)} part`
              : 'Tambahkan rencana weapon atau armor baru'}
          </span>
        </div>

        <div className="hunt-stat-card">
          <span className="hud-stat-label">
            <Sparkles size={13} strokeWidth={2} color="var(--radiant)" aria-hidden="true" />
            Rumus Estimasi Aktif
          </span>
          <div className="hunt-stat-big" style={{ fontSize: 17 }}>
            {huntMode === 'parallel' ? 'Paralel per Tier' : 'Konservatif RNG'}
          </div>
          <span className="hud-stat-sub">
            {huntMode === 'parallel'
              ? `Asumsi ${avgDropPerHunt} drop/part per hunt di tier yang sama`
              : `Hitung hunt terpisah per jenis part (${avgDropPerHunt} drop/hunt)`}
          </span>
        </div>
      </div>

      {/* Monster Bounty List */}
      <section aria-labelledby="monster-bounty-heading">
        <div className="section-bar">
          <div>
            <h2 id="monster-bounty-heading" className="section-heading">
              Daftar Buruan Monster
            </h2>
            <p className="section-caption">
              Klik +1 Hunt setiap selesai mengalahkan monster untuk otomatis menambah stok part di tas
            </p>
          </div>

          {huntBoard.monsters.length > 0 && (
            <div className="hunt-filter-stack">
              <div className="segment-group" role="group" aria-label="Filter status monster buruan">
                <button
                  type="button"
                  className="segment-btn"
                  aria-pressed={filter === 'all'}
                  onClick={() => setFilter('all')}
                >
                  Semua ({huntBoard.monsters.length})
                </button>
                <button
                  type="button"
                  className="segment-btn"
                  aria-pressed={filter === 'remaining'}
                  onClick={() => setFilter('remaining')}
                >
                  Perlu diburu ({huntBoard.remainingMonsters})
                </button>
                {radiantCount > 0 && (
                  <button
                    type="button"
                    className="segment-btn"
                    aria-pressed={filter === 'radiant'}
                    onClick={() => setFilter('radiant')}
                  >
                    Radiant ({radiantCount})
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {availableRegions.length > 1 && (
          <div className="region-filter-bar" role="group" aria-label="Filter lokasi habitat Aesoland">
            <span className="region-filter-label">
              <MapPin size={13} strokeWidth={2} aria-hidden="true" />
              Wilayah Aesoland:
            </span>
            <button
              type="button"
              className="segment-btn region-pill"
              aria-pressed={effectiveRegion === 'all'}
              onClick={() => setRegionFilter('all')}
            >
              Semua wilayah
            </button>
            {availableRegions.map((region) => {
              const countInRegion = huntBoard.monsters.filter((m) =>
                (m.intel?.habitats ?? []).includes(region)
              ).length;
              return (
                <button
                  key={region}
                  type="button"
                  className="segment-btn region-pill"
                  aria-pressed={effectiveRegion === region}
                  onClick={() =>
                    setRegionFilter((prev) => (prev === region ? 'all' : region))
                  }
                >
                  <span>{region}</span>
                  <span className="mono" style={{ fontSize: 11, opacity: 0.75 }}>
                    {countInRegion}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {huntBoard.monsters.length === 0 ? (
          <div className="plan-card empty-state-card">
            <div className="empty-state-icon" aria-hidden="true">
              <Swords size={22} strokeWidth={1.75} />
            </div>
            <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>
              Belum ada monster yang perlu diburu
            </p>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
              Aktifkan minimal satu Weapon atau Armor dengan Monster Tree di halaman Weapon &amp; Armor
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onGoToGear}
            >
              <Swords size={15} strokeWidth={1.75} aria-hidden="true" />
              Buka Weapon &amp; Armor
            </button>
          </div>
        ) : filteredMonsters.length === 0 ? (
          <div className="plan-card empty-state-card">
            <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>
              Tidak ada monster pada filter ini
            </p>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setFilter('all');
                setRegionFilter('all');
              }}
            >
              Reset filter
            </button>
          </div>
        ) : (
          <div className="card-stack">
            {filteredMonsters.map((monster) => {
              const isComplete = monster.totalEstHunts === 0;
              const progressRatio =
                monster.totalPartsRequired > 0
                  ? monster.totalPartsOwned / monster.totalPartsRequired
                  : 1;
              const tierKey =
                monster.kind === 'radiant'
                  ? 'radiant'
                  : getRarityTier(monster.baseRarity).key;

              return (
                <article
                  key={monster.monsterId}
                  data-tier={tierKey}
                  data-apex={monster.kind === 'radiant' ? 'true' : undefined}
                  className={`plan-card hunt-card ${isComplete ? 'is-complete' : ''}`}
                >
                  <div className="plan-card-head">
                    <div className="plan-title-group">
                      <div className="slot-emblem" aria-hidden="true">
                        {monster.kind === 'radiant' ? (
                          <Sparkles size={18} strokeWidth={1.75} />
                        ) : (
                          <Skull size={18} strokeWidth={1.75} />
                        )}
                      </div>

                      <div className="title-stack">
                        <div className="hunt-monster-title-row">
                          <h3 className="hunt-monster-name">
                            {monster.monsterName}
                          </h3>
                          {monster.kind === 'radiant' ? (
                            <span className="kind-badge is-radiant">
                              Radiant Variant
                            </span>
                          ) : monster.kind === 'custom' ? (
                            <span className="kind-badge">Custom</span>
                          ) : (
                            <span className="kind-badge">
                              Mulai R{monster.baseRarity}+
                            </span>
                          )}
                        </div>
                        <div className="title-subrow">
                          {monster.intel && (
                            <>
                              <span>{monster.intel.species}</span>
                              <span>·</span>
                            </>
                          )}
                          <span>Dipakai: {monster.gearsUsing.join(', ')}</span>
                        </div>
                      </div>
                    </div>

                    <div className="hunt-card-actions">
                      <div
                        className={`hunt-kill-counter ${isComplete ? 'is-done' : ''}`}
                      >
                        {isComplete ? (
                          <>
                            <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                            <span>Selesai</span>
                          </>
                        ) : (
                          <>
                            <span className="hunt-kill-num">
                              ~{formatNumber(monster.totalEstHunts)}x
                            </span>
                            <span className="hunt-kill-unit">hunt</span>
                          </>
                        )}
                      </div>

                      {!isComplete && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleCompleteMonster(monster)}
                          title={`Tandai semua part ${monster.monsterName} sudah terpenuhi`}
                        >
                          <CheckCheck size={14} strokeWidth={1.75} aria-hidden="true" />
                          Penuhi semua
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Monster Field Intel: Elemental Weaknesses, Habitats, Weak Points & Tips */}
                  {monster.intel && (
                    <div className="monster-intel-bar" aria-label={`Intel berburu ${monster.monsterName}`}>
                      <div className="intel-cell">
                        <span className="intel-label">Kelemahan Elemen</span>
                        <div className="intel-badges">
                          {monster.intel.primaryWeaknesses.map((el) => (
                            <span
                              key={el}
                              className="element-badge is-primary"
                              data-el={el}
                              title={`Kelemahan utama: ${ELEMENT_LABELS[el]}`}
                            >
                              <ElementIcon element={el} size={12} />
                              <span>{ELEMENT_LABELS[el]}</span>
                              <span className="el-stars" aria-label="Sangat efektif">
                                ★★★
                              </span>
                            </span>
                          ))}
                          {monster.intel.secondaryWeaknesses.map((el) => (
                            <span
                              key={el}
                              className="element-badge is-secondary"
                              data-el={el}
                              title={`Kelemahan sekunder: ${ELEMENT_LABELS[el]}`}
                            >
                              <ElementIcon element={el} size={11} />
                              <span>{ELEMENT_LABELS[el]}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="intel-cell">
                        <span className="intel-label">Lokasi / Habitat</span>
                        <div className="intel-badges">
                          {monster.intel.habitats.map((region) => (
                            <button
                              key={region}
                              type="button"
                              className={`habitat-chip ${
                                effectiveRegion === region ? 'is-active' : ''
                              }`}
                              onClick={() =>
                                setRegionFilter((prev) =>
                                  prev === region ? 'all' : region
                                )
                              }
                              title={`Filter monster di wilayah ${region}`}
                            >
                              <MapPin size={11} strokeWidth={2} aria-hidden="true" />
                              <span>{region}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="intel-cell intel-cell-tip">
                        <span className="intel-label">
                          <Target size={11} strokeWidth={2} aria-hidden="true" />
                          Titik Lemah: <strong>{monster.intel.weakPoints}</strong>
                        </span>
                        <p className="intel-tip-text">{monster.intel.huntTip}</p>
                      </div>
                    </div>
                  )}

                  {/* Monster Parts Progress Bar */}
                  <div className="hunt-progress-row">
                    <div className="meter-track" style={{ marginBlockStart: 0 }} aria-hidden="true">
                      <div
                        className={`meter-fill ${isComplete ? 'is-complete' : ''}`}
                        style={{
                          transform: `scaleX(${Math.max(0.02, progressRatio)})`,
                        }}
                      />
                    </div>
                    <span className="mono hunt-progress-label">
                      {formatNumber(monster.totalPartsOwned)}/
                      {formatNumber(monster.totalPartsRequired)} part (
                      {Math.round(progressRatio * 100)}%)
                    </span>
                  </div>

                  {/* Per-Tier Hunt Breakdown */}
                  <div className="hunt-tier-list">
                    {monster.tiers.map((tierPlan) => {
                      const tierDone = tierPlan.estHunts === 0;

                      return (
                        <div
                          key={`${monster.monsterId}-${tierPlan.tier}`}
                          className={`hunt-tier-row ${tierDone ? 'is-done' : ''}`}
                        >
                          <div className="hunt-tier-info">
                            <div className="hunt-tier-heading">
                              <span className="hunt-tier-tag">
                                {tierPlan.tier === 'Umum'
                                  ? 'Part Umum'
                                  : `Tier ${tierPlan.tier}`}
                              </span>
                              <span className="hunt-tier-scope">
                                {tierPlan.rarityRangeLabel}
                              </span>
                              <span
                                className={`status-pill ${
                                  tierDone ? 'is-positive' : 'is-tier'
                                }`}
                                style={{ height: 22, fontSize: 11.5 }}
                              >
                                {tierDone
                                  ? 'Cukup'
                                  : `~${formatNumber(tierPlan.estHunts)}x hunt`}
                              </span>
                            </div>

                            <div className="hunt-parts-chips">
                              {tierPlan.parts.map((part) => {
                                const partDone = part.missing === 0;
                                return (
                                  <span
                                    key={part.key}
                                    className={`mat-chip ${partDone ? 'is-part-done' : ''}`}
                                    data-tone="monster"
                                  >
                                    <span
                                      className="mat-chip-dot"
                                      aria-hidden="true"
                                    />
                                    <span>{part.name}</span>
                                    <span className="mat-chip-qty">
                                      {formatNumber(
                                        Math.min(part.owned, part.required)
                                      )}
                                      /{formatNumber(part.required)}
                                    </span>
                                  </span>
                                );
                              })}
                            </div>
                          </div>

                          <div className="hunt-tier-actions">
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              disabled={tierDone}
                              onClick={() =>
                                handleLogTierHunt(monster, tierPlan)
                              }
                              title={`Catat 1 hunt selesai (+${avgDropPerHunt} ke tiap part yang masih kurang di tier ini)`}
                            >
                              <Crosshair size={13} strokeWidth={2} aria-hidden="true" />
                              +1 Hunt
                            </button>
                            <button
                              type="button"
                              className={`fill-btn ${tierDone ? 'is-done' : ''}`}
                              disabled={tierDone}
                              aria-label={`Penuhi semua part ${monster.monsterName} Tier ${tierPlan.tier}`}
                              title="Tandai tier ini selesai"
                              onClick={() =>
                                handleCompleteTier(monster, tierPlan)
                              }
                            >
                              <Check size={13} strokeWidth={2.25} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Secondary Farming Sources: Radiant/Apex Raids, Hunter's Jade, Gathering */}
      {hasExtraSources && (
        <section aria-labelledby="extra-sources-heading">
          <div className="section-bar">
            <div>
              <h2 id="extra-sources-heading" className="section-heading">
                Sumber Material Tambahan (Raid, Jade, &amp; Gathering)
              </h2>
              <p className="section-caption">
                Material pelengkap upgrade equipment di luar drop part monster reguler
              </p>
            </div>
          </div>

          <div className="extra-sources-grid">
            {huntBoard.radiantRaidMaterials.length > 0 && (
              <div className="plan-card" data-tier="radiant">
                <div className="plan-card-head">
                  <div className="plan-title-group" style={{ minWidth: 160 }}>
                    <div className="slot-emblem" aria-hidden="true">
                      <Sparkles size={17} strokeWidth={1.75} />
                    </div>
                    <div className="title-stack">
                      <h3 className="hunt-monster-name">Radiant &amp; Apex Hunt</h3>
                      <span className="title-subrow">
                        Drop dari Radiant Monster / Apex Raid (Senjata R12–R14 &amp; Apex)
                      </span>
                    </div>
                  </div>
                  {missingRadiant.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-xs"
                      onClick={() =>
                        handleCompleteExtraList(
                          huntBoard.radiantRaidMaterials,
                          'Radiant Crystal & Gem'
                        )
                      }
                    >
                      Penuhi
                    </button>
                  )}
                </div>

                <div className="cost-ledger">
                  {huntBoard.radiantRaidMaterials.map((m) => (
                    <span
                      key={m.key}
                      className={`mat-chip ${m.missing === 0 ? 'is-part-done' : ''}`}
                      data-tone="jade"
                    >
                      <span className="mat-chip-dot" aria-hidden="true" />
                      <span>{m.name}</span>
                      <span className="mat-chip-qty">
                        {formatNumber(Math.min(m.owned, m.required))}/
                        {formatNumber(m.required)}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {huntBoard.jadeMaterials.length > 0 && (
              <div className="plan-card" data-tier="master">
                <div className="plan-card-head">
                  <div className="plan-title-group" style={{ minWidth: 160 }}>
                    <div className="slot-emblem" aria-hidden="true">
                      <Gem size={17} strokeWidth={1.75} />
                    </div>
                    <div className="title-stack">
                      <h3 className="hunt-monster-name">Hunter&apos;s Jade</h3>
                      <span className="title-subrow">
                        Hadiah perburuan umum &amp; dapat di-meld 3:1 ke tier berikutnya
                      </span>
                    </div>
                  </div>
                  {missingJade.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-xs"
                      onClick={() =>
                        handleCompleteExtraList(
                          huntBoard.jadeMaterials,
                          "Hunter's Jade"
                        )
                      }
                    >
                      Penuhi
                    </button>
                  )}
                </div>

                <div className="cost-ledger">
                  {huntBoard.jadeMaterials.map((m) => (
                    <span
                      key={m.key}
                      className={`mat-chip ${m.missing === 0 ? 'is-part-done' : ''}`}
                      data-tone="jade"
                    >
                      <span className="mat-chip-dot" aria-hidden="true" />
                      <span>{m.name}</span>
                      <span className="mat-chip-qty">
                        {formatNumber(Math.min(m.owned, m.required))}/
                        {formatNumber(m.required)}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {huntBoard.gatheringMaterials.length > 0 && (
              <div className="plan-card" data-tier="common">
                <div className="plan-card-head">
                  <div className="plan-title-group" style={{ minWidth: 160 }}>
                    <div className="slot-emblem" aria-hidden="true">
                      <Pickaxe size={17} strokeWidth={1.75} />
                    </div>
                    <div className="title-stack">
                      <h3 className="hunt-monster-name">Mining &amp; Gathering</h3>
                      <span className="title-subrow">
                        Kumpulkan dari Mining Outcrop &amp; Bonepile di peta eksplorasi
                      </span>
                    </div>
                  </div>
                  {missingGathering.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-xs"
                      onClick={() =>
                        handleCompleteExtraList(
                          huntBoard.gatheringMaterials,
                          'Ore & Bone'
                        )
                      }
                    >
                      Penuhi
                    </button>
                  )}
                </div>

                <div className="cost-ledger">
                  {huntBoard.gatheringMaterials.map((m) => (
                    <span
                      key={m.key}
                      className={`mat-chip ${m.missing === 0 ? 'is-part-done' : ''}`}
                      data-tone="ore"
                    >
                      <span className="mat-chip-dot" aria-hidden="true" />
                      <span>{m.name}</span>
                      <span className="mat-chip-qty">
                        {formatNumber(Math.min(m.owned, m.required))}/
                        {formatNumber(m.required)}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
