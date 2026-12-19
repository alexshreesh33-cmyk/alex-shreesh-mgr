import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileJson,
  Image as ImageIcon,
  Smartphone,
  X,
} from 'lucide-react';
import { ICON_PACKS, TITANIUM_FINISHES } from '../data/catalog';
import type { ThemeConfig } from '../types/theme';
import {
  encodeShareHash,
  generateMobileConfigXml,
  resolveWallpaper,
  triggerFileDownload,
} from '../utils/themeEngine';

interface InstallModalProps {
  open: boolean;
  config: ThemeConfig;
  onClose: () => void;
  onMarkInstalled: (setupName: string) => void;
  onNotify: (msg: string) => void;
}

export function InstallModal({
  open,
  config,
  onClose,
  onMarkInstalled,
  onNotify,
}: InstallModalProps) {
  const [setupName, setSetupName] = useState(config.customName);
  const [installPhase, setInstallPhase] = useState<'idle' | 'applying' | 'done'>('idle');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (open) {
      setSetupName(config.customName);
      setInstallPhase('idle');
      setCopiedLink(false);
    }
  }, [open, config.customName]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const wallpaper = resolveWallpaper(config.wallpaperId);
  const pack = ICON_PACKS.find((p) => p.id === config.iconPack);
  const finish = TITANIUM_FINISHES.find((f) => f.id === config.titaniumFinish);
  const activeWidgetsCount = config.widgets.filter((w) => w.enabled).length;
  const totalIcons = config.homeOrder.length + config.dockOrder.length;

  const safeSlug =
    setupName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'atelier17-theme';

  const handleOneTapApply = () => {
    setInstallPhase('applying');
    const finalName = setupName.trim() || config.customName;
    const profileXml = generateMobileConfigXml({ ...config, customName: finalName });
    window.setTimeout(() => {
      triggerFileDownload(
        profileXml,
        `${safeSlug}.mobileconfig`,
        'application/x-apple-aspen-config'
      );
      onMarkInstalled(finalName);
      setInstallPhase('done');
    }, 650);
  };

  const handleDownloadJson = () => {
    const finalName = setupName.trim() || config.customName;
    const payload = JSON.stringify({ ...config, customName: finalName }, null, 2);
    triggerFileDownload(payload, `${safeSlug}.json`, 'application/json');
    onNotify('Setup JSON exported');
  };

  const handleDownloadWallpaper = () => {
    const src = config.customWallpaperDataUrl || wallpaper.imageUrl;
    if (!src) {
      onNotify('Gradient wallpapers render directly inside the profile');
      return;
    }
    const a = document.createElement('a');
    a.href = src;
    a.download = `${wallpaper.id}-iphone17promax.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onNotify('Wallpaper download started');
  };

  const handleCopyShareLink = async () => {
    const encoded = encodeShareHash({ ...config, customName: setupName.trim() || config.customName });
    const shareUrl = `${window.location.origin}${window.location.pathname}#theme=${encoded}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      onNotify('Shareable theme link copied');
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      onNotify('Unable to copy link in this browser context');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Install iPhone 17 Pro Max theme"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#161618] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h2 className="text-lg font-display font-semibold text-zinc-900 dark:text-zinc-100">
              Install Theme Profile
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              iPhone 17 Pro Max · Generates an iOS configuration profile with custom web clips.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install dialog"
            className="w-8 h-8 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Setup Name */}
          <div>
            <label
              htmlFor="install-profile-name"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
            >
              Profile Name
            </label>
            <input
              id="install-profile-name"
              type="text"
              maxLength={48}
              value={setupName}
              onChange={(e) => setSetupName(e.target.value)}
              placeholder="e.g. Weekend Titanium"
              className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            />
          </div>

          {/* Clean unboxed manifest summary */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 py-4 border-y border-zinc-200 dark:border-zinc-800 text-xs">
            <div>
              <dt className="text-zinc-500 dark:text-zinc-400">Icon Pack</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                {pack?.name} · {totalIcons} apps
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500 dark:text-zinc-400">Appearance</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                {config.appearance === 'dark' ? 'Dark Mode' : 'Light Mode'} · {finish?.name}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500 dark:text-zinc-400">Wallpaper</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                {config.customWallpaperDataUrl ? 'Custom Upload' : wallpaper.name}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500 dark:text-zinc-400">Widgets Active</dt>
              <dd className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5 tabular-nums">
                {activeWidgetsCount} module{activeWidgetsCount === 1 ? '' : 's'} · {config.widgetStyle}
              </dd>
            </div>
          </dl>

          {/* Primary One-Tap Install button */}
          <button
            type="button"
            disabled={installPhase === 'applying'}
            onClick={handleOneTapApply}
            className="w-full h-11 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-sm font-medium flex items-center justify-center gap-2 hover:bg-zinc-800 dark:hover:bg-white transition-colors disabled:opacity-70"
          >
            {installPhase === 'applying' ? (
              <>
                <Smartphone className="w-4 h-4 animate-pulse" />
                <span>Preparing .mobileconfig profile…</span>
              </>
            ) : installPhase === 'done' ? (
              <>
                <Check className="w-4 h-4" />
                <span>Profile Downloaded &amp; Saved</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>One-Tap Install Profile (.mobileconfig)</span>
              </>
            )}
          </button>

          {/* Secondary export actions */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleDownloadWallpaper}
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
            >
              <ImageIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Wallpaper</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
            >
              <FileJson className="w-3.5 h-3.5 shrink-0" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
            >
              {copiedLink ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{copiedLink ? 'Copied' : 'Share Link'}</span>
            </button>
          </div>

          {/* 3-step honest iOS guide */}
          <div className="pt-2 space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <p className="font-medium text-zinc-700 dark:text-zinc-300">
              How to finish on your iPhone 17 Pro Max
            </p>
            <ol className="list-decimal list-inside space-y-1 leading-relaxed">
              <li>Open the downloaded profile in Safari and tap Allow.</li>
              <li>Go to Settings → General → VPN &amp; Device Management and tap Install.</li>
              <li>Set the saved wallpaper inside Photos → Use as Wallpaper.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
