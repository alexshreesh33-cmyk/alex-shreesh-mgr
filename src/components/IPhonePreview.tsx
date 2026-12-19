import { useEffect, useState } from 'react';
import {
  Bluetooth,
  Camera,
  Flashlight,
  Lock,
  Moon,
  Pause,
  Play,
  Search,
  Signal,
  Sun,
  Volume2,
  Wifi,
} from 'lucide-react';
import { TITANIUM_FINISHES } from '../data/catalog';
import type { PhoneScreenView, ThemeConfig } from '../types/theme';
import {
  getAppById,
  getVisibleHomeApps,
  resolveWallpaper,
} from '../utils/themeEngine';
import { IconGlyph } from './IconGlyph';
import { WidgetCard } from './Widgets';

interface IPhonePreviewProps {
  config: ThemeConfig;
  screen: PhoneScreenView;
  onChangeScreen: (screen: PhoneScreenView) => void;
  scale?: number;
  onAppTap?: (label: string) => void;
}

function useClockTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Use clean studio baseline 9:41 on first visual impression if desired, or live weekday/date
  const weekday = now.toLocaleDateString('en-US', { weekday: 'long' });
  const dayShort = now.toLocaleDateString('en-US', { weekday: 'short' });
  const monthShort = now.toLocaleDateString('en-US', { month: 'short' });
  const dateNum = String(now.getDate());
  return {
    hours: '9',
    minutes: '41',
    seconds: now.getSeconds(),
    weekday,
    dayShort,
    monthShort,
    dateNum,
    dateFull: `${weekday}, ${monthShort} ${dateNum}`,
  };
}

export function IPhonePreview({
  config,
  screen,
  onChangeScreen,
  scale = 1,
  onAppTap,
}: IPhonePreviewProps) {
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [brightness, setBrightness] = useState(76);
  const [volume, setVolume] = useState(58);
  const clockTime = useClockTime();

  const wallpaper = resolveWallpaper(config.wallpaperId);
  const finish =
    TITANIUM_FINISHES.find((f) => f.id === config.titaniumFinish) ?? TITANIUM_FINISHES[0];

  useEffect(() => {
    setImgFailed(false);
  }, [config.wallpaperId, config.customWallpaperDataUrl]);

  const activeWallpaperSrc = config.customWallpaperDataUrl || wallpaper.imageUrl;
  const isLightWallpaper =
    !config.customWallpaperDataUrl &&
    wallpaper.defaultDarkText &&
    config.wallpaperDim < 28 &&
    config.appearance === 'light';

  const statusInkClass =
    screen === 'home1' || screen === 'home2'
      ? isLightWallpaper
        ? 'text-zinc-900'
        : 'text-white'
      : isLightWallpaper && screen === 'lock'
        ? 'text-zinc-900'
        : 'text-white';

  const labelColorClass = isLightWallpaper ? 'text-zinc-900 drop-shadow-none' : 'text-white';

  const lockClockFontClass =
    config.clockFontStyle === 'serif'
      ? 'font-serif font-medium tracking-tight'
      : config.clockFontStyle === 'mono'
        ? 'font-mono font-medium tracking-tighter'
        : config.clockFontStyle === 'bold'
          ? 'font-display font-bold tracking-tight'
          : 'font-display font-semibold tracking-tight';

  const enabledWidgets = config.widgets.filter((w) => w.enabled);
  const homeApps = getVisibleHomeApps(config);
  const page2Apps = config.page2Order
    .map((id) => getAppById(id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  const dockApps = config.dockOrder
    .map((id) => getAppById(id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const effectiveBlur = screen === 'control' ? 14 : screen === 'lock' ? 0 : config.wallpaperBlur;
  const effectiveDim =
    screen === 'control'
      ? Math.max(48, config.wallpaperDim)
      : config.appearance === 'dark'
        ? Math.max(10, config.wallpaperDim)
        : config.wallpaperDim;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!config.parallaxEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx, y: ny });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const cropScale = config.customWallpaperDataUrl ? 1 : wallpaper.cropScale ?? 1;
  const parallaxX = config.parallaxEnabled ? tilt.x * -10 : 0;
  const parallaxY = config.parallaxEnabled ? tilt.y * -10 : 0;

  return (
    <div
      className="relative select-none mx-auto"
      style={{
        width: `${Math.round(316 * scale)}px`,
        height: `${Math.round(656 * scale)}px`,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      <div
        className="origin-top-left"
        style={{
          width: '316px',
          height: '656px',
          transform: `scale(${scale})`,
        }}
      >
        {/* Side hardware buttons: Action Button & Volume */}
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[118px] w-[3px] h-[22px] rounded-l-sm"
          style={{ background: finish.buttonHighlight }}
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[158px] w-[3px] h-[44px] rounded-l-sm"
          style={{ background: finish.buttonHighlight }}
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[214px] w-[3px] h-[44px] rounded-l-sm"
          style={{ background: finish.buttonHighlight }}
        />
        {/* Side Power + Camera Control */}
        <span
          aria-hidden="true"
          className="absolute -right-[3px] top-[172px] w-[3px] h-[64px] rounded-r-sm"
          style={{ background: finish.buttonHighlight }}
        />
        <span
          aria-hidden="true"
          className="absolute -right-[2px] top-[406px] w-[2px] h-[48px] rounded-r-sm opacity-75"
          style={{ background: finish.buttonHighlight }}
        />

        {/* Titanium outer rail */}
        <div
          className="w-full h-full rounded-[54px] p-[4px] iphone-chassis-shadow transition-all duration-200"
          style={{ background: finish.railGradient }}
        >
          {/* Ultra-slim iPhone 17 Pro Max bezel */}
          <div
            className="w-full h-full rounded-[50px] p-[6px] relative overflow-hidden"
            style={{ backgroundColor: finish.innerRing }}
          >
            {/* Actual OLED display viewport */}
            <div
              data-testid="iphone-screen"
              data-appearance={config.appearance}
              data-screen={screen}
              className="w-full h-full rounded-[44px] relative overflow-hidden flex flex-col"
              style={{
                background: wallpaper.gradientCss || wallpaper.dominantHex,
              }}
            >
              {/* Wallpaper media layer with cropScale, blur, and parallax */}
              {activeWallpaperSrc && !imgFailed ? (
                <img
                  src={activeWallpaperSrc}
                  alt={`${wallpaper.name} wallpaper`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none transition-[filter,transform] duration-200"
                  style={{
                    transform: `translate(${parallaxX}px, ${parallaxY}px) scale(${
                      cropScale + (effectiveBlur > 0 ? 0.06 : 0) + (config.parallaxEnabled ? 0.03 : 0)
                    })`,
                    filter: effectiveBlur > 0 ? `blur(${effectiveBlur}px)` : undefined,
                  }}
                />
              ) : (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      wallpaper.gradientCss ||
                      `linear-gradient(165deg, ${wallpaper.dominantHex} 0%, #101114 100%)`,
                  }}
                />
              )}

              {/* Wallpaper Dim Scrim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                style={{
                  backgroundColor: '#000000',
                  opacity: effectiveDim / 100,
                }}
              />

              {/* Subtle top legibility scrim for light-on-light safety */}
              {!isLightWallpaper && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/30 to-transparent pointer-events-none"
                />
              )}

              {/* Status Bar + Interactive Dynamic Island */}
              <div
                className={`relative z-30 flex items-center justify-between ${
                  islandExpanded ? 'px-5' : 'px-6'
                } pt-[12px] pb-1 shrink-0 ${statusInkClass}`}
              >
                <span className="text-[12px] font-semibold tracking-tight tabular-nums w-10">
                  {clockTime.hours}:{clockTime.minutes}
                </span>

                <button
                  type="button"
                  onClick={() => setIslandExpanded((v) => !v)}
                  aria-label="Toggle Dynamic Island"
                  aria-expanded={islandExpanded}
                  className={`relative bg-black text-white flex items-center justify-between transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                    islandExpanded
                      ? 'w-[162px] h-[34px] rounded-[20px] px-2.5'
                      : 'w-[86px] h-[25px] rounded-full px-2.5'
                  }`}
                >
                  {islandExpanded ? (
                    <>
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-4 h-4 rounded-full shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${config.iconTintHex} 0%, #27272a 100%)`,
                          }}
                        />
                        <span className="text-[10px] font-medium truncate">
                          {isPlaying ? 'Northern Drift' : 'Paused'}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 shrink-0">
                        <span className="w-[2px] h-2 bg-white/80 rounded-full" />
                        <span className="w-[2px] h-3.5 bg-white rounded-full" />
                        <span className="w-[2px] h-2.5 bg-white/80 rounded-full" />
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="w-2.5 h-2.5 rounded-full bg-zinc-900 border border-white/10" />
                      <span className="w-2 h-2 rounded-full bg-[#1a2234]" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-end gap-1 w-10">
                  <Signal className="w-3 h-3" strokeWidth={2.2} />
                  <Wifi className="w-3 h-3" strokeWidth={2.2} />
                  <span className="inline-flex items-center">
                    <span className="w-[17px] h-[9px] rounded-[2.5px] border border-current p-[1px] flex items-center">
                      <span className="w-[82%] h-full bg-current rounded-[1px]" />
                    </span>
                  </span>
                </div>
              </div>

              {/* Screen Body */}
              {screen === 'lock' && (
                <div className="relative z-20 flex-1 flex flex-col items-center justify-between px-6 pt-9 pb-7">
                  <div className="text-center w-full">
                    <div
                      className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                        isLightWallpaper ? 'text-zinc-900/75' : 'text-white/85'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      <span>{clockTime.dateFull}</span>
                    </div>
                    <p
                      className={`text-[76px] leading-[0.94] mt-1.5 tabular-nums ${lockClockFontClass} ${
                        isLightWallpaper ? 'text-zinc-900/92' : 'text-white'
                      }`}
                    >
                      {clockTime.hours}:{clockTime.minutes}
                    </p>

                    {/* Compact Lock Screen widgets row */}
                    <div className="mt-4 flex items-center justify-center gap-5">
                      <div
                        className={`text-[11px] font-medium tabular-nums ${
                          isLightWallpaper ? 'text-zinc-900/80' : 'text-white/85'
                        }`}
                      >
                        64° Clear
                      </div>
                      <span
                        className={`w-[1px] h-3 ${
                          isLightWallpaper ? 'bg-zinc-900/20' : 'bg-white/25'
                        }`}
                      />
                      <div
                        className={`text-[11px] font-medium tabular-nums ${
                          isLightWallpaper ? 'text-zinc-900/80' : 'text-white/85'
                        }`}
                      >
                        92% Charged
                      </div>
                    </div>
                  </div>

                  <div className="w-full space-y-5">
                    {/* Subtle lock screen notification card */}
                    <div
                      className={`w-full rounded-[20px] px-3.5 py-2.5 backdrop-blur-xl border ${
                        config.appearance === 'dark' || !isLightWallpaper
                          ? 'bg-zinc-950/48 border-white/15 text-white'
                          : 'bg-white/68 border-white/75 text-zinc-900'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold">Atelier 17</span>
                        <span className="text-[10px] opacity-65 tabular-nums">now</span>
                      </div>
                      <p className="text-[11px] opacity-85 mt-0.5 leading-snug">
                        {config.customName} is ready to preview on your home screen.
                      </p>
                    </div>

                    {/* Flashlight & Camera quick actions */}
                    <div className="flex items-center justify-between px-2">
                      <button
                        type="button"
                        onClick={() => onAppTap?.('Flashlight')}
                        aria-label="Flashlight"
                        className="w-11 h-11 rounded-full bg-black/38 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:bg-black/52 transition-colors"
                      >
                        <Flashlight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeScreen('home1')}
                        className="text-[10px] font-medium tracking-tight px-3 py-1.5 rounded-full bg-black/28 backdrop-blur-sm border border-white/15 text-white hover:bg-black/42 transition-colors"
                      >
                        Tap to unlock
                      </button>
                      <button
                        type="button"
                        onClick={() => onAppTap?.('Camera')}
                        aria-label="Camera"
                        className="w-11 h-11 rounded-full bg-black/38 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:bg-black/52 transition-colors"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {screen === 'home1' && (
                <div className="relative z-20 flex-1 flex flex-col justify-between px-4 pt-4 pb-3 overflow-hidden">
                  <div className="space-y-3.5 overflow-hidden">
                    {enabledWidgets.length > 0 && (
                      <div className="grid grid-cols-4 gap-2.5">
                        {enabledWidgets.slice(0, 2).map((w) => (
                          <WidgetCard
                            key={w.id}
                            widget={w}
                            widgetStyle={config.widgetStyle}
                            appearance={config.appearance}
                            accentHex={config.iconTintHex}
                            useCustomTint={config.useCustomTint}
                            isPlaying={isPlaying}
                            onTogglePlay={() => setIsPlaying((p) => !p)}
                            clockTime={clockTime}
                          />
                        ))}
                      </div>
                    )}

                    {/* Home Screen App Grid */}
                    <div
                      className={`grid grid-cols-4 gap-x-2 ${
                        config.iconSize === 'large' ? 'gap-y-4' : 'gap-y-3.5'
                      } pt-1`}
                    >
                      {homeApps.map((app) => (
                        <IconGlyph
                          key={app.id}
                          app={app}
                          iconPack={config.iconPack}
                          iconShape={config.iconShape}
                          iconSize={config.iconSize}
                          appearance={config.appearance}
                          useCustomTint={config.useCustomTint}
                          iconTintHex={config.iconTintHex}
                          showBadges={config.showBadges}
                          labelColorClass={labelColorClass}
                          onClick={() => onAppTap?.(app.label)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Bottom area: Search Pill / Page Dots + Dock */}
                  <div className="space-y-2.5 pt-2 shrink-0">
                    <div className="flex items-center justify-center">
                      {config.showSearchPill ? (
                        <button
                          type="button"
                          onClick={() => onAppTap?.('Spotlight Search')}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-medium backdrop-blur-md border transition-colors ${
                            isLightWallpaper
                              ? 'bg-white/48 border-white/65 text-zinc-800'
                              : 'bg-black/32 border-white/15 text-white/90'
                          }`}
                        >
                          <Search className="w-2.5 h-2.5" />
                          <span>Search</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 py-1">
                          <span className={`w-1.5 h-1.5 rounded-full ${isLightWallpaper ? 'bg-zinc-900' : 'bg-white'}`} />
                          <span className={`w-1.5 h-1.5 rounded-full opacity-35 ${isLightWallpaper ? 'bg-zinc-900' : 'bg-white'}`} />
                        </div>
                      )}
                    </div>

                    {config.showDock && (
                      <div
                        className={`rounded-[26px] px-2.5 py-2.5 grid grid-cols-4 gap-1.5 backdrop-blur-xl border ${
                          config.appearance === 'dark' || !isLightWallpaper
                            ? 'bg-zinc-950/38 border-white/16'
                            : 'bg-white/46 border-white/70'
                        }`}
                      >
                        {dockApps.map((app) => (
                          <IconGlyph
                            key={app.id}
                            app={app}
                            iconPack={config.iconPack}
                            iconShape={config.iconShape}
                            iconSize={config.iconSize}
                            appearance={config.appearance}
                            useCustomTint={config.useCustomTint}
                            iconTintHex={config.iconTintHex}
                            showBadges={config.showBadges}
                            showLabel={false}
                            compact
                            onClick={() => onAppTap?.(app.label)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {screen === 'home2' && (
                <div className="relative z-20 flex-1 flex flex-col justify-between px-4 pt-4 pb-3 overflow-hidden">
                  <div className="space-y-3.5 overflow-hidden">
                    {/* Show remaining widgets or music widget on Page 2 */}
                    <div className="grid grid-cols-4 gap-2.5">
                      <WidgetCard
                        widget={{
                          id: enabledWidgets[2]?.id ?? 'music',
                          enabled: true,
                          size: 'medium',
                          variant: 'primary',
                        }}
                        widgetStyle={config.widgetStyle}
                        appearance={config.appearance}
                        accentHex={config.iconTintHex}
                        useCustomTint={config.useCustomTint}
                        isPlaying={isPlaying}
                        onTogglePlay={() => setIsPlaying((p) => !p)}
                        clockTime={clockTime}
                      />
                    </div>

                    <div className="grid grid-cols-4 gap-x-2 gap-y-3.5 pt-1">
                      {page2Apps.map((app) => (
                        <IconGlyph
                          key={`p2-${app.id}`}
                          app={app}
                          iconPack={config.iconPack}
                          iconShape={config.iconShape}
                          iconSize={config.iconSize}
                          appearance={config.appearance}
                          useCustomTint={config.useCustomTint}
                          iconTintHex={config.iconTintHex}
                          showBadges={config.showBadges}
                          labelColorClass={labelColorClass}
                          onClick={() => onAppTap?.(app.label)}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2 shrink-0">
                    <div className="flex items-center justify-center gap-1.5 py-1">
                      <span className={`w-1.5 h-1.5 rounded-full opacity-35 ${isLightWallpaper ? 'bg-zinc-900' : 'bg-white'}`} />
                      <span className={`w-1.5 h-1.5 rounded-full ${isLightWallpaper ? 'bg-zinc-900' : 'bg-white'}`} />
                    </div>

                    {config.showDock && (
                      <div
                        className={`rounded-[26px] px-2.5 py-2.5 grid grid-cols-4 gap-1.5 backdrop-blur-xl border ${
                          config.appearance === 'dark' || !isLightWallpaper
                            ? 'bg-zinc-950/38 border-white/16'
                            : 'bg-white/46 border-white/70'
                        }`}
                      >
                        {dockApps.map((app) => (
                          <IconGlyph
                            key={`d2-${app.id}`}
                            app={app}
                            iconPack={config.iconPack}
                            iconShape={config.iconShape}
                            iconSize={config.iconSize}
                            appearance={config.appearance}
                            useCustomTint={config.useCustomTint}
                            iconTintHex={config.iconTintHex}
                            showBadges={config.showBadges}
                            showLabel={false}
                            compact
                            onClick={() => onAppTap?.(app.label)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {screen === 'control' && (
                <div className="relative z-20 flex-1 flex flex-col justify-between px-4 pt-6 pb-8 text-white">
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      {/* Connectivity cluster */}
                      <div className="rounded-[24px] bg-white/14 backdrop-blur-xl border border-white/15 p-3 grid grid-cols-2 gap-2.5">
                        <div className="w-11 h-11 rounded-full bg-white/22 flex items-center justify-center">
                          <Signal className="w-4 h-4" />
                        </div>
                        <div className="w-11 h-11 rounded-full bg-[#3a7bd5] flex items-center justify-center">
                          <Wifi className="w-4 h-4" />
                        </div>
                        <div className="w-11 h-11 rounded-full bg-[#3a7bd5] flex items-center justify-center">
                          <Bluetooth className="w-4 h-4" />
                        </div>
                        <div className="w-11 h-11 rounded-full bg-white/14 flex items-center justify-center">
                          <Moon className="w-4 h-4" />
                        </div>
                      </div>

                      {/* Audio mini card */}
                      <div className="rounded-[24px] bg-white/14 backdrop-blur-xl border border-white/15 p-3 flex flex-col justify-between">
                        <div>
                          <p className="text-[11px] font-semibold truncate">Northern Drift</p>
                          <p className="text-[10px] text-white/65 truncate">Sora Takahashi</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-white/65 tabular-nums">
                            {isPlaying ? 'Playing' : 'Paused'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsPlaying((p) => !p)}
                            aria-label={isPlaying ? 'Pause' : 'Play'}
                            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30"
                          >
                            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Brightness & Volume vertical capsules */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="rounded-[24px] bg-white/14 backdrop-blur-xl border border-white/15 p-3 flex flex-col items-center justify-between h-[132px]">
                        <Sun className="w-4 h-4 text-white/80" />
                        <input
                          type="range"
                          min={20}
                          max={100}
                          value={brightness}
                          onChange={(e) => setBrightness(Number(e.target.value))}
                          aria-label="Screen brightness"
                          className="w-full accent-white cursor-pointer"
                        />
                        <span className="text-[11px] font-medium tabular-nums">{brightness}%</span>
                      </div>
                      <div className="rounded-[24px] bg-white/14 backdrop-blur-xl border border-white/15 p-3 flex flex-col items-center justify-between h-[132px]">
                        <Volume2 className="w-4 h-4 text-white/80" />
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={volume}
                          onChange={(e) => setVolume(Number(e.target.value))}
                          aria-label="System volume"
                          className="w-full accent-white cursor-pointer"
                        />
                        <span className="text-[11px] font-medium tabular-nums">{volume}%</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-center text-[10px] text-white/60">
                    Control Center · {config.appearance === 'dark' ? 'Dark' : 'Light'} Appearance
                  </p>
                </div>
              )}

              {/* Home Indicator bar */}
              <div className="relative z-30 pb-2 pt-1 flex justify-center shrink-0">
                <span
                  aria-hidden="true"
                  className={`w-[106px] h-[4px] rounded-full ${
                    screen === 'home1' || screen === 'home2'
                      ? isLightWallpaper
                        ? 'bg-zinc-900/55'
                        : 'bg-white/75'
                      : 'bg-white/75'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
