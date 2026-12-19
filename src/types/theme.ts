export type StudioTab = 'themes' | 'icons' | 'widgets' | 'wallpapers' | 'layout' | 'saved';

export type AppearanceMode = 'light' | 'dark';

export type IconPackId =
  | 'liquid-glass'
  | 'tinted-minimal'
  | 'editorial-line'
  | 'filled-matte'
  | 'brushed-titanium'
  | 'duotone-soft';

export type IconShape = 'classic' | 'squircle' | 'rounded';

export type IconSize = 'standard' | 'large';

export type WidgetStyle = 'frosted' | 'matte' | 'outline';

export type WidgetId = 'weather' | 'clock' | 'battery' | 'calendar' | 'music';

export type WidgetSize = 'small' | 'medium';

export type ClockFontStyle = 'modern' | 'serif' | 'mono' | 'bold';

export type LayoutPresetId = 'balanced' | 'widget-showcase' | 'minimal-row' | 'dock-focus';

export type TitaniumFinishId = 'desert' | 'natural' | 'black' | 'white';

export type PhoneScreenView = 'lock' | 'home1' | 'home2' | 'control';

export interface WallpaperItem {
  id: string;
  name: string;
  subtitle: string;
  category: 'Curated' | 'Minimal' | 'Studio';
  imageUrl?: string;
  gradientCss?: string;
  defaultDarkText: boolean;
  cropScale?: number;
  dominantHex: string;
}

export interface IconPackDefinition {
  id: IconPackId;
  name: string;
  description: string;
  previewTint: string;
}

export interface AppIconItem {
  id: string;
  label: string;
  category: 'Core' | 'Media' | 'Work' | 'Utility';
  glyphKey: string;
  brandColor: string;
  darkBg: string;
  lightBg: string;
  urlScheme: string;
  bundleId: string;
  notificationCount?: number;
}

export interface WidgetInstance {
  id: WidgetId;
  enabled: boolean;
  size: WidgetSize;
  variant: 'primary' | 'alt';
}

export interface ThemeConfig {
  themeId: string;
  customName: string;
  appearance: AppearanceMode;
  titaniumFinish: TitaniumFinishId;
  wallpaperId: string;
  customWallpaperDataUrl?: string;
  wallpaperBlur: number; // 0 to 20 px on home screen
  wallpaperDim: number; // 0 to 60 %
  parallaxEnabled: boolean;
  iconPack: IconPackId;
  iconShape: IconShape;
  iconSize: IconSize;
  iconTintHex: string;
  useCustomTint: boolean;
  showBadges: boolean;
  widgetStyle: WidgetStyle;
  widgets: WidgetInstance[];
  clockFontStyle: ClockFontStyle;
  layoutPreset: LayoutPresetId;
  homeOrder: string[]; // App IDs on Home Page 1
  page2Order: string[]; // App IDs on Home Page 2
  dockOrder: string[]; // 4 App IDs in Dock
  showDock: boolean;
  showSearchPill: boolean;
}

export interface ThemePreset {
  id: string;
  name: string;
  tagline: string;
  designer: string;
  edition: string;
  accentHex: string;
  recommendedFinish: TitaniumFinishId;
  config: Omit<ThemeConfig, 'customWallpaperDataUrl'>;
}

export interface SavedSetup {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  isInstalled?: boolean;
  config: ThemeConfig;
}

export interface TitaniumFinish {
  id: TitaniumFinishId;
  name: string;
  railGradient: string;
  innerRing: string;
  swatchHex: string;
  buttonHighlight: string;
}

export interface LayoutPresetDefinition {
  id: LayoutPresetId;
  name: string;
  description: string;
  maxHomeIcons: number;
  maxWidgets: number;
  showSearchPill: boolean;
  showDock: boolean;
  iconSize: IconSize;
}
