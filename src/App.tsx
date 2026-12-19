import { useEffect, useState } from 'react';
import {
  Check,
  Download,
  Maximize2,
  Moon,
  Smartphone,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { DEFAULT_CONFIG } from './data/catalog';
import { InstallModal } from './components/InstallModal';
import { IPhonePreview } from './components/IPhonePreview';
import { LivePreviewOverlay } from './components/LivePreviewOverlay';
import { StudioPanels } from './components/StudioPanels';
import type {
  PhoneScreenView,
  SavedSetup,
  StudioTab,
  ThemeConfig,
  ThemePreset,
} from './types/theme';
import {
  cloneConfig,
  decodeShareHash,
  loadActiveConfig,
  loadSavedSetups,
  persistSavedSetups,
  saveActiveConfig,
  STORAGE_STUDIO_DARK_KEY,
} from './utils/themeEngine';

const NAV_TABS: { id: StudioTab; label: string }[] = [
  { id: 'themes', label: 'Themes' },
  { id: 'icons', label: 'Icons' },
  { id: 'widgets', label: 'Widgets' },
  { id: 'wallpapers', label: 'Wallpapers' },
  { id: 'layout', label: 'Layout' },
];

const SCREEN_MODES: { id: PhoneScreenView; label: string }[] = [
  { id: 'lock', label: 'Lock' },
  { id: 'home1', label: 'Home 1' },
  { id: 'home2', label: 'Home 2' },
  { id: 'control', label: 'Control' },
];

export default function App() {
  const [config, setConfig] = useState<ThemeConfig>(() => {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#theme=')) {
      const shared = decodeShareHash(window.location.hash);
      if (shared) return shared;
    }
    return loadActiveConfig();
  });

  const [studioDark, setStudioDark] = useState<boolean>(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_STUDIO_DARK_KEY);
      if (stored === 'true') return true;
      if (stored === 'false') return false;
    } catch {
      // ignore storage errors
    }
    return false;
  });

  const [activeTab, setActiveTab] = useState<StudioTab>('themes');
  const [phoneScreen, setPhoneScreen] = useState<PhoneScreenView>('home1');
  const [livePreviewOpen, setLivePreviewOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<'customize' | 'preview'>('customize');
  const [savedSetups, setSavedSetups] = useState<SavedSetup[]>(() => loadSavedSetups());
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Sync Tailwind v4 class-based dark mode cleanly onto <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', studioDark);
    try {
      window.localStorage.setItem(STORAGE_STUDIO_DARK_KEY, String(studioDark));
    } catch {
      // ignore
    }
  }, [studioDark]);

  // Persist active theme configuration in localStorage
  useEffect(() => {
    saveActiveConfig(config);
  }, [config]);

  // Persist saved setups library
  useEffect(() => {
    persistSavedSetups(savedSetups);
  }, [savedSetups]);

  const updateConfig = (updater: (prev: ThemeConfig) => ThemeConfig) => {
    setConfig((prev) => updater(prev));
  };

  const handleApplyThemePreset = (preset: ThemePreset) => {
    setConfig({
      ...cloneConfig(preset.config),
      customWallpaperDataUrl: undefined,
    });
    setStudioDark(preset.config.appearance === 'dark');
    notify(`Applied ${preset.name}`);
  };

  const handleToggleDarkMode = () => {
    const nextDark = !studioDark;
    setStudioDark(nextDark);
    setConfig((prev) => ({ ...prev, appearance: nextDark ? 'dark' : 'light' }));
  };

  const handleSaveCurrentSetup = (name: string) => {
    const now = new Date().toISOString();
    const newSetup: SavedSetup = {
      id: `setup-${Date.now()}`,
      name,
      createdAt: now,
      updatedAt: now,
      isInstalled: false,
      config: { ...cloneConfig(config), customName: name },
    };
    setSavedSetups((prev) => [newSetup, ...prev]);
    setConfig((prev) => ({ ...prev, customName: name }));
    notify(`Saved "${name}"`);
  };

  const handleMarkInstalled = (setupName: string) => {
    const now = new Date().toISOString();
    const entry: SavedSetup = {
      id: `installed-${Date.now()}`,
      name: setupName,
      createdAt: now,
      updatedAt: now,
      isInstalled: true,
      config: { ...cloneConfig(config), customName: setupName },
    };
    setSavedSetups((prev) => [entry, ...prev]);
    setConfig((prev) => ({ ...prev, customName: setupName }));
    notify(`Profile "${setupName}" downloaded`);
  };

  const handleLoadSetup = (setup: SavedSetup) => {
    setConfig(cloneConfig(setup.config));
    setStudioDark(setup.config.appearance === 'dark');
    notify(`Loaded "${setup.name}"`);
  };

  const handleDeleteSetup = (id: string) => {
    setSavedSetups((prev) => prev.filter((item) => item.id !== id));
    notify('Setup removed');
  };

  const handleResetDefault = () => {
    setConfig(cloneConfig(DEFAULT_CONFIG));
    setStudioDark(DEFAULT_CONFIG.appearance === 'dark');
    notify('Reset to Obsidian Glass default');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f4f2] dark:bg-[#0e0e10] text-zinc-900 dark:text-zinc-100">
      {/* Top Bar Contract: 1-line brand — 5 concise nav links — 1 primary CTA */}
      <header className="sticky top-0 z-40 h-14 sm:h-16 px-4 sm:px-8 border-b border-zinc-200 dark:border-zinc-800 bg-[#f4f4f2]/92 dark:bg-[#0e0e10]/92 backdrop-blur-md flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => {
            setActiveTab('themes');
            setMobilePane('customize');
          }}
          className="text-lg font-display font-bold tracking-tight text-zinc-900 dark:text-zinc-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 rounded"
        >
          Atelier 17
        </button>

        <nav
          aria-label="Primary studio sections"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 rounded ${
                  isActive
                    ? 'text-zinc-900 dark:text-zinc-100'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[20px] h-[2px] bg-zinc-900 dark:bg-zinc-100"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setInstallOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install Theme</span>
          </button>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 pt-6 pb-24 lg:pb-12">
        {/* Compact workspace toolbar (Appearance toggle + Saved setups + Live Preview) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
              iPhone 17 Pro Max · {config.customName} ·{' '}
              {config.appearance === 'dark' ? 'Dark' : 'Light'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('saved');
                setMobilePane('customize');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'saved'
                  ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
              }`}
            >
              Saved ({savedSetups.length})
            </button>

            <button
              type="button"
              onClick={handleToggleDarkMode}
              aria-label={studioDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
            >
              {studioDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{studioDark ? 'Light' : 'Dark'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLivePreviewOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Live Preview</span>
            </button>
          </div>
        </div>

        {/* Mobile category tab scroller (visible below md breakpoint) */}
        <div
          role="tablist"
          aria-label="Customization sections"
          className={`md:hidden flex items-center gap-1.5 overflow-x-auto pb-4 mb-2 ${
            mobilePane === 'preview' ? 'hidden' : ''
          }`}
        >
          {[...NAV_TABS, { id: 'saved' as StudioTab, label: 'Saved' }].map((tab) => (
            <button
              key={`mob-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                activeTab === tab.id
                  ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Balanced 2-Column Studio Grid: Left controls / Right sticky iPhone 17 Pro Max stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Customization Column */}
          <div
            className={`lg:col-span-7 xl:col-span-7 ${
              mobilePane === 'preview' ? 'hidden lg:block' : 'block'
            }`}
          >
            <StudioPanels
              activeTab={activeTab}
              config={config}
              savedSetups={savedSetups}
              onUpdateConfig={updateConfig}
              onApplyThemePreset={handleApplyThemePreset}
              onSaveCurrentSetup={handleSaveCurrentSetup}
              onLoadSetup={handleLoadSetup}
              onDeleteSetup={handleDeleteSetup}
              onResetDefault={handleResetDefault}
              onOpenInstall={() => setInstallOpen(true)}
              onNotify={notify}
            />
          </div>

          {/* Live iPhone 17 Pro Max Preview Column */}
          <aside
            aria-label="Live iPhone 17 Pro Max preview"
            className={`lg:col-span-5 xl:col-span-5 lg:sticky lg:top-24 flex flex-col items-center ${
              mobilePane === 'customize' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#eaeae6] dark:bg-[#141417] px-4 py-6 sm:px-6 sm:py-8 flex flex-col items-center gap-5">
              {/* Screen switcher */}
              <div className="inline-flex items-center p-1 rounded-lg bg-zinc-300/60 dark:bg-zinc-800/90 gap-1">
                {SCREEN_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPhoneScreen(m.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      phoneScreen === m.id
                        ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Hardware preview frame */}
              <div className="py-1">
                <IPhonePreview
                  config={config}
                  screen={phoneScreen}
                  onChangeScreen={setPhoneScreen}
                  scale={0.96}
                  onAppTap={(label) => notify(`${label} shortcut preview`)}
                />
              </div>

              {/* Quiet caption + independent phone appearance switch */}
              <div className="w-full flex items-center justify-between gap-3 pt-2 border-t border-zinc-300/70 dark:border-zinc-800 text-xs">
                <span className="text-zinc-600 dark:text-zinc-400 truncate tabular-nums">
                  6.9&Prime; Super Retina XDR · 1320×2868
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateConfig((prev) => ({
                      ...prev,
                      appearance: prev.appearance === 'dark' ? 'light' : 'dark',
                    }))
                  }
                  className="font-medium text-zinc-900 dark:text-zinc-100 hover:underline whitespace-nowrap shrink-0"
                >
                  iOS {config.appearance === 'dark' ? 'Dark' : 'Light'}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Quiet editorial footer */}
      <footer className="hidden lg:block border-t border-zinc-200 dark:border-zinc-800 py-5 px-8">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-500">
          <span>Atelier 17 · Theme Studio for iPhone 17 Pro Max</span>
          <span>All setups are stored locally in your browser.</span>
        </div>
      </footer>

      {/* Mobile bottom switcher (respects <= 15% mobile sticky cap combined with 64px header) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/94 dark:bg-[#141417]/94 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-2">
        <button
          type="button"
          onClick={() => setMobilePane('customize')}
          className={`flex items-center justify-center gap-2 text-xs font-medium transition-colors ${
            mobilePane === 'customize'
              ? 'text-zinc-900 dark:text-zinc-100'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Customize</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex items-center justify-center gap-2 text-xs font-medium transition-colors border-l border-zinc-200 dark:border-zinc-800 ${
            mobilePane === 'preview'
              ? 'text-zinc-900 dark:text-zinc-100'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>Preview</span>
        </button>
      </div>

      {/* Full-screen Live Preview Overlay */}
      <LivePreviewOverlay
        open={livePreviewOpen}
        config={config}
        screen={phoneScreen}
        onChangeScreen={setPhoneScreen}
        onToggleAppearance={() =>
          updateConfig((prev) => ({
            ...prev,
            appearance: prev.appearance === 'dark' ? 'light' : 'dark',
          }))
        }
        onChangeFinish={(finish) => updateConfig((prev) => ({ ...prev, titaniumFinish: finish }))}
        onClose={() => setLivePreviewOpen(false)}
        onOpenInstall={() => {
          setLivePreviewOpen(false);
          setInstallOpen(true);
        }}
        onAppTap={(label) => notify(`${label} shortcut preview`)}
      />

      {/* One-Tap Install Modal */}
      <InstallModal
        open={installOpen}
        config={config}
        onClose={() => setInstallOpen(false)}
        onMarkInstalled={handleMarkInstalled}
        onNotify={notify}
      />

      {/* Transient feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium shadow-lg whitespace-nowrap"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
