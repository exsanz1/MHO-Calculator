import { useId } from 'react';
import type { AggregatedMaterial, MaterialCategory } from '../types/mho';
import { formatNumber } from '../utils/calculator';
import { getMaterialCategoryTone } from '../utils/rarityTheme';

interface ReadinessChartProps {
  materials: AggregatedMaterial[];
}

const ORDERED_CATEGORIES: Array<{ key: MaterialCategory; label: string }> = [
  { key: 'jade_crystal', label: 'Jade & Crystal' },
  { key: 'monster', label: 'Monster Parts' },
  { key: 'dew', label: 'Dew (Keepsake)' },
  { key: 'amber', label: 'Amber (Ascension)' },
  { key: 'pigment', label: 'Pigment (Visage)' },
  { key: 'ore_bone', label: 'Ore & Bone' },
  { key: 'custom', label: 'Custom' },
];

const GAUGE_R = 58;
const GAUGE_C = 2 * Math.PI * GAUGE_R;

/**
 * Primary visual moment on the Summary screen:
 * Radial readiness ring paired with semantic color-coded category progress bars.
 */
export function ReadinessChart({ materials }: ReadinessChartProps) {
  const gradId = useId();
  const totalReq = materials.reduce((sum, m) => sum + m.required, 0);
  const totalCovered = materials.reduce(
    (sum, m) => sum + Math.min(m.owned, m.required),
    0
  );
  const totalMissing = Math.max(0, totalReq - totalCovered);
  const ratio = totalReq > 0 ? totalCovered / totalReq : 1;
  const pct = Math.round(ratio * 100);
  const isAllReady = totalMissing === 0;

  const rows = ORDERED_CATEGORIES.map((cat) => {
    const items = materials.filter((m) => m.category === cat.key);
    const req = items.reduce((s, m) => s + m.required, 0);
    const covered = items.reduce((s, m) => s + Math.min(m.owned, m.required), 0);
    const missing = Math.max(0, req - covered);
    const catRatio = req > 0 ? covered / req : 1;
    return { ...cat, req, covered, missing, ratio: catRatio };
  }).filter((r) => r.req > 0);

  return (
    <div className="moment-card" aria-labelledby="readiness-title">
      <div className="readiness-layout">
        <div className="gauge-panel">
          <div className="radial-gauge" role="img" aria-label={`Kesiapan material ${pct} persen`}>
            <svg viewBox="0 0 140 140" aria-hidden="true">
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop
                    offset="0%"
                    stopColor={isAllReady ? 'var(--positive)' : 'var(--accent)'}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--radiant)"
                  />
                </linearGradient>
              </defs>
              <circle
                className="ring-track"
                cx="70"
                cy="70"
                r={GAUGE_R}
                strokeWidth="10"
              />
              <circle
                className="ring-progress"
                cx="70"
                cy="70"
                r={GAUGE_R}
                strokeWidth="10"
                stroke={`url(#${gradId})`}
                strokeDasharray={GAUGE_C}
                strokeDashoffset={GAUGE_C * (1 - ratio)}
              />
            </svg>
            <div className="radial-center">
              <span className="stat-figure">{pct}%</span>
              <span className="radial-caption">Kesiapan</span>
            </div>
          </div>

          <div>
            <div id="readiness-title" className="stat-label">
              {formatNumber(totalCovered)} / {formatNumber(totalReq)} item
            </div>
            <div
              className="stat-sub"
              style={{
                color: isAllReady ? 'var(--positive)' : 'var(--text-muted)',
              }}
            >
              {isAllReady
                ? 'Semua material siap'
                : `Kurang ${formatNumber(totalMissing)} item`}
            </div>
          </div>
        </div>

        {rows.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
            Aktifkan minimal satu rencana gear, Keepsake, atau Visage untuk memantau progres farming
          </p>
        ) : (
          <div className="category-bars">
            {rows.map((row) => {
              const isComplete = row.missing === 0;
              const tone = getMaterialCategoryTone(row.key);

              return (
                <div key={row.key} className="cat-bar-row" data-tone={tone}>
                  <span className="cat-bar-name">
                    <span className="mat-chip-dot" aria-hidden="true" />
                    {row.label}
                  </span>
                  <div
                    className="cat-bar-track"
                    role="progressbar"
                    aria-label={`${row.label} ${Math.round(row.ratio * 100)}%`}
                    aria-valuenow={Math.round(row.ratio * 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`cat-bar-fill ${isComplete ? 'is-complete' : ''}`}
                      style={{
                        transform: `scaleX(${Math.max(0.02, row.ratio)})`,
                      }}
                    />
                  </div>
                  <span className="cat-bar-meta">
                    {formatNumber(row.covered)}/{formatNumber(row.req)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
