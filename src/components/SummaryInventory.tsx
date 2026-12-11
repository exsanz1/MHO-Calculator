import {
  Check,
  Coins,
  Crosshair,
  Download,
  Minus,
  Plus,
  Search,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type {
  AggregatedMaterial,
  InventoryMap,
  MaterialCategory,
} from '../types/mho';
import { formatNumber } from '../utils/calculator';
import { getMaterialCategoryTone } from '../utils/rarityTheme';
import { ReadinessChart } from './ReadinessChart';

interface SummaryInventoryProps {
  totalZenny: number;
  ownedZenny: number;
  missingZenny: number;
  materials: AggregatedMaterial[];
  inventory: InventoryMap;
  avgDropPerHunt: number;
  onChangeAvgDrop: (next: number) => void;
  onUpdateInventory: (key: string, value: number) => void;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => void;
}

const CATEGORY_LABELS: Record<MaterialCategory | 'all', string> = {
  all: 'Semua',
  jade_crystal: 'Jade & Crystal',
  monster: 'Monster Parts',
  ore_bone: 'Ore & Bone',
  dew: 'Dew',
  amber: 'Amber',
  pigment: 'Pigment',
  custom: 'Custom',
  currency: 'Currency',
};

const FILTER_CATEGORIES: Array<MaterialCategory | 'all'> = [
  'all',
  'jade_crystal',
  'monster',
  'ore_bone',
  'dew',
  'amber',
  'pigment',
  'custom',
];

export function SummaryInventory({
  totalZenny,
  ownedZenny,
  missingZenny,
  materials,
  inventory,
  avgDropPerHunt,
  onChangeAvgDrop,
  onUpdateInventory,
  onExportJson,
  onImportJson,
}: SummaryInventoryProps) {
  const [filterCat, setFilterCat] = useState<MaterialCategory | 'all'>('all');
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = materials.filter((m) => {
    if (filterCat !== 'all' && m.category !== filterCat) return false;
    if (onlyMissing && m.missing === 0) return false;
    if (
      normalizedQuery &&
      !m.name.toLowerCase().includes(normalizedQuery) &&
      !m.sources.some((s) => s.toLowerCase().includes(normalizedQuery))
    ) {
      return false;
    }
    return true;
  });

  const zennyRatio = totalZenny > 0 ? Math.min(1, ownedZenny / totalZenny) : 1;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section aria-labelledby="summary-page-title">
      <header className="page-header">
        <div>
          <h1 id="summary-page-title" className="page-title">
            Ringkasan &amp; Stok Tas
          </h1>
          <p className="page-subhead">
            Pantau kesiapan tiap kategori material, perbarui stok tas dalam satu klik, dan estimasi jumlah hunt
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} strokeWidth={1.75} aria-hidden="true" />
            Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            aria-label="Import file JSON build"
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={onExportJson}
          >
            <Download size={15} strokeWidth={1.75} aria-hidden="true" />
            Export JSON
          </button>
        </div>
      </header>

      {/* Asymmetric Hero: Radial Readiness Breakdown + Farming Wallet */}
      <div className="summary-hero-grid">
        <ReadinessChart materials={materials} />

        <div className="moment-card wallet-stack">
          <div className="wallet-head">
            <div>
              <div className="stat-label">Total Zenny dibutuhkan</div>
              <div className="stat-figure" style={{ marginBlockStart: 6, color: 'var(--accent)' }}>
                {formatNumber(totalZenny)} z
              </div>
              <div style={{ marginBlockStart: 10 }}>
                <span
                  className={`status-pill ${
                    missingZenny === 0 ? 'is-positive' : 'is-negative'
                  }`}
                >
                  <span className="status-dot" aria-hidden="true" />
                  {missingZenny === 0
                    ? 'Zenny mencukupi'
                    : `Kurang ${formatNumber(missingZenny)} z`}
                </span>
              </div>
            </div>

            <div className="wallet-coin-icon" aria-hidden="true">
              <Coins size={20} strokeWidth={1.75} />
            </div>
          </div>

          <div className="meter-track" aria-hidden="true">
            <div
              className={`meter-fill ${zennyRatio >= 1 ? 'is-complete' : ''}`}
              style={{ transform: `scaleX(${Math.max(0.03, zennyRatio)})` }}
            />
          </div>

          <div className="wallet-divider" />

          <div className="field">
            <label htmlFor="owned-zenny-input">Stok Zenny di tas</label>
            <input
              id="owned-zenny-input"
              type="text"
              inputMode="numeric"
              className="mono"
              value={formatNumber(ownedZenny)}
              onChange={(e) => {
                const val = Number(e.target.value.replace(/\D/g, '')) || 0;
                onUpdateInventory('zenny', val);
              }}
            />
            <div className="wallet-quick-row">
              <button
                type="button"
                className="btn btn-xs"
                onClick={() => onUpdateInventory('zenny', ownedZenny + 50000)}
              >
                +50k
              </button>
              <button
                type="button"
                className="btn btn-xs"
                onClick={() => onUpdateInventory('zenny', ownedZenny + 100000)}
              >
                +100k
              </button>
              <button
                type="button"
                className="btn btn-xs"
                onClick={() => onUpdateInventory('zenny', totalZenny)}
              >
                Pas target
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="avg-drop-input">Asumsi drop monster per hunt</label>
            <div className="ar-stepper" style={{ width: '100%' }}>
              <button
                type="button"
                className="stepper-btn"
                aria-label="Kurangi asumsi drop per hunt"
                onClick={() => onChangeAvgDrop(Math.max(1, avgDropPerHunt - 1))}
              >
                <Minus size={13} strokeWidth={2} aria-hidden="true" />
              </button>
              <input
                id="avg-drop-input"
                type="text"
                inputMode="numeric"
                className="mono"
                style={{ textAlign: 'center', height: 28 }}
                value={avgDropPerHunt}
                onChange={(e) => {
                  const val = Math.max(
                    1,
                    Math.min(10, Number(e.target.value.replace(/\D/g, '')) || 1)
                  );
                  onChangeAvgDrop(val);
                }}
              />
              <button
                type="button"
                className="stepper-btn"
                aria-label="Tambah asumsi drop per hunt"
                onClick={() => onChangeAvgDrop(Math.min(10, avgDropPerHunt + 1))}
              >
                <Plus size={13} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Pills + Search + Missing Toggle */}
      <div className="table-controls">
        <div
          className="segment-group"
          role="group"
          aria-label="Filter kategori material"
        >
          {FILTER_CATEGORIES.map((cat) => {
            const count =
              cat === 'all'
                ? materials.length
                : materials.filter((m) => m.category === cat).length;

            if (cat !== 'all' && count === 0 && filterCat !== cat) return null;

            return (
              <button
                key={cat}
                type="button"
                className="segment-btn"
                data-tone={cat === 'all' ? undefined : getMaterialCategoryTone(cat)}
                aria-pressed={filterCat === cat}
                onClick={() => setFilterCat(cat)}
              >
                {cat !== 'all' && (
                  <span className="mat-chip-dot" aria-hidden="true" />
                )}
                <span>{CATEGORY_LABELS[cat]}</span>
                <span className="mono" style={{ fontSize: 11, opacity: 0.75 }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="table-filter-right">
          <div className="search-box">
            <Search
              size={14}
              strokeWidth={1.75}
              className="search-box-icon"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari material / gear..."
              aria-label="Cari material atau nama gear"
            />
          </div>

          <label className="check-label">
            <input
              type="checkbox"
              checked={onlyMissing}
              onChange={(e) => setOnlyMissing(e.target.checked)}
            />
            Hanya yang kurang
          </label>
        </div>
      </div>

      {/* Natural-scrolling Semantic Ledger Table */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Tabel kebutuhan dan stok material"
        className="table-surface"
      >
        <table className="ledger-table">
          <thead>
            <tr>
              <th scope="col">Material</th>
              <th scope="col">Kategori</th>
              <th scope="col" className="col-num">
                Butuh
              </th>
              <th scope="col" className="col-num">
                Stok tas
              </th>
              <th scope="col">Status</th>
              <th scope="col" className="col-num">
                Est. hunt
              </th>
              <th scope="col">Dipakai oleh</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  style={{
                    textAlign: 'center',
                    padding: 36,
                    color: 'var(--text-muted)',
                  }}
                >
                  {materials.length === 0
                    ? 'Belum ada kebutuhan material dari rencana aktif'
                    : 'Tidak ada material yang cocok dengan filter saat ini'}
                </td>
              </tr>
            ) : (
              filtered.map((m) => {
                const ownedVal = inventory[m.key] ?? 0;
                const isDone = m.missing === 0;
                const tone = getMaterialCategoryTone(m.category);
                const estHunts =
                  m.category === 'monster' && m.missing > 0
                    ? Math.ceil(m.missing / avgDropPerHunt)
                    : null;

                return (
                  <tr key={m.key} className={isDone ? 'is-done' : ''}>
                    <th scope="row">{m.name}</th>
                    <td data-label="Kategori">
                      <span className="cat-pill" data-tone={tone}>
                        <span className="mat-chip-dot" aria-hidden="true" />
                        {CATEGORY_LABELS[m.category]}
                      </span>
                    </td>
                    <td data-label="Butuh" className="col-num mono" style={{ fontWeight: 600 }}>
                      {formatNumber(m.required)}
                    </td>
                    <td data-label="Stok tas" className="col-num">
                      <div className="stock-control">
                        <button
                          type="button"
                          className="stepper-btn"
                          aria-label={`Kurangi stok ${m.name}`}
                          onClick={() =>
                            onUpdateInventory(m.key, Math.max(0, ownedVal - 1))
                          }
                        >
                          <Minus size={12} strokeWidth={2} aria-hidden="true" />
                        </button>
                        <input
                          type="text"
                          inputMode="numeric"
                          className="num-input-cell"
                          aria-label={`Stok tas untuk ${m.name}`}
                          value={ownedVal}
                          onChange={(e) => {
                            const val =
                              Number(e.target.value.replace(/\D/g, '')) || 0;
                            onUpdateInventory(m.key, val);
                          }}
                        />
                        <button
                          type="button"
                          className="stepper-btn"
                          aria-label={`Tambah stok ${m.name}`}
                          onClick={() => onUpdateInventory(m.key, ownedVal + 1)}
                        >
                          <Plus size={12} strokeWidth={2} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={`fill-btn ${isDone ? 'is-done' : ''}`}
                          title={
                            isDone
                              ? 'Stok sudah cukup'
                              : `Set stok pas (${formatNumber(m.required)})`
                          }
                          aria-label={`Penuhi stok ${m.name} ke ${m.required}`}
                          onClick={() => onUpdateInventory(m.key, m.required)}
                        >
                          <Check size={13} strokeWidth={2.25} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                    <td data-label="Status">
                      <span
                        className={`status-pill ${
                          isDone ? 'is-positive' : 'is-negative'
                        }`}
                      >
                        <span className="status-dot" aria-hidden="true" />
                        {isDone
                          ? 'Cukup'
                          : `Kurang ${formatNumber(m.missing)}`}
                      </span>
                    </td>
                    <td data-label="Est. hunt" className="col-num">
                      {estHunts !== null ? (
                        <span className="hunt-badge">
                          <Crosshair size={11} strokeWidth={2} aria-hidden="true" />
                          ~{estHunts}x
                        </span>
                      ) : (
                        <span className="mono" style={{ color: 'var(--text-muted)' }}>
                          —
                        </span>
                      )}
                    </td>
                    <td data-label="Dipakai oleh" className="source-cell">
                      {m.sources.join(', ')}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p style={{ margin: '14px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
        Catatan melding: Hunter&apos;s Jade dan Amber tier bawah dapat disintesis 3:1 ke tier berikutnya
      </p>
    </section>
  );
}
