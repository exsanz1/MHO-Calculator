import type { CSSProperties } from 'react';
import { KEEPSAKE_MILESTONES } from '../data/mhoPresets';
import type { KeepsakeMilestone } from '../types/mho';
import { getRarityTier } from '../utils/rarityTheme';

interface RarityTrackProps {
  baseRarity: number;
  currentRarity: number;
  targetRarity: number;
  arCapRarity: number;
  isWeapon: boolean;
  isApex: boolean;
  onSelectTarget?: (rarity: number) => void;
}

const ALL_RARITIES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

/**
 * Interactive 14-step Rarity & AR Cap Gate Track.
 * Colors each step by its Monster Hunter rarity tier and lets players
 * click any valid rarity segment (>= currentRarity) to adjust target rarity directly.
 */
export function RarityTrack({
  baseRarity,
  currentRarity,
  targetRarity,
  arCapRarity,
  isWeapon,
  isApex,
  onSelectTarget,
}: RarityTrackProps) {
  const safeCurrent = Math.max(baseRarity, currentRarity);
  const safeTarget = Math.max(safeCurrent, targetRarity);
  const targetTier = getRarityTier(safeTarget);

  return (
    <div
      className="gate-track-box"
      aria-label={`Jalur rarity R${safeCurrent} ke R${safeTarget}, batas AR R${arCapRarity}`}
    >
      <div className="gate-track-header">
        <div className="gate-track-title">
          <span className="mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            R{safeCurrent} → R{safeTarget}
          </span>
          <span className="kind-badge">{targetTier.label}</span>
          {isWeapon && safeTarget >= 12 && (
            <span className="kind-badge is-radiant">Radiant Crystal</span>
          )}
          {isApex && <span className="kind-badge is-apex">Apex</span>}
        </div>
        <div className="gate-track-legend">
          {onSelectTarget && (
            <span className="gate-hint">Klik R untuk ubah target</span>
          )}
          <span>Batas AR: R{arCapRarity}</span>
        </div>
      </div>

      <div className="gate-segments cols-14" role="group" aria-label="Pilih target rarity">
        {ALL_RARITIES.map((r) => {
          const tier = getRarityTier(r);
          const isUnused = r < baseRarity;
          const isOwned = r >= baseRarity && r <= safeCurrent;
          const isPlanned = r > safeCurrent && r <= safeTarget;
          const isBlocked = isPlanned && r > arCapRarity;
          const isCapEdge = r === arCapRarity && arCapRarity < 14;
          const isCrystalZone = isWeapon && r >= 12;
          const canSelect = Boolean(onSelectTarget) && r >= safeCurrent;

          let barClass = 'gate-bar';
          if (isUnused) barClass += ' is-unused';
          else if (isOwned) barClass += ' is-owned';
          else if (isBlocked) barClass += ' is-blocked';
          else if (isPlanned) barClass += ' is-target';

          const segStyle = {
            '--seg-color': `var(--tier-${tier.key})`,
          } as CSSProperties;

          return (
            <button
              key={r}
              type="button"
              disabled={!canSelect}
              className={`gate-seg-btn ${isCapEdge ? 'is-cap-edge' : ''}`}
              style={segStyle}
              onClick={() => canSelect && onSelectTarget?.(r)}
              title={
                canSelect
                  ? `Set target ke R${r} (${tier.label})`
                  : isUnused
                    ? `Tree mulai dari R${baseRarity}`
                    : `Rarity saat ini R${safeCurrent}`
              }
              aria-label={`Set target ke R${r}`}
              aria-pressed={r === safeTarget}
            >
              <span className={barClass} />
              <span
                className={`gate-tick ${
                  r === safeTarget || r === safeCurrent
                    ? 'is-active'
                    : isCrystalZone
                      ? 'is-crystal'
                      : ''
                }`}
              >
                {r}
                {isCrystalZone && (
                  <span className="crystal-pip" aria-hidden="true" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface KeepsakeTrackProps {
  currentLevel: KeepsakeMilestone;
  targetLevel: KeepsakeMilestone;
  keepsakeCap: KeepsakeMilestone;
  ecoRank: number;
  onSelectTarget?: (level: KeepsakeMilestone) => void;
}

const PHASE_STEPS: KeepsakeMilestone[] = KEEPSAKE_MILESTONES.slice(1); // 20,30,40,50,60,70,80

function getKeepsakeStepColor(level: KeepsakeMilestone): string {
  if (level <= 30) return 'var(--tier-uncommon)';
  if (level <= 50) return 'var(--tier-rare)';
  if (level === 60) return 'var(--tier-heroic)';
  if (level === 70) return 'var(--tier-master)';
  return 'var(--tier-radiant)';
}

export function KeepsakeTrack({
  currentLevel,
  targetLevel,
  keepsakeCap,
  ecoRank,
  onSelectTarget,
}: KeepsakeTrackProps) {
  return (
    <div
      className="gate-track-box"
      aria-label={`Jalur Keepsake Lv ${currentLevel} ke Lv ${targetLevel}, batas Ecological Rank ${ecoRank} adalah Lv ${keepsakeCap}`}
    >
      <div className="gate-track-header">
        <div className="gate-track-title">
          <span className="mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            Lv {currentLevel} → Lv {targetLevel}
          </span>
          <span className="kind-badge">Ascension Track</span>
        </div>
        <div className="gate-track-legend">
          {onSelectTarget && (
            <span className="gate-hint">Klik level untuk ubah target</span>
          )}
          <span>
            Batas ER {ecoRank}: Lv {keepsakeCap}
          </span>
        </div>
      </div>

      <div className="gate-segments cols-7" role="group" aria-label="Pilih target level Keepsake">
        {PHASE_STEPS.map((lv) => {
          const isOwned = lv <= currentLevel;
          const isPlanned = lv > currentLevel && lv <= targetLevel;
          const isBlocked = isPlanned && lv > keepsakeCap;
          const isCapEdge = lv === keepsakeCap && keepsakeCap < 80;
          const canSelect = Boolean(onSelectTarget) && lv >= currentLevel;

          let barClass = 'gate-bar';
          if (isOwned) barClass += ' is-owned';
          else if (isBlocked) barClass += ' is-blocked';
          else if (isPlanned) barClass += ' is-target';

          const segStyle = {
            '--seg-color': getKeepsakeStepColor(lv),
          } as CSSProperties;

          return (
            <button
              key={lv}
              type="button"
              disabled={!canSelect}
              className={`gate-seg-btn ${isCapEdge ? 'is-cap-edge' : ''}`}
              style={segStyle}
              onClick={() => canSelect && onSelectTarget?.(lv)}
              title={
                canSelect
                  ? `Set target Keepsake ke Lv ${lv}`
                  : `Sudah tercapai (Lv ${currentLevel})`
              }
              aria-label={`Set target Keepsake ke Lv ${lv}`}
              aria-pressed={lv === targetLevel}
            >
              <span className={barClass} />
              <span
                className={`gate-tick ${
                  lv === targetLevel || lv === currentLevel ? 'is-active' : ''
                }`}
              >
                Lv {lv}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
