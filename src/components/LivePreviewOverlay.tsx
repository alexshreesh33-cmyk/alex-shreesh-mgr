import { useEffect } from 'react';
import { Download, Moon, Sun, X } from 'lucide-react';
import { TITANIUM_FINISHES } from '../data/catalog';
import type { PhoneScreenView, ThemeConfig, TitaniumFinishId } from '../types/theme';
import { IPhonePreview } from './IPhonePreview';

interface LivePreviewOverlayProps {
  open: boolean;
  config: ThemeConfig;
  screen: PhoneScreenView;
  onChangeScreen: (screen: PhoneScreenView) => void;
  onToggleAppearance: () => void;
  onChangeFinish: (finish: TitaniumFinishId) => void;
  onClose: () => void;
  onOpenInstall: () => void;
  onAppTap: (label: string) => void;
}

const SCREEN_TABS: { id: PhoneScreenView; label: string }[] = [
  { id: 'lock', label: 'Lock Screen' },
  { id: 'home1', label: 'Home 1' },
  { id: 'home2', label: 'Home 2' },
  { id: 'control', label: 'Control Center' },
];

export function LivePreviewOverlay({
  open,
  config,
  screen,
  onChangeScreen,
  onToggleAppearance,
  onChangeFinish,
  onClose,
  onOpenInstall,
  onAppTap,
}: LivePreviewOverlayProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full-screen live preview"
      className="fixed inset-0 z-50 flex flex-col bg-[#f4f4f2]/95 dark:bg-[#0c0c0e]/95 backdrop-blur-xl transition-opacity"
    >
      {/* Clean top bar */}
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="min-w-0">
          <h2 className="text-base font-display font-semibold text-zinc-900 dark:text-zinc-100 truncate">
            {config.customName}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Live Preview · iPhone 17 Pro Max · {config.appearance === 'dark' ? 'Dark' : 'Light'} Mode
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenInstall}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install Theme</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close live preview"
            className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Stage */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 overflow-auto">
        <div className="hidden sm:block">
          <IPhonePreview
            config={config}
            screen={screen}
            onChangeScreen={onChangeScreen}
            scale={1.06}
            onAppTap={onAppTap}
          />
        </div>
        <div className="block sm:hidden">
          <IPhonePreview
            config={config}
            screen={screen}
            onChangeScreen={onChangeScreen}
            scale={0.88}
            onAppTap={onAppTap}
          />
        </div>
      </div>

      {/* Bottom minimalist control dock */}
      <div className="px-4 py-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-center gap-4">
        <div className="inline-flex items-center p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-800/80 gap-1">
          {SCREEN_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeScreen(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                screen === tab.id
                  ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleAppearance}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
        >
          {config.appearance === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5" />
              <span>Dark Mode</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-2" role="group" aria-label="Titanium frame finish">
          {TITANIUM_FINISHES.map((finish) => (
            <button
              key={finish.id}
              type="button"
              onClick={() => onChangeFinish(finish.id)}
              aria-label={`Select ${finish.name}`}
              title={finish.name}
              className={`w-6 h-6 rounded-full border transition-transform ${
                config.titaniumFinish === finish.id
                  ? 'ring-2 ring-zinc-900 dark:ring-zinc-100 ring-offset-2 ring-offset-[#f4f4f2] dark:ring-offset-[#0c0c0e] scale-105'
                  : 'border-zinc-300 dark:border-zinc-700 hover:scale-105'
              }`}
              style={{ backgroundColor: finish.swatchHex }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
