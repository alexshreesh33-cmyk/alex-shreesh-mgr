import {
  APP_CATALOG,
  DEFAULT_CONFIG,
  LAYOUT_PRESETS,
  THEME_PRESETS,
  WALLPAPERS,
} from '../data/catalog';
import type {
  AppIconItem,
  LayoutPresetId,
  SavedSetup,
  ThemeConfig,
  WallpaperItem,
} from '../types/theme';

export const STORAGE_ACTIVE_CONFIG_KEY = 'atelier17_active_config_v1';
export const STORAGE_SAVED_SETUPS_KEY = 'atelier17_saved_setups_v1';
export const STORAGE_STUDIO_DARK_KEY = 'atelier17_studio_dark_v1';

/** Escape special characters for safe Apple plist XML embedding. */
export function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Deterministic lightweight UUID-like identifier for config payloads. */
export function deterministicUuid(seed: string): string {
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = (n: number, len: number) =>
    ((n >>> 0).toString(16).toUpperCase() + '00000000').slice(0, len);
  const a = part(h1, 8);
  const b = part(h2, 4);
  const c = '4' + part(h1 ^ h2, 3);
  const d = '8' + part(h2 ^ (h1 >>> 3), 3);
  const e = part(h1 + h2, 8) + part(h1 * 31, 4);
  return `${a}-${b}-${c}-${d}-${e}`;
}

/** Return the active wallpaper object with fallback to first wallpaper. */
export function resolveWallpaper(wallpaperId: string): WallpaperItem {
  return WALLPAPERS.find((w) => w.id === wallpaperId) ?? WALLPAPERS[0];
}

/** Look up app metadata by ID. */
export function getAppById(id: string): AppIconItem | undefined {
  return APP_CATALOG.find((app) => app.id === id);
}

/** Reorder an array by swapping element at fromIndex with toIndex cleanly. */
export function reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return [...list];
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

/** Swap an app between the home grid and the dock. */
export function swapHomeAndDockApp(
  homeOrder: string[],
  dockOrder: string[],
  homeIndex: number,
  dockIndex: number
): { homeOrder: string[]; dockOrder: string[] } {
  if (
    homeIndex < 0 ||
    homeIndex >= homeOrder.length ||
    dockIndex < 0 ||
    dockIndex >= dockOrder.length
  ) {
    return { homeOrder: [...homeOrder], dockOrder: [...dockOrder] };
  }
  const nextHome = [...homeOrder];
  const nextDock = [...dockOrder];
  const temp = nextHome[homeIndex];
  nextHome[homeIndex] = nextDock[dockIndex];
  nextDock[dockIndex] = temp;
  return { homeOrder: nextHome, dockOrder: nextDock };
}

/** Apply a layout preset cleanly without losing user color/wallpaper choices. */
export function applyLayoutPreset(
  current: ThemeConfig,
  presetId: LayoutPresetId
): ThemeConfig {
  const preset = LAYOUT_PRESETS.find((p) => p.id === presetId);
  if (!preset) return current;

  const updatedWidgets = current.widgets.map((w, idx) => ({
    ...w,
    enabled: idx < preset.maxWidgets,
    size: presetId === 'widget-showcase' && (w.id === 'weather' || w.id === 'calendar' || w.id === 'music')
      ? ('medium' as const)
      : presetId === 'minimal-row'
        ? ('small' as const)
        : w.size,
  }));

  return {
    ...current,
    layoutPreset: preset.id,
    showSearchPill: preset.showSearchPill,
    showDock: preset.showDock,
    iconSize: preset.iconSize,
    widgets: updatedWidgets,
  };
}

/** Return readable foreground ink (#111214 or #FFFFFF) for any hex background. */
export function computeContrastText(hex: string): string {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return lum > 0.45 ? '#111214' : '#FFFFFF';
}

/** Sanitize and validate any imported or persisted theme config object. */
export function sanitizeThemeConfig(raw: unknown): ThemeConfig {
  if (!raw || typeof raw !== 'object') {
    return cloneConfig(DEFAULT_CONFIG);
  }
  const obj = raw as Partial<ThemeConfig>;
  const validAppIds = new Set(APP_CATALOG.map((a) => a.id));
  const cleanAppArray = (arr: unknown, fallback: string[]) => {
    if (!Array.isArray(arr)) return [...fallback];
    const filtered = arr.filter((x): x is string => typeof x === 'string' && validAppIds.has(x));
    return filtered.length > 0 ? filtered : [...fallback];
  };

  const validWallpaper = WALLPAPERS.some((w) => w.id === obj.wallpaperId)
    ? (obj.wallpaperId as string)
    : DEFAULT_CONFIG.wallpaperId;

  const validWidgets =
    Array.isArray(obj.widgets) && obj.widgets.length > 0
      ? DEFAULT_CONFIG.widgets.map((def) => {
          const match = obj.widgets?.find((w) => w && w.id === def.id);
          return match
            ? {
                id: def.id,
                enabled: Boolean(match.enabled),
                size: match.size === 'medium' ? ('medium' as const) : ('small' as const),
                variant: match.variant === 'alt' ? ('alt' as const) : ('primary' as const),
              }
            : { ...def };
        })
      : DEFAULT_CONFIG.widgets.map((w) => ({ ...w }));

  const validHex =
    typeof obj.iconTintHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(obj.iconTintHex)
      ? obj.iconTintHex
      : DEFAULT_CONFIG.iconTintHex;

  return {
    themeId: typeof obj.themeId === 'string' ? obj.themeId : DEFAULT_CONFIG.themeId,
    customName:
      typeof obj.customName === 'string' && obj.customName.trim().length > 0
        ? obj.customName.trim().slice(0, 48)
        : DEFAULT_CONFIG.customName,
    appearance: obj.appearance === 'light' || obj.appearance === 'dark' ? obj.appearance : DEFAULT_CONFIG.appearance,
    titaniumFinish:
      obj.titaniumFinish === 'desert' ||
      obj.titaniumFinish === 'natural' ||
      obj.titaniumFinish === 'black' ||
      obj.titaniumFinish === 'white'
        ? obj.titaniumFinish
        : DEFAULT_CONFIG.titaniumFinish,
    wallpaperId: validWallpaper,
    customWallpaperDataUrl:
      typeof obj.customWallpaperDataUrl === 'string' &&
      obj.customWallpaperDataUrl.startsWith('data:image/')
        ? obj.customWallpaperDataUrl
        : undefined,
    wallpaperBlur:
      typeof obj.wallpaperBlur === 'number'
        ? Math.max(0, Math.min(20, Math.round(obj.wallpaperBlur)))
        : DEFAULT_CONFIG.wallpaperBlur,
    wallpaperDim:
      typeof obj.wallpaperDim === 'number'
        ? Math.max(0, Math.min(60, Math.round(obj.wallpaperDim)))
        : DEFAULT_CONFIG.wallpaperDim,
    parallaxEnabled:
      typeof obj.parallaxEnabled === 'boolean' ? obj.parallaxEnabled : DEFAULT_CONFIG.parallaxEnabled,
    iconPack:
      obj.iconPack === 'liquid-glass' ||
      obj.iconPack === 'tinted-minimal' ||
      obj.iconPack === 'editorial-line' ||
      obj.iconPack === 'filled-matte' ||
      obj.iconPack === 'brushed-titanium' ||
      obj.iconPack === 'duotone-soft'
        ? obj.iconPack
        : DEFAULT_CONFIG.iconPack,
    iconShape:
      obj.iconShape === 'classic' || obj.iconShape === 'squircle' || obj.iconShape === 'rounded'
        ? obj.iconShape
        : DEFAULT_CONFIG.iconShape,
    iconSize: obj.iconSize === 'standard' || obj.iconSize === 'large' ? obj.iconSize : DEFAULT_CONFIG.iconSize,
    iconTintHex: validHex,
    useCustomTint: typeof obj.useCustomTint === 'boolean' ? obj.useCustomTint : DEFAULT_CONFIG.useCustomTint,
    showBadges: typeof obj.showBadges === 'boolean' ? obj.showBadges : DEFAULT_CONFIG.showBadges,
    widgetStyle:
      obj.widgetStyle === 'frosted' || obj.widgetStyle === 'matte' || obj.widgetStyle === 'outline'
        ? obj.widgetStyle
        : DEFAULT_CONFIG.widgetStyle,
    widgets: validWidgets,
    clockFontStyle:
      obj.clockFontStyle === 'modern' ||
      obj.clockFontStyle === 'serif' ||
      obj.clockFontStyle === 'mono' ||
      obj.clockFontStyle === 'bold'
        ? obj.clockFontStyle
        : DEFAULT_CONFIG.clockFontStyle,
    layoutPreset:
      obj.layoutPreset === 'balanced' ||
      obj.layoutPreset === 'widget-showcase' ||
      obj.layoutPreset === 'minimal-row' ||
      obj.layoutPreset === 'dock-focus'
        ? obj.layoutPreset
        : DEFAULT_CONFIG.layoutPreset,
    homeOrder: cleanAppArray(obj.homeOrder, DEFAULT_CONFIG.homeOrder),
    page2Order: cleanAppArray(obj.page2Order, DEFAULT_CONFIG.page2Order),
    dockOrder: cleanAppArray(obj.dockOrder, DEFAULT_CONFIG.dockOrder).slice(0, 4),
    showDock: typeof obj.showDock === 'boolean' ? obj.showDock : DEFAULT_CONFIG.showDock,
    showSearchPill:
      typeof obj.showSearchPill === 'boolean' ? obj.showSearchPill : DEFAULT_CONFIG.showSearchPill,
  };
}

/** Deep-clone a ThemeConfig so edits never mutate presets. */
export function cloneConfig(config: ThemeConfig): ThemeConfig {
  return {
    ...config,
    widgets: config.widgets.map((w) => ({ ...w })),
    homeOrder: [...config.homeOrder],
    page2Order: [...config.page2Order],
    dockOrder: [...config.dockOrder],
  };
}

/** Encode a compact ThemeConfig into a shareable URL hash string. */
export function encodeShareHash(config: ThemeConfig): string {
  const compact = { ...config, customWallpaperDataUrl: undefined };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Decode a shareable URL hash string back into a sanitized ThemeConfig. */
export function decodeShareHash(hashValue: string): ThemeConfig | null {
  try {
    const cleaned = hashValue.replace(/^#?theme=/, '').trim();
    if (!cleaned) return null;
    const base64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '==='.slice((base64.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return sanitizeThemeConfig(JSON.parse(json));
  } catch {
    return null;
  }
}

/**
 * Generate a real Apple iOS Configuration Profile (.mobileconfig) plist XML
 * containing com.apple.webClip.managed payloads for the selected apps.
 */
export function generateMobileConfigXml(config: ThemeConfig): string {
  const preset = THEME_PRESETS.find((p) => p.id === config.themeId);
  const profileName = config.customName || preset?.name || 'Atelier 17 Theme';
  const slug = profileName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'theme';
  const rootUuid = deterministicUuid(`root-${slug}-${config.iconPack}-${config.appearance}`);

  const appIds = Array.from(new Set([...config.dockOrder, ...config.homeOrder]));
  const payloads = appIds
    .map((id) => getAppById(id))
    .filter((app): app is AppIconItem => Boolean(app))
    .map((app) => {
      const payloadUuid = deterministicUuid(`clip-${slug}-${app.id}-${config.iconPack}`);
      const label = escapeXml(app.label);
      const url = escapeXml(app.urlScheme);
      const bundle = escapeXml(app.bundleId);
      return `    <dict>
      <key>FullScreen</key>
      <true/>
      <key>IsRemovable</key>
      <true/>
      <key>Label</key>
      <string>${label}</string>
      <key>PayloadDescription</key>
      <string>${escapeXml(profileName)} themed shortcut for ${label}</string>
      <key>PayloadDisplayName</key>
      <string>${label} (${escapeXml(config.iconPack)})</string>
      <key>PayloadIdentifier</key>
      <string>com.atelier17.theme.${slug}.${escapeXml(app.id)}</string>
      <key>PayloadType</key>
      <string>com.apple.webClip.managed</string>
      <key>PayloadUUID</key>
      <string>${payloadUuid}</string>
      <key>PayloadVersion</key>
      <integer>1</integer>
      <key>Precomposed</key>
      <true/>
      <key>TargetApplicationBundleIdentifier</key>
      <string>${bundle}</string>
      <key>URL</key>
      <string>${url}</string>
    </dict>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
${payloads}
  </array>
  <key>PayloadDescription</key>
  <string>Atelier 17 custom iPhone 17 Pro Max theme profile (${escapeXml(config.appearance)} mode, ${escapeXml(config.iconPack)} icons).</string>
  <key>PayloadDisplayName</key>
  <string>${escapeXml(profileName)} — iPhone 17 Pro Max</string>
  <key>PayloadIdentifier</key>
  <string>com.atelier17.theme.${slug}</string>
  <key>PayloadOrganization</key>
  <string>Atelier 17</string>
  <key>PayloadRemovalDisallowed</key>
  <false/>
  <key>PayloadType</key>
  <string>Configuration</string>
  <key>PayloadUUID</key>
  <string>${rootUuid}</string>
  <key>PayloadVersion</key>
  <integer>1</integer>
</dict>
</plist>`;
}

/** Return the visible home app count based on the active layout preset. */
export function getVisibleHomeApps(config: ThemeConfig): AppIconItem[] {
  const preset = LAYOUT_PRESETS.find((p) => p.id === config.layoutPreset);
  const limit = preset ? preset.maxHomeIcons : 8;
  return config.homeOrder
    .slice(0, limit)
    .map((id) => getAppById(id))
    .filter((a): a is AppIconItem => Boolean(a));
}

/** Safe localStorage helpers for persistence across sessions. */
export function loadActiveConfig(): ThemeConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_ACTIVE_CONFIG_KEY);
    if (!raw) return cloneConfig(DEFAULT_CONFIG);
    return sanitizeThemeConfig(JSON.parse(raw));
  } catch {
    return cloneConfig(DEFAULT_CONFIG);
  }
}

export function saveActiveConfig(config: ThemeConfig): void {
  try {
    window.localStorage.setItem(STORAGE_ACTIVE_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Quota exceeded (e.g., huge custom uploaded wallpaper); skip silently
  }
}

export function loadSavedSetups(): SavedSetup[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_SAVED_SETUPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string')
      .map((item) => ({
        id: item.id,
        name: item.name,
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
        updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
        isInstalled: Boolean(item.isInstalled),
        config: sanitizeThemeConfig(item.config),
      }));
  } catch {
    return [];
  }
}

export function persistSavedSetups(setups: SavedSetup[]): void {
  try {
    window.localStorage.setItem(STORAGE_SAVED_SETUPS_KEY, JSON.stringify(setups));
  } catch {
    // Skip silently if storage quota is full
  }
}

export function getShapeRadiusClass(shape: ThemeConfig['iconShape'], large?: boolean): string {
  if (shape === 'classic') return large ? 'rounded-[15px]' : 'rounded-[13px]';
  if (shape === 'rounded') return large ? 'rounded-[22px]' : 'rounded-[20px]';
  return large ? 'rounded-[18px]' : 'rounded-[16px]';
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
