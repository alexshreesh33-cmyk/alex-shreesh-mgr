import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Bookmark,
  Check,
  Download,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ACCENT_SWATCHES,
  APP_CATALOG,
  ICON_PACKS,
  LAYOUT_PRESETS,
  THEME_PRESETS,
  TITANIUM_FINISHES,
  WALLPAPERS,
  WIDGET_CATALOG,
} from '../data/catalog';
import type {
  ClockFontStyle,
  IconShape,
  SavedSetup,
  StudioTab,
  ThemeConfig,
  ThemePreset,
  WidgetId,
} from '../types/theme';
import {
  applyLayoutPreset,
  getAppById,
  reorderList,
  swapHomeAndDockApp,
} from '../utils/themeEngine';
import { IconGlyph } from './IconGlyph';

interface StudioPanelsProps {
  activeTab: StudioTab;
  config: ThemeConfig;
  savedSetups: SavedSetup[];
  onUpdateConfig: (updater: (prev: ThemeConfig) => ThemeConfig) => void;
  onApplyThemePreset: (preset: ThemePreset) => void;
  onSaveCurrentSetup: (name: string) => void;
  onLoadSetup: (setup: SavedSetup) => void;
  onDeleteSetup: (id: string) => void;
  onResetDefault: () => void;
  onOpenInstall: () => void;
  onNotify: (msg: string) => void;
}

const CLOCK_STYLES: { id: ClockFontStyle; label: string; sampleClass: string }[] = [
  { id: 'modern', label: 'Modern Sans', sampleClass: 'font-display font-semibold' },
  { id: 'serif', label: 'Editorial Serif', sampleClass: 'font-serif font-medium' },
  { id: 'mono', label: 'Tabular Mono', sampleClass: 'font-mono font-medium' },
  { id: 'bold', label: 'Display Bold', sampleClass: 'font-display font-bold' },
];

export function StudioPanels({
  activeTab,
  config,
  savedSetups,
  onUpdateConfig,
  onApplyThemePreset,
  onSaveCurrentSetup,
  onLoadSetup,
  onDeleteSetup,
  onResetDefault,
  onOpenInstall,
  onNotify,
}: StudioPanelsProps) {
  const [themeFilter, setThemeFilter] = useState<'all' | 'light' | 'dark'>('all');
  const [wallpaperFilter, setWallpaperFilter] = useState<'All' | 'Curated' | 'Minimal' | 'Studio'>('All');
  const [saveName, setSaveName] = useState('');
  const [saveError, setSaveError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = saveName.trim();
    if (!trimmed) {
      setSaveError('Enter a name for this setup before saving.');
      return;
    }
    setSaveError('');
    onSaveCurrentSetup(trimmed);
    setSaveName('');
  };

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Choose an image file (JPG, PNG, or WebP)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateConfig((prev) => ({
          ...prev,
          customWallpaperDataUrl: reader.result as string,
        }));
        onNotify('Custom wallpaper applied to preview');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (activeTab === 'themes') {
    const filtered = THEME_PRESETS.filter((t) =>
      themeFilter === 'all' ? true : t.config.appearance === themeFilter
    );

    return (
      <section aria-label="Curated themes" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight [text-wrap:balance]">
              Curated iOS Themes
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Select a complete pairing of wallpaper, icon pack, widgets, and hardware finish.
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-800/80 gap-1">
            {([
              { id: 'all', label: 'All Themes' },
              { id: 'light', label: 'Light Mode' },
              { id: 'dark', label: 'Dark Mode' },
            ] as const).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setThemeFilter(mode.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  themeFilter === mode.id
                    ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((preset) => {
            const wall = WALLPAPERS.find((w) => w.id === preset.config.wallpaperId);
            const isActive = config.themeId === preset.id;
            const packName = ICON_PACKS.find((p) => p.id === preset.config.iconPack)?.name;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyThemePreset(preset)}
                className={`group text-left rounded-xl overflow-hidden border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 ${
                  isActive
                    ? 'border-zinc-900 dark:border-zinc-100 bg-white dark:bg-[#17171a] shadow-sm'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-zinc-400 dark:hover:border-zinc-600'
                }`}
              >
                {/* Wallpaper preview band */}
                <div
                  className="relative h-32 w-full overflow-hidden"
                  style={{ backgroundColor: wall?.dominantHex || '#18181b' }}
                >
                  {wall?.imageUrl && (
                    <img
                      src={wall.imageUrl}
                      alt={preset.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                      style={
                        wall.cropScale
                          ? { transform: `scale(${wall.cropScale})` }
                          : undefined
                      }
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/72 via-black/28 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <p className="text-[11px] text-white/80">
                        {preset.edition} · {preset.config.appearance === 'dark' ? 'Dark' : 'Light'}
                      </p>
                      <h2 className="text-base font-display font-semibold leading-tight">
                        {preset.name}
                      </h2>
                    </div>
                    {isActive && (
                      <span className="w-6 h-6 rounded-full bg-white text-zinc-900 flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      </span>
                    )}
                  </div>
                </div>

                {/* Clean unboxed details */}
                <div className="p-4 space-y-2">
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {preset.tagline}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-500">
                    {packName} · {preset.designer}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Titanium finish quick strip */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              iPhone 17 Pro Max Finish
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Preview against your exact titanium rail color.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {TITANIUM_FINISHES.map((finish) => {
              const selected = config.titaniumFinish === finish.id;
              return (
                <button
                  key={finish.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({ ...prev, titaniumFinish: finish.id }))
                  }
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/15"
                    style={{ backgroundColor: finish.swatchHex }}
                  />
                  <span>{finish.name.replace(' Titanium', '')}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (activeTab === 'icons') {
    const sampleApps = APP_CATALOG.slice(0, 4);
    return (
      <section aria-label="Icon pack customizer" className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
            Icon Packs &amp; Glyphs
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Switch rendering style, geometry, tint color, and badge visibility in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ICON_PACKS.map((pack) => {
            const active = config.iconPack === pack.id;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => onUpdateConfig((prev) => ({ ...prev, iconPack: pack.id }))}
                className={`text-left p-4 rounded-xl border transition-colors ${
                  active
                    ? 'border-zinc-900 dark:border-zinc-100 bg-white dark:bg-[#1a1a1e]'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-zinc-400 dark:hover:border-zinc-600'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {pack.name}
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                      {pack.description}
                    </p>
                  </div>
                  {active && (
                    <span className="w-5 h-5 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" strokeWidth={2.5} />
                    </span>
                  )}
                </div>
                <div
                  className={`flex items-center gap-2 p-2.5 rounded-lg pointer-events-none ${
                    config.appearance === 'dark' ? 'bg-zinc-900' : 'bg-zinc-200/75'
                  }`}
                >
                  {sampleApps.map((app) => (
                    <div key={`${pack.id}-${app.id}`} className="scale-90 -m-1">
                      <IconGlyph
                        app={app}
                        iconPack={pack.id}
                        iconShape={config.iconShape}
                        iconSize="standard"
                        appearance={config.appearance}
                        useCustomTint={config.useCustomTint}
                        iconTintHex={config.iconTintHex}
                        showBadges={false}
                        showLabel={false}
                        compact
                        interactive={false}
                      />
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Controls divided cleanly with hairlines */}
        <div className="space-y-5 pt-5 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Corner Geometry
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Adjust outer silhouette across home screen and dock.
              </p>
            </div>
            <div className="inline-flex items-center p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-800/80 gap-1">
              {([
                { id: 'classic', label: 'Classic' },
                { id: 'squircle', label: 'Squircle' },
                { id: 'rounded', label: 'Rounded' },
              ] as { id: IconShape; label: string }[]).map((shape) => (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() => onUpdateConfig((prev) => ({ ...prev, iconShape: shape.id }))}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    config.iconShape === shape.id
                      ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {shape.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Icon Size &amp; Labels
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Large mode hides app labels for a clean gallery grid.
              </p>
            </div>
            <div className="inline-flex items-center p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-800/80 gap-1">
              <button
                type="button"
                onClick={() => onUpdateConfig((prev) => ({ ...prev, iconSize: 'standard' }))}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  config.iconSize === 'standard'
                    ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                Standard
              </button>
              <button
                type="button"
                onClick={() => onUpdateConfig((prev) => ({ ...prev, iconSize: 'large' }))}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  config.iconSize === 'large'
                    ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                Large (No Labels)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Custom Glyph Tint
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Apply a unified accent hue across every icon in your pack.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={config.useCustomTint}
              onClick={() =>
                onUpdateConfig((prev) => ({ ...prev, useCustomTint: !prev.useCustomTint }))
              }
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                config.useCustomTint
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                  : 'bg-white dark:bg-[#161618] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800'
              }`}
            >
              {config.useCustomTint ? 'Tint Enabled' : 'Pack Default'}
            </button>
          </div>

          {config.useCustomTint && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {ACCENT_SWATCHES.map((swatch) => {
                const selected = config.iconTintHex.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    aria-label={`Set tint to ${swatch.name}`}
                    title={swatch.name}
                    onClick={() =>
                      onUpdateConfig((prev) => ({
                        ...prev,
                        iconTintHex: swatch.hex,
                        useCustomTint: true,
                      }))
                    }
                    className={`w-8 h-8 rounded-full border border-black/15 transition-transform ${
                      selected
                        ? 'ring-2 ring-zinc-900 dark:ring-zinc-100 ring-offset-2 ring-offset-[#f4f4f2] dark:ring-offset-[#0e0e10] scale-105'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
              <label className="inline-flex items-center gap-2 pl-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span>Custom</span>
                <input
                  type="color"
                  value={config.iconTintHex}
                  onChange={(e) =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      iconTintHex: e.target.value,
                      useCustomTint: true,
                    }))
                  }
                  aria-label="Pick custom icon tint color"
                  className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>
          )}

          <div className="flex items-center justify-between gap-4 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Notification Badges
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Show unread indicator dots on Mail and Messages.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={config.showBadges}
              onClick={() => onUpdateConfig((prev) => ({ ...prev, showBadges: !prev.showBadges }))}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                config.showBadges
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                  : 'bg-white dark:bg-[#161618] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800'
              }`}
            >
              {config.showBadges ? 'Shown' : 'Hidden'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (activeTab === 'widgets') {
    const toggleWidget = (id: WidgetId) => {
      onUpdateConfig((prev) => ({
        ...prev,
        widgets: prev.widgets.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w)),
      }));
    };
    const setWidgetSize = (id: WidgetId, size: 'small' | 'medium') => {
      onUpdateConfig((prev) => ({
        ...prev,
        widgets: prev.widgets.map((w) => (w.id === id ? { ...w, size, enabled: true } : w)),
      }));
    };
    const toggleClockDial = () => {
      onUpdateConfig((prev) => ({
        ...prev,
        widgets: prev.widgets.map((w) =>
          w.id === 'clock'
            ? { ...w, variant: w.variant === 'alt' ? 'primary' : 'alt', enabled: true }
            : w
        ),
      }));
    };

    return (
      <section aria-label="Custom widgets" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
              Home Screen Widgets
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Enable up to two widgets on Page 1 and customize their material surface.
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-800/80 gap-1">
            {(['frosted', 'matte', 'outline'] as const).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => onUpdateConfig((prev) => ({ ...prev, widgetStyle: style }))}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                  config.widgetStyle === style
                    ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {WIDGET_CATALOG.map((meta) => {
            const instance = config.widgets.find((w) => w.id === meta.id) ?? {
              id: meta.id,
              enabled: false,
              size: 'small' as const,
              variant: 'primary' as const,
            };
            return (
              <div
                key={meta.id}
                className="py-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {meta.name}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {meta.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {meta.id === 'clock' && (
                    <button
                      type="button"
                      onClick={toggleClockDial}
                      className="px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      {instance.variant === 'alt' ? 'Analog Dial' : 'Digital'}
                    </button>
                  )}

                  <div className="inline-flex items-center p-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800/80 gap-0.5">
                    {meta.supportedSizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setWidgetSize(meta.id, sz)}
                        className={`px-2.5 py-1 rounded text-[11px] font-medium capitalize transition-colors ${
                          instance.size === sz && instance.enabled
                            ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                            : 'text-zinc-600 dark:text-zinc-400'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={instance.enabled}
                    aria-label={`Toggle ${meta.name} widget`}
                    onClick={() => toggleWidget(meta.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors min-w-[68px] ${
                      instance.enabled
                        ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                        : 'bg-white dark:bg-[#161618] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    {instance.enabled ? 'Active' : 'Off'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Lock screen clock typography */}
        <div className="space-y-3 pt-1">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Lock Screen Clock Typeface
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Switch to Lock Screen in the preview pane to compare numeral styles.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {CLOCK_STYLES.map((style) => {
              const selected = config.clockFontStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({ ...prev, clockFontStyle: style.id }))
                  }
                  className={`py-3 px-3 rounded-xl border text-center transition-colors ${
                    selected
                      ? 'border-zinc-900 dark:border-zinc-100 bg-white dark:bg-[#1a1a1e] text-zinc-900 dark:text-zinc-100'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-zinc-600'
                  }`}
                >
                  <span className={`block text-2xl tabular-nums leading-none ${style.sampleClass}`}>
                    9:41
                  </span>
                  <span className="block text-[11px] mt-1.5">{style.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (activeTab === 'wallpapers') {
    const filtered = WALLPAPERS.filter((w) =>
      wallpaperFilter === 'All' ? true : w.category === wallpaperFilter
    );
    return (
      <section aria-label="Wallpapers gallery" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
              Wallpapers &amp; Depth
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Curated 9:16 backdrops for iPhone 17 Pro Max, or upload your own photo.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleWallpaperUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-xs font-medium text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
            </button>
          </div>
        </div>

        {/* Category Filter */}
        <div className="inline-flex items-center p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-800/80 gap-1">
          {(['All', 'Curated', 'Minimal', 'Studio'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setWallpaperFilter(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                wallpaperFilter === cat
                  ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {config.customWallpaperDataUrl && (
          <div className="flex items-center justify-between gap-4 p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#161618]">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={config.customWallpaperDataUrl}
                alt="Custom uploaded wallpaper"
                className="w-10 h-14 rounded-md object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                  Custom Uploaded Wallpaper
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Active across lock and home screens
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateConfig((prev) => ({ ...prev, customWallpaperDataUrl: undefined }))
              }
              className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 px-3 py-1.5"
            >
              Remove
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {filtered.map((wall) => {
            const active = !config.customWallpaperDataUrl && config.wallpaperId === wall.id;
            return (
              <button
                key={wall.id}
                type="button"
                onClick={() =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    wallpaperId: wall.id,
                    customWallpaperDataUrl: undefined,
                  }))
                }
                className={`group text-left rounded-xl overflow-hidden border transition-all ${
                  active
                    ? 'border-zinc-900 dark:border-zinc-100 ring-1 ring-zinc-900 dark:ring-zinc-100'
                    : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                }`}
              >
                <div
                  className="aspect-[9/14] w-full relative overflow-hidden"
                  style={{ background: wall.gradientCss || wall.dominantHex }}
                >
                  {wall.imageUrl && (
                    <img
                      src={wall.imageUrl}
                      alt={wall.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                      style={
                        wall.cropScale ? { transform: `scale(${wall.cropScale})` } : undefined
                      }
                    />
                  )}
                  {active && (
                    <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-white text-zinc-900 flex items-center justify-center shadow">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </span>
                  )}
                </div>
                <div className="p-2.5 bg-white dark:bg-[#161618]">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {wall.name}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                    {wall.category}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Depth & Dim sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-zinc-200 dark:border-zinc-800">
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <label htmlFor="blur-slider" className="font-medium text-zinc-900 dark:text-zinc-100">
                Home Screen Blur
              </label>
              <span className="text-zinc-500 dark:text-zinc-400 tabular-nums font-mono">
                {config.wallpaperBlur}px
              </span>
            </div>
            <input
              id="blur-slider"
              type="range"
              min={0}
              max={20}
              value={config.wallpaperBlur}
              onChange={(e) =>
                onUpdateConfig((prev) => ({ ...prev, wallpaperBlur: Number(e.target.value) }))
              }
              className="w-full studio-slider bg-zinc-200 dark:bg-zinc-800"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <label htmlFor="dim-slider" className="font-medium text-zinc-900 dark:text-zinc-100">
                Dark Mode Dimming
              </label>
              <span className="text-zinc-500 dark:text-zinc-400 tabular-nums font-mono">
                {config.wallpaperDim}%
              </span>
            </div>
            <input
              id="dim-slider"
              type="range"
              min={0}
              max={60}
              value={config.wallpaperDim}
              onChange={(e) =>
                onUpdateConfig((prev) => ({ ...prev, wallpaperDim: Number(e.target.value) }))
              }
              className="w-full studio-slider bg-zinc-200 dark:bg-zinc-800"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-1">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Perspective Parallax
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Subtle wallpaper depth shift as you hover over the preview.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={config.parallaxEnabled}
            onClick={() =>
              onUpdateConfig((prev) => ({ ...prev, parallaxEnabled: !prev.parallaxEnabled }))
            }
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              config.parallaxEnabled
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                : 'bg-white dark:bg-[#161618] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800'
            }`}
          >
            {config.parallaxEnabled ? 'Enabled' : 'Off'}
          </button>
        </div>
      </section>
    );
  }

  if (activeTab === 'layout') {
    const moveApp = (index: number, delta: number) => {
      onUpdateConfig((prev) => ({
        ...prev,
        homeOrder: reorderList(prev.homeOrder, index, index + delta),
      }));
    };
    const swapToDock = (homeIndex: number) => {
      const dockIndex = homeIndex % config.dockOrder.length;
      onUpdateConfig((prev) => {
        const result = swapHomeAndDockApp(prev.homeOrder, prev.dockOrder, homeIndex, dockIndex);
        return { ...prev, ...result };
      });
    };

    return (
      <section aria-label="Home screen layout" className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
            Home Screen Layout
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Apply a layout structure and reorder apps between the main grid and dock.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {LAYOUT_PRESETS.map((preset) => {
            const active = config.layoutPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onUpdateConfig((prev) => applyLayoutPreset(prev, preset.id))}
                className={`text-left p-4 rounded-xl border transition-colors ${
                  active
                    ? 'border-zinc-900 dark:border-zinc-100 bg-white dark:bg-[#1a1a1e]'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] hover:border-zinc-400 dark:hover:border-zinc-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {preset.name}
                  </h2>
                  {active && <Check className="w-4 h-4 text-zinc-900 dark:text-zinc-100" />}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-snug">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-6 py-4 border-y border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            role="switch"
            aria-checked={config.showDock}
            onClick={() => onUpdateConfig((prev) => ({ ...prev, showDock: !prev.showDock }))}
            className="flex items-center gap-2.5 text-xs font-medium text-zinc-800 dark:text-zinc-200"
          >
            <span
              className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                config.showDock ? 'bg-zinc-900 dark:bg-zinc-100 justify-end' : 'bg-zinc-300 dark:bg-zinc-700 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white dark:bg-zinc-900 shadow-sm" />
            </span>
            <span>Show Dock</span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={config.showSearchPill}
            onClick={() =>
              onUpdateConfig((prev) => ({ ...prev, showSearchPill: !prev.showSearchPill }))
            }
            className="flex items-center gap-2.5 text-xs font-medium text-zinc-800 dark:text-zinc-200"
          >
            <span
              className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                config.showSearchPill
                  ? 'bg-zinc-900 dark:bg-zinc-100 justify-end'
                  : 'bg-zinc-300 dark:bg-zinc-700 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white dark:bg-zinc-900 shadow-sm" />
            </span>
            <span>Spotlight Search Button</span>
          </button>
        </div>

        {/* Reorderable Home App Grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Page 1 App Order
            </h3>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              {config.homeOrder.length} apps
            </span>
          </div>
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
            {config.homeOrder.map((appId, idx) => {
              const app = getAppById(appId);
              if (!app) return null;
              return (
                <li key={appId} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 text-xs font-mono text-zinc-400 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                      {app.label}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-500 hidden sm:inline">
                      {app.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveApp(idx, -1)}
                      aria-label={`Move ${app.label} up`}
                      className="w-8 h-8 rounded-md text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 disabled:opacity-30 flex items-center justify-center"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === config.homeOrder.length - 1}
                      onClick={() => moveApp(idx, 1)}
                      aria-label={`Move ${app.label} down`}
                      className="w-8 h-8 rounded-md text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 disabled:opacity-30 flex items-center justify-center"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => swapToDock(idx)}
                      aria-label={`Swap ${app.label} with dock`}
                      title="Swap with Dock"
                      className="inline-flex items-center gap-1 px-2.5 h-8 rounded-md text-xs text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
                    >
                      <ArrowLeftRight className="w-3 h-3" />
                      <span className="hidden sm:inline">Dock</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    );
  }

  // Saved setups tab
  return (
    <section aria-label="Saved setups" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
            Saved Setups
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Store your custom layouts locally and restore or install them anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDefault}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Default</span>
        </button>
      </div>

      {/* Save Current Setup form */}
      <form
        onSubmit={handleSaveSubmit}
        className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] space-y-3"
      >
        <label
          htmlFor="save-setup-input"
          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          Save current configuration as a personal setup
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="save-setup-input"
            type="text"
            maxLength={48}
            value={saveName}
            onChange={(e) => {
              setSaveName(e.target.value);
              if (saveError) setSaveError('');
            }}
            placeholder="e.g. Evening Titanium"
            className="flex-1 px-3.5 py-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Save Setup</span>
          </button>
        </div>
        {saveError && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400">
            {saveError}
          </p>
        )}
      </form>

      {/* Saved List or Empty State */}
      {savedSetups.length === 0 ? (
        <div className="py-12 px-6 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            No saved setups yet
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
            Give your current customization a name above, or download a profile to log it here automatically.
          </p>
          <button
            type="button"
            onClick={onOpenInstall}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install Current Theme</span>
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {savedSetups.map((setup) => {
            const wall = WALLPAPERS.find((w) => w.id === setup.config.wallpaperId);
            const dateText = new Date(setup.updatedAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            });
            return (
              <li
                key={setup.id}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-10 h-14 rounded-lg overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-700"
                    style={{ background: wall?.gradientCss || wall?.dominantHex || '#18181b' }}
                  >
                    {(setup.config.customWallpaperDataUrl || wall?.imageUrl) && (
                      <img
                        src={setup.config.customWallpaperDataUrl || wall?.imageUrl}
                        alt={setup.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {setup.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                      {setup.config.appearance === 'dark' ? 'Dark' : 'Light'} ·{' '}
                      {setup.config.iconPack.replace('-', ' ')} ·{' '}
                      {setup.isInstalled ? `Installed ${dateText}` : `Saved ${dateText}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadSetup(setup)}
                    className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161618] text-xs font-medium text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSetup(setup.id)}
                    aria-label={`Delete setup '${setup.name}'`}
                    className="w-8 h-8 rounded-lg text-zinc-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
