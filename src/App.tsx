import {
  ClipboardList,
  Coins,
  Compass,
  Crosshair,
  Download,
  Menu,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Swords,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AdventurerPlanner } from './components/AdventurerPlanner';
import { GearPlanner } from './components/GearPlanner';
import { HuntBoard } from './components/HuntBoard';
import { SummaryInventory } from './components/SummaryInventory';
import type {
  AdventurerPlan,
  GearPlan,
  HuntEstimationMode,
  InventoryMap,
  VisagePlan,
} from './types/mho';
import {
  aggregateAllRequirements,
  aggregateMonsterHunts,
  formatNumber,
  getEcoInfoForAr,
  getMaxRarityForAr,
} from './utils/calculator';

type ViewId = 'gear' | 'adventurer' | 'hunt' | 'summary';
type ThemeMode = 'dark' | 'light';

interface SavedState {
  ar: number;
  gears: GearPlan[];
  adventurers: AdventurerPlan[];
  visages: VisagePlan[];
  inventory: InventoryMap;
  avgDropPerHunt: number;
  huntMode: HuntEstimationMode;
}

const STORAGE_KEY = 'mho-upgrade-calc-v2';
const THEME_KEY = 'mho-upgrade-theme-v1';

const DEFAULT_STATE: SavedState = {
  ar: 35,
  gears: [
    {
      id: 'gear-default-1',
      name: 'Blazing Shotel (Anjanath LS)',
      category: 'weapon',
      weaponType: 'Long Sword',
      monsterTree: 'anjanath',
      includeForge: false,
      currentRarity: 3,
      targetRarity: 8,
      enabled: true,
      useCustomMaterials: false,
    },
    {
      id: 'gear-default-2',
      name: 'Rathian Helm II',
      category: 'head',
      monsterTree: 'rathian',
      includeForge: true,
      currentRarity: 6,
      targetRarity: 8,
      enabled: true,
      useCustomMaterials: false,
    },
    {
      id: 'gear-default-3',
      name: 'Rathian Mail II',
      category: 'chest',
      monsterTree: 'rathian',
      includeForge: true,
      currentRarity: 6,
      targetRarity: 8,
      enabled: true,
      useCustomMaterials: false,
    },
  ],
  adventurers: [
    {
      id: 'adv-default-1',
      name: 'Midori',
      rarity: 'SSR',
      currentLevel: 0,
      targetLevel: 60,
      includeStartAscension: true,
      enabled: true,
    },
  ],
  visages: [
    {
      id: 'vis-default-1',
      name: 'Visage Card Utama',
      quality: 4,
      currentLevel: 1,
      targetLevel: 10,
      enabled: true,
    },
  ],
  inventory: {
    zenny: 150000,
    "hunter's jade i": 3,
    "hunter's jade ii": 6,
    "hunter's jade iii": 4,
    'verdant dew': 60,
    'clear amber': 5,
  },
  avgDropPerHunt: 2,
  huntMode: 'parallel',
};

function loadInitialState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      ar: typeof parsed.ar === 'number' ? parsed.ar : DEFAULT_STATE.ar,
      gears: Array.isArray(parsed.gears) ? parsed.gears : DEFAULT_STATE.gears,
      adventurers: Array.isArray(parsed.adventurers)
        ? parsed.adventurers
        : DEFAULT_STATE.adventurers,
      visages: Array.isArray(parsed.visages)
        ? parsed.visages
        : DEFAULT_STATE.visages,
      inventory:
        parsed.inventory && typeof parsed.inventory === 'object'
          ? parsed.inventory
          : DEFAULT_STATE.inventory,
      avgDropPerHunt:
        typeof parsed.avgDropPerHunt === 'number' && parsed.avgDropPerHunt >= 1
          ? Math.min(10, Math.round(parsed.avgDropPerHunt))
          : DEFAULT_STATE.avgDropPerHunt,
      huntMode:
        parsed.huntMode === 'conservative' ? 'conservative' : 'parallel',
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Fallback to default dark
  }
  return 'dark';
}

function ForgeGlyph() {
  return (
    <svg
      className="brand-glyph"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 2.5L24.5 14L14 25.5L3.5 14L14 2.5Z"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M14 7L20 14L14 21L8 14L14 7Z"
        stroke="var(--radiant)"
        strokeWidth="1.4"
        strokeLinejoin="round"
        fill="var(--accent-dim)"
      />
      <path d="M14 10.2L17.2 14L14 17.8L10.8 14L14 10.2Z" fill="var(--accent)" />
    </svg>
  );
}

const MINI_RING_R = 19;
const MINI_RING_C = 2 * Math.PI * MINI_RING_R;

export function App() {
  const [state, setState] = useState<SavedState>(loadInitialState);
  const [activeView, setActiveView] = useState<ViewId>('gear');
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const sidebarFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const maxRarityCap = useMemo(() => getMaxRarityForAr(state.ar), [state.ar]);
  const ecoInfo = useMemo(() => getEcoInfoForAr(state.ar), [state.ar]);

  const summary = useMemo(
    () =>
      aggregateAllRequirements(
        state.gears,
        state.adventurers,
        state.visages,
        state.inventory
      ),
    [state.gears, state.adventurers, state.visages, state.inventory]
  );

  const huntBoard = useMemo(
    () =>
      aggregateMonsterHunts(
        summary.materials,
        state.avgDropPerHunt,
        state.huntMode
      ),
    [summary.materials, state.avgDropPerHunt, state.huntMode]
  );

  const missingCount = useMemo(
    () => summary.materials.filter((m) => m.missing > 0).length,
    [summary.materials]
  );

  const readinessRatio = useMemo(() => {
    const req = summary.materials.reduce((s, m) => s + m.required, 0);
    const cov = summary.materials.reduce(
      (s, m) => s + Math.min(m.owned, m.required),
      0
    );
    return req > 0 ? cov / req : 1;
  }, [summary.materials]);

  const readinessPct = Math.round(readinessRatio * 100);
  const zennyRatio =
    summary.totalZenny > 0
      ? Math.min(1, summary.ownedZenny / summary.totalZenny)
      : 1;

  const enabledGearCount = useMemo(
    () => state.gears.filter((g) => g.enabled).length,
    [state.gears]
  );
  const enabledAdvCount = useMemo(
    () => state.adventurers.filter((a) => a.enabled).length,
    [state.adventurers]
  );
  const enabledVisCount = useMemo(
    () => state.visages.filter((v) => v.enabled).length,
    [state.visages]
  );
  const totalActiveTargets =
    enabledGearCount + enabledAdvCount + enabledVisCount;

  const setArClamped = (nextAr: number) => {
    const clamped = Math.max(1, Math.min(60, Math.round(nextAr)));
    setState((prev) => ({ ...prev, ar: clamped }));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleUpdateInventory = (key: string, value: number) => {
    setState((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        [key]: Math.max(0, value),
      },
    }));
  };

  const handleBatchUpdateInventory = (
    updates: Record<string, number>,
    message?: string
  ) => {
    setState((prev) => {
      const nextInventory = { ...prev.inventory };
      for (const [key, val] of Object.entries(updates)) {
        nextInventory[key] = Math.max(0, val);
      }
      return {
        ...prev,
        inventory: nextInventory,
      };
    });
    if (message) {
      setStatusMessage(message);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mho-upgrade-plan-ar${state.ar}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Data build di-export ke JSON');
  };

  const handleImportJson = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<SavedState>;
      if (!Array.isArray(parsed.gears) || !Array.isArray(parsed.adventurers)) {
        setStatusMessage('Format file JSON tidak valid');
        return;
      }
      setState({
        ar: typeof parsed.ar === 'number' ? parsed.ar : 35,
        gears: parsed.gears,
        adventurers: parsed.adventurers,
        visages: Array.isArray(parsed.visages) ? parsed.visages : [],
        inventory: parsed.inventory ?? {},
        avgDropPerHunt:
          typeof parsed.avgDropPerHunt === 'number' &&
          parsed.avgDropPerHunt >= 1
            ? Math.min(10, Math.round(parsed.avgDropPerHunt))
            : DEFAULT_STATE.avgDropPerHunt,
        huntMode:
          parsed.huntMode === 'conservative' ? 'conservative' : 'parallel',
      });
      setStatusMessage('Data build berhasil di-import');
    } catch {
      setStatusMessage('Gagal membaca file JSON');
    }
  };

  const handleResetAll = () => {
    setState(DEFAULT_STATE);
    setStatusMessage('Data dikembalikan ke contoh awal');
  };

  const selectView = (view: ViewId) => {
    setActiveView(view);
    setDrawerOpen(false);
  };

  const arSliderPct = ((state.ar - 1) / 59) * 100;

  return (
    <div className="workspace-shell">
      {/* Mobile Header Bar */}
      <header className="mobile-topbar">
        <button
          type="button"
          className="btn btn-icon btn-ghost"
          aria-label="Buka menu navigasi"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen((o) => !o)}
        >
          {drawerOpen ? (
            <X size={16} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Menu size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>

        <div className="brand-mark-row">
          <ForgeGlyph />
          <span className="brand-wordmark">MHO FORGE</span>
        </div>

        <button
          type="button"
          className="btn btn-icon btn-ghost"
          onClick={toggleTheme}
          aria-label={
            theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'
          }
        >
          {theme === 'dark' ? (
            <Sun size={16} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Backdrop for mobile sidebar drawer */}
      <div
        className={`drawer-backdrop ${drawerOpen ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={() => setDrawerOpen(false)}
      />

      {/* Left Sidebar (288px desktop, slide-over mobile) */}
      <aside
        className={`sidebar ${drawerOpen ? 'is-open' : ''}`}
        aria-label="Navigasi dan status rank"
      >
        <div className="sidebar-brand">
          <div className="brand-mark-row">
            <div className="brand-crest-tile">
              <ForgeGlyph />
            </div>
            <div style={{ minWidth: 0 }}>
              <p className="brand-wordmark">MHO FORGE</p>
              <span className="brand-meta">Outlanders Build Planner</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-icon btn-ghost"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Tema terang' : 'Tema gelap'}
            aria-label={
              theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'
            }
          >
            {theme === 'dark' ? (
              <Sun size={16} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Navigation Section */}
        <nav className="sidebar-section" aria-label="Menu utama">
          <p className="sidebar-label">Perencanaan Build</p>
          <div className="nav-list">
            <button
              type="button"
              className="nav-item"
              aria-current={activeView === 'gear' ? 'page' : undefined}
              onClick={() => selectView('gear')}
            >
              <span className="nav-icon-box" aria-hidden="true">
                <Swords size={15} strokeWidth={1.75} />
              </span>
              <span className="nav-item-label">Weapon &amp; Armor</span>
              <span className="nav-item-count">{state.gears.length}</span>
            </button>

            <button
              type="button"
              className="nav-item"
              aria-current={activeView === 'adventurer' ? 'page' : undefined}
              onClick={() => selectView('adventurer')}
            >
              <span className="nav-icon-box" aria-hidden="true">
                <Compass size={15} strokeWidth={1.75} />
              </span>
              <span className="nav-item-label">Keepsake &amp; Visage</span>
              <span className="nav-item-count">
                {state.adventurers.length + state.visages.length}
              </span>
            </button>

            <button
              type="button"
              className="nav-item"
              aria-current={activeView === 'hunt' ? 'page' : undefined}
              onClick={() => selectView('hunt')}
            >
              <span className="nav-icon-box" aria-hidden="true">
                <Crosshair size={15} strokeWidth={1.75} />
              </span>
              <span className="nav-item-label">Target Buruan</span>
              <span
                className={`nav-item-count ${
                  huntBoard.totalHunts > 0 ? 'is-alert' : ''
                }`}
              >
                {huntBoard.totalHunts > 0 ? `~${huntBoard.totalHunts}x` : '0'}
              </span>
            </button>

            <button
              type="button"
              className="nav-item"
              aria-current={activeView === 'summary' ? 'page' : undefined}
              onClick={() => selectView('summary')}
            >
              <span className="nav-icon-box" aria-hidden="true">
                <ClipboardList size={15} strokeWidth={1.75} />
              </span>
              <span className="nav-item-label">Ringkasan &amp; Stok Tas</span>
              <span
                className={`nav-item-count ${missingCount > 0 ? 'is-alert' : ''}`}
              >
                {missingCount}
              </span>
            </button>
          </div>
        </nav>

        {/* Interactive Rank Gate Controls */}
        <div className="sidebar-section">
          <p className="sidebar-label">Batas Progresi Hunter</p>
          <div className="sidebar-panel">
            <div className="ar-row">
              <label htmlFor="ar-input">Adventurer Rank</label>
              <div className="ar-stepper">
                <button
                  type="button"
                  className="stepper-btn"
                  aria-label="Kurangi Adventurer Rank"
                  onClick={() => setArClamped(state.ar - 1)}
                >
                  <Minus size={13} strokeWidth={2} aria-hidden="true" />
                </button>
                <input
                  id="ar-input"
                  type="text"
                  inputMode="numeric"
                  className="ar-input"
                  value={state.ar}
                  onChange={(e) => {
                    const val =
                      Number(e.target.value.replace(/\D/g, '')) || 1;
                    setArClamped(val);
                  }}
                />
                <button
                  type="button"
                  className="stepper-btn"
                  aria-label="Tambah Adventurer Rank"
                  onClick={() => setArClamped(state.ar + 1)}
                >
                  <Plus size={13} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>

            <input
              type="range"
              min={1}
              max={60}
              value={state.ar}
              aria-label="Geser Adventurer Rank 1 hingga 60"
              className="ar-slider"
              style={{
                background: `linear-gradient(90deg, var(--accent) ${arSliderPct}%, var(--bg-raised) ${arSliderPct}%)`,
              }}
              onChange={(e) => setArClamped(Number(e.target.value))}
            />

            <div className="cap-pills-grid">
              <div className="cap-pill">
                <span className="cap-pill-key">Maks Gear</span>
                <span className="cap-pill-val is-accent">R{maxRarityCap}</span>
              </div>
              <div className="cap-pill">
                <span className="cap-pill-key">Eco Rank</span>
                <span className="cap-pill-val is-radiant">
                  ER {ecoInfo.ecoRank}
                </span>
              </div>
              <div className="cap-pill">
                <span className="cap-pill-key">Keepsake</span>
                <span className="cap-pill-val">Lv {ecoInfo.keepsakeCap}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Loadout Pulse */}
        <div className="sidebar-section">
          <p className="sidebar-label">Status Farming</p>
          <div className="sidebar-panel">
            <div className="sidebar-pulse-row">
              <div className="mini-ring" aria-hidden="true">
                <svg viewBox="0 0 48 48">
                  <circle
                    className="ring-track"
                    cx="24"
                    cy="24"
                    r={MINI_RING_R}
                    strokeWidth="4.5"
                  />
                  <circle
                    className="ring-progress"
                    cx="24"
                    cy="24"
                    r={MINI_RING_R}
                    strokeWidth="4.5"
                    stroke={
                      readinessRatio >= 1 ? 'var(--positive)' : 'var(--accent)'
                    }
                    strokeDasharray={MINI_RING_C}
                    strokeDashoffset={MINI_RING_C * (1 - readinessRatio)}
                  />
                </svg>
                <span className="mini-ring-text">{readinessPct}%</span>
              </div>

              <div className="meta-kv-list">
                <div className="meta-kv">
                  <span className="meta-kv-key">Kurang Zenny</span>
                  <span
                    className={`meta-kv-val ${
                      summary.missingZenny === 0 ? 'is-positive' : 'is-negative'
                    }`}
                  >
                    {summary.missingZenny === 0
                      ? 'Cukup'
                      : `${formatNumber(summary.missingZenny)} z`}
                  </span>
                </div>

                <div className="meta-kv">
                  <span className="meta-kv-key">Material kurang</span>
                  <span className="meta-kv-val">{missingCount} jenis</span>
                </div>

                <div className="meta-kv">
                  <span className="meta-kv-key">Est. buruan</span>
                  <span
                    className={`meta-kv-val ${
                      huntBoard.totalHunts === 0 ? 'is-positive' : 'is-accent'
                    }`}
                  >
                    {huntBoard.totalHunts === 0
                      ? 'Selesai'
                      : `~${formatNumber(huntBoard.totalHunts)}x`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Footer Actions */}
        <div className="sidebar-footer">
          <div className="sidebar-actions">
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={handleExportJson}
              title="Export JSON"
            >
              <Download size={14} strokeWidth={1.75} aria-hidden="true" />
              Export
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => sidebarFileRef.current?.click()}
              title="Import JSON"
            >
              <Upload size={14} strokeWidth={1.75} aria-hidden="true" />
              Import
            </button>
            <button
              type="button"
              className="btn btn-sm btn-danger-ghost"
              onClick={handleResetAll}
              title="Reset ke contoh awal"
            >
              <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
              Reset
            </button>
          </div>
          <input
            ref={sidebarFileRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            aria-label="Import file JSON"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  handleImportJson(reader.result);
                }
              };
              reader.readAsText(file);
              e.target.value = '';
            }}
          />
          <p className="sidebar-source">
            Data: gacha.gg · GameWith · Game8 · Tersimpan lokal
          </p>
        </div>
      </aside>

      {/* Fluid Main Workspace */}
      <main className="main-stage">
        <div className="main-container">
          {/* Atmospheric Loadout Telemetry Command Bar */}
          <section className="command-banner" aria-label="Ringkasan cepat loadout">
            <button
              type="button"
              className="hud-stat hud-stat-action"
              onClick={() => selectView('hunt')}
            >
              <span className="hud-stat-label">
                <Crosshair size={13} strokeWidth={2} color="var(--cat-monster)" aria-hidden="true" />
                Target Buruan
              </span>
              <span
                className={`hud-stat-value ${
                  huntBoard.totalHunts === 0 ? 'is-positive' : 'is-gold'
                }`}
              >
                {huntBoard.totalHunts === 0
                  ? 'Selesai'
                  : `~${formatNumber(huntBoard.totalHunts)}x hunt`}
              </span>
              <span className="hud-stat-sub">
                {huntBoard.remainingMonsters === 0
                  ? 'Semua monster part sudah cukup'
                  : `${huntBoard.remainingMonsters} monster perlu diburu`}
              </span>
            </button>

            <button
              type="button"
              className="hud-stat hud-stat-action"
              onClick={() => selectView('summary')}
            >
              <span className="hud-stat-label">
                <Coins size={13} strokeWidth={2} color="var(--accent)" aria-hidden="true" />
                Total Biaya Zenny
              </span>
              <span className="hud-stat-value is-gold">
                {formatNumber(summary.totalZenny)} z
              </span>
              <span className="hud-stat-sub">
                {summary.missingZenny === 0
                  ? 'Stok Zenny mencukupi'
                  : `Kurang ${formatNumber(summary.missingZenny)} z di tas`}
              </span>
              <span className="meter-track" aria-hidden="true">
                <span
                  className={`meter-fill ${zennyRatio >= 1 ? 'is-complete' : ''}`}
                  style={{ transform: `scaleX(${Math.max(0.03, zennyRatio)})` }}
                />
              </span>
            </button>

            <button
              type="button"
              className="hud-stat hud-stat-action"
              onClick={() => selectView('summary')}
            >
              <span className="hud-stat-label">
                <ShieldCheck
                  size={13}
                  strokeWidth={2}
                  color={readinessRatio >= 1 ? 'var(--positive)' : 'var(--radiant)'}
                  aria-hidden="true"
                />
                Kesiapan Material
              </span>
              <span
                className={`hud-stat-value ${
                  readinessRatio >= 1 ? 'is-positive' : 'is-radiant'
                }`}
              >
                {readinessPct}%
              </span>
              <span className="hud-stat-sub">
                {missingCount === 0
                  ? 'Siap ditempa sekarang'
                  : `${missingCount} material masih kurang`}
              </span>
              <span className="meter-track" aria-hidden="true">
                <span
                  className={`meter-fill ${readinessRatio >= 1 ? 'is-complete' : ''}`}
                  style={{
                    transform: `scaleX(${Math.max(0.03, readinessRatio)})`,
                  }}
                />
              </span>
            </button>

            <button
              type="button"
              className="hud-stat hud-stat-action"
              onClick={() => selectView('gear')}
            >
              <span className="hud-stat-label">
                <Sparkles size={13} strokeWidth={2} color="var(--radiant)" aria-hidden="true" />
                Batas Rank Hunter
              </span>
              <span className="hud-stat-value">
                AR {state.ar} · R{maxRarityCap}
              </span>
              <span className="hud-stat-sub">
                ER {ecoInfo.ecoRank} ({ecoInfo.monsterStars}) ·{' '}
                {totalActiveTargets} rencana ({enabledGearCount}G/{enabledAdvCount}K/
                {enabledVisCount}V)
              </span>
            </button>
          </section>

          {statusMessage && (
            <div role="status" aria-live="polite" className="status-bar">
              <span>{statusMessage}</span>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setStatusMessage(null)}
              >
                Tutup
              </button>
            </div>
          )}

          <div key={activeView} className="view-enter">
            {activeView === 'gear' && (
              <GearPlanner
                gears={state.gears}
                maxRarityCap={maxRarityCap}
                avgDropPerHunt={state.avgDropPerHunt}
                huntMode={state.huntMode}
                onChange={(gears) => setState((prev) => ({ ...prev, gears }))}
                onOpenHuntBoard={() => selectView('hunt')}
              />
            )}

            {activeView === 'adventurer' && (
              <AdventurerPlanner
                adventurers={state.adventurers}
                visages={state.visages}
                currentEcoRank={ecoInfo.ecoRank}
                keepsakeCap={ecoInfo.keepsakeCap}
                onChangeAdventurers={(adventurers) =>
                  setState((prev) => ({ ...prev, adventurers }))
                }
                onChangeVisages={(visages) =>
                  setState((prev) => ({ ...prev, visages }))
                }
              />
            )}

            {activeView === 'hunt' && (
              <HuntBoard
                huntBoard={huntBoard}
                avgDropPerHunt={state.avgDropPerHunt}
                huntMode={state.huntMode}
                onChangeAvgDrop={(avgDropPerHunt) =>
                  setState((prev) => ({ ...prev, avgDropPerHunt }))
                }
                onChangeHuntMode={(huntMode) =>
                  setState((prev) => ({ ...prev, huntMode }))
                }
                onBatchUpdateInventory={handleBatchUpdateInventory}
                onGoToGear={() => selectView('gear')}
              />
            )}

            {activeView === 'summary' && (
              <SummaryInventory
                totalZenny={summary.totalZenny}
                ownedZenny={summary.ownedZenny}
                missingZenny={summary.missingZenny}
                materials={summary.materials}
                inventory={state.inventory}
                avgDropPerHunt={state.avgDropPerHunt}
                onChangeAvgDrop={(avgDropPerHunt) =>
                  setState((prev) => ({ ...prev, avgDropPerHunt }))
                }
                onUpdateInventory={handleUpdateInventory}
                onExportJson={handleExportJson}
                onImportJson={handleImportJson}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
