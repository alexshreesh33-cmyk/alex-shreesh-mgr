import { useState } from 'react';
import {
  BatteryCharging,
  CloudSun,
  Pause,
  Play,
  SkipForward,
  Smartphone,
  Watch,
  Headphones,
} from 'lucide-react';
import type { AppearanceMode, WidgetInstance, WidgetStyle } from '../types/theme';

interface WidgetCardProps {
  widget: WidgetInstance;
  widgetStyle: WidgetStyle;
  appearance: AppearanceMode;
  accentHex: string;
  useCustomTint: boolean;
  isPlaying: boolean;
  onTogglePlay: () => void;
  clockTime: { hours: string; minutes: string; seconds: number; dayShort: string; dateNum: string; monthShort: string };
}

const TRACKS = [
  { title: 'Northern Drift', artist: 'Sora Takahashi', duration: '3:42', progress: 64 },
  { title: 'Brushed Steel', artist: 'K. Lindqvist', duration: '4:08', progress: 38 },
  { title: 'Paper Rain', artist: 'Hana Studio', duration: '2:56', progress: 81 },
];

export function getWidgetSurface(widgetStyle: WidgetStyle, appearance: AppearanceMode): {
  className: string;
  textPrimary: string;
  textMuted: string;
  dividerClass: string;
} {
  const isDark = appearance === 'dark';
  if (widgetStyle === 'outline') {
    return {
      className: isDark
        ? 'bg-black/25 backdrop-blur-md border border-white/30'
        : 'bg-white/25 backdrop-blur-md border border-zinc-900/25',
      textPrimary: isDark ? 'text-white' : 'text-zinc-900',
      textMuted: isDark ? 'text-white/70' : 'text-zinc-700',
      dividerClass: isDark ? 'border-white/15' : 'border-zinc-900/15',
    };
  }
  if (widgetStyle === 'matte') {
    return {
      className: isDark
        ? 'bg-[#1b1c20] border border-white/10 shadow-sm'
        : 'bg-[#f6f5f2] border border-zinc-900/10 shadow-sm',
      textPrimary: isDark ? 'text-zinc-100' : 'text-zinc-900',
      textMuted: isDark ? 'text-zinc-400' : 'text-zinc-500',
      dividerClass: isDark ? 'border-white/10' : 'border-zinc-900/10',
    };
  }
  return {
    className: isDark
      ? 'bg-zinc-900/58 backdrop-blur-xl border border-white/18 shadow-sm'
      : 'bg-white/62 backdrop-blur-xl border border-white/70 shadow-sm',
    textPrimary: isDark ? 'text-white' : 'text-zinc-900',
    textMuted: isDark ? 'text-white/70' : 'text-zinc-600',
    dividerClass: isDark ? 'border-white/12' : 'border-zinc-900/10',
  };
}

export function WidgetCard({
  widget,
  widgetStyle,
  appearance,
  accentHex,
  useCustomTint,
  isPlaying,
  onTogglePlay,
  clockTime,
}: WidgetCardProps) {
  const [trackIndex, setTrackIndex] = useState(0);
  const surface = getWidgetSurface(widgetStyle, appearance);
  const isMedium = widget.size === 'medium';
  const spanClass = isMedium ? 'col-span-4' : 'col-span-2';
  const activeAccent = useCustomTint ? accentHex : appearance === 'dark' ? '#d4d8df' : '#18181b';
  const track = TRACKS[trackIndex];

  if (widget.id === 'weather') {
    return (
      <div
        className={`${spanClass} rounded-[22px] p-3 flex flex-col justify-between ${
          isMedium ? 'h-[112px]' : 'h-[124px]'
        } ${surface.className}`}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className={`text-[10px] font-medium tracking-tight ${surface.textMuted}`}>
              San Francisco
            </p>
            <p className={`text-[28px] leading-none font-semibold tabular-nums mt-1 ${surface.textPrimary}`}>
              64°
            </p>
          </div>
          <CloudSun className={`w-5 h-5 ${surface.textPrimary}`} strokeWidth={1.7} />
        </div>

        {isMedium ? (
          <div className={`grid grid-cols-5 gap-1 pt-2 border-t ${surface.dividerClass}`}>
            {[
              { hr: '10A', t: '62°' },
              { hr: '12P', t: '66°' },
              { hr: '2P', t: '68°' },
              { hr: '4P', t: '65°' },
              { hr: '6P', t: '60°' },
            ].map((slot) => (
              <div key={slot.hr} className="text-center">
                <p className={`text-[9px] tabular-nums ${surface.textMuted}`}>{slot.hr}</p>
                <p className={`text-[11px] font-semibold tabular-nums mt-0.5 ${surface.textPrimary}`}>
                  {slot.t}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <p className={`text-[11px] font-medium leading-tight ${surface.textPrimary}`}>
              Partly Clear
            </p>
            <p className={`text-[10px] tabular-nums ${surface.textMuted}`}>H:68° · L:54°</p>
          </div>
        )}
      </div>
    );
  }

  if (widget.id === 'clock') {
    const hNum = parseInt(clockTime.hours, 10) % 12;
    const mNum = parseInt(clockTime.minutes, 10);
    const hourDeg = hNum * 30 + mNum * 0.5;
    const minDeg = mNum * 6;
    const isAnalog = widget.variant === 'alt';

    return (
      <div
        className={`${spanClass} rounded-[22px] p-3 flex flex-col justify-between ${
          isMedium ? 'h-[112px] flex-row items-center' : 'h-[124px]'
        } ${surface.className}`}
      >
        {isAnalog ? (
          <div className="flex items-center justify-center w-full h-full gap-3">
            <svg viewBox="0 0 80 80" className="w-[74px] h-[74px] shrink-0">
              <circle
                cx="40"
                cy="40"
                r="36"
                fill="none"
                stroke={appearance === 'dark' ? 'rgba(255,255,255,0.22)' : 'rgba(24,24,27,0.18)'}
                strokeWidth="1.5"
              />
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <line
                  key={deg}
                  x1="40"
                  y1="8"
                  x2="40"
                  y2={deg % 90 === 0 ? '13' : '11'}
                  transform={`rotate(${deg} 40 40)`}
                  stroke={appearance === 'dark' ? 'rgba(255,255,255,0.65)' : 'rgba(24,24,27,0.6)'}
                  strokeWidth={deg % 90 === 0 ? '1.8' : '1'}
                />
              ))}
              <line
                x1="40"
                y1="40"
                x2="40"
                y2="23"
                transform={`rotate(${hourDeg} 40 40)`}
                stroke={appearance === 'dark' ? '#FFFFFF' : '#18181B'}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <line
                x1="40"
                y1="40"
                x2="40"
                y2="16"
                transform={`rotate(${minDeg} 40 40)`}
                stroke={appearance === 'dark' ? '#FFFFFF' : '#18181B'}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="40" cy="40" r="2.8" fill={activeAccent} />
            </svg>
            {isMedium && (
              <div>
                <p className={`text-[10px] font-medium ${surface.textMuted}`}>Cupertino</p>
                <p className={`text-[22px] font-semibold tabular-nums leading-tight ${surface.textPrimary}`}>
                  {clockTime.hours}:{clockTime.minutes}
                </p>
                <p className={`text-[10px] ${surface.textMuted}`}>
                  {clockTime.dayShort}, {clockTime.monthShort} {clockTime.dateNum}
                </p>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between w-full">
              <p className={`text-[10px] font-medium ${surface.textMuted}`}>
                {clockTime.dayShort} · {clockTime.monthShort} {clockTime.dateNum}
              </p>
              {isMedium && (
                <p className={`text-[10px] tabular-nums ${surface.textMuted}`}>PST · Local</p>
              )}
            </div>
            <div>
              <p
                className={`font-mono font-semibold tabular-nums leading-none tracking-tight ${
                  isMedium ? 'text-[38px]' : 'text-[30px]'
                } ${surface.textPrimary}`}
              >
                {clockTime.hours}:{clockTime.minutes}
              </p>
              <p className={`text-[10px] mt-1.5 ${surface.textMuted}`}>Focus Mode · Personal</p>
            </div>
          </>
        )}
      </div>
    );
  }

  if (widget.id === 'battery') {
    const devices = [
      { label: 'iPhone', pct: 92, icon: Smartphone },
      { label: 'Watch', pct: 74, icon: Watch },
      { label: 'AirPods', pct: 86, icon: Headphones },
    ];
    return (
      <div
        className={`${spanClass} rounded-[22px] p-3 flex flex-col justify-between ${
          isMedium ? 'h-[112px]' : 'h-[124px]'
        } ${surface.className}`}
      >
        <div className="flex items-center justify-between">
          <p className={`text-[10px] font-medium ${surface.textMuted}`}>Batteries</p>
          <BatteryCharging className={`w-3.5 h-3.5 ${surface.textMuted}`} />
        </div>
        {isMedium ? (
          <div className="grid grid-cols-3 gap-2 pt-1">
            {devices.map(({ label, pct, icon: Icon }) => {
              const r = 17;
              const c = 2 * Math.PI * r;
              const offset = c * (1 - pct / 100);
              return (
                <div key={label} className="flex flex-col items-center gap-1">
                  <div className="relative w-10 h-10 flex items-center justify-center">
                    <svg viewBox="0 0 42 42" className="w-10 h-10 -rotate-90">
                      <circle
                        cx="21"
                        cy="21"
                        r={r}
                        fill="none"
                        stroke={appearance === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(24,24,27,0.12)'}
                        strokeWidth="3.5"
                      />
                      <circle
                        cx="21"
                        cy="21"
                        r={r}
                        fill="none"
                        stroke={pct > 80 ? '#3a9a65' : activeAccent}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={c}
                        strokeDashoffset={offset}
                      />
                    </svg>
                    <Icon className={`w-3.5 h-3.5 absolute ${surface.textPrimary}`} strokeWidth={1.7} />
                  </div>
                  <p className={`text-[10px] font-semibold tabular-nums leading-none ${surface.textPrimary}`}>
                    {pct}%
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="relative w-11 h-11 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 48 48" className="w-11 h-11 -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="19"
                  fill="none"
                  stroke={appearance === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(24,24,27,0.12)'}
                  strokeWidth="4"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="19"
                  fill="none"
                  stroke={useCustomTint ? accentHex : '#3a9a65'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 19}
                  strokeDashoffset={2 * Math.PI * 19 * 0.08}
                />
              </svg>
              <Smartphone className={`w-3.5 h-3.5 absolute ${surface.textPrimary}`} strokeWidth={1.7} />
            </div>
            <div className="min-w-0">
              <p className={`text-[19px] font-semibold tabular-nums leading-none ${surface.textPrimary}`}>
                92%
              </p>
              <p className={`text-[10px] mt-1 whitespace-nowrap ${surface.textMuted}`}>Pro Max</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (widget.id === 'calendar') {
    return (
      <div
        className={`${spanClass} rounded-[22px] p-3 flex flex-col justify-between ${
          isMedium ? 'h-[112px]' : 'h-[124px]'
        } ${surface.className}`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <p className="text-[10px] font-semibold text-[#cf5549]">{clockTime.dayShort}</p>
            <p className={`text-[18px] font-semibold tabular-nums leading-none ${surface.textPrimary}`}>
              {clockTime.dateNum}
            </p>
          </div>
          <p className={`text-[10px] ${surface.textMuted}`}>{clockTime.monthShort}</p>
        </div>

        <div className={`space-y-1.5 ${isMedium ? 'pt-1.5 border-t ' + surface.dividerClass : ''}`}>
          <div className="flex items-center justify-between gap-2">
            <p className={`text-[11px] font-medium truncate ${surface.textPrimary}`}>
              Design Review
            </p>
            <span className={`text-[10px] tabular-nums shrink-0 ${surface.textMuted}`}>10:30</span>
          </div>
          {isMedium && (
            <div className="flex items-center justify-between gap-2">
              <p className={`text-[11px] font-medium truncate ${surface.textPrimary}`}>
                Hardware Shoot
              </p>
              <span className={`text-[10px] tabular-nums shrink-0 ${surface.textMuted}`}>14:00</span>
            </div>
          )}
          {!isMedium && (
            <p className={`text-[10px] ${surface.textMuted}`}>2 events left today</p>
          )}
        </div>
      </div>
    );
  }

  // Music widget
  return (
    <div
      className={`${spanClass} rounded-[22px] p-3 flex flex-col justify-between ${
        isMedium ? 'h-[112px]' : 'h-[124px]'
      } ${surface.className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${activeAccent} 0%, ${
                appearance === 'dark' ? '#1c1f24' : '#3a3d45'
              } 100%)`,
            }}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-white/80" />
          </div>
          <div className="min-w-0">
            <p className={`text-[11px] font-semibold truncate leading-tight ${surface.textPrimary}`}>
              {track.title}
            </p>
            <p className={`text-[10px] truncate ${surface.textMuted}`}>{track.artist}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause music widget' : 'Play music widget'}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              appearance === 'dark'
                ? 'bg-white/16 text-white hover:bg-white/25'
                : 'bg-zinc-900/10 text-zinc-900 hover:bg-zinc-900/18'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
          {isMedium && (
            <button
              type="button"
              onClick={() => setTrackIndex((i) => (i + 1) % TRACKS.length)}
              aria-label="Next track"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                appearance === 'dark'
                  ? 'text-white/75 hover:bg-white/14'
                  : 'text-zinc-700 hover:bg-zinc-900/10'
              }`}
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div>
        <div
          className={`w-full h-1 rounded-full overflow-hidden ${
            appearance === 'dark' ? 'bg-white/18' : 'bg-zinc-900/12'
          }`}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${track.progress}%`,
              backgroundColor: activeAccent,
            }}
          />
        </div>
        <div className={`flex items-center justify-between text-[9px] tabular-nums mt-1 ${surface.textMuted}`}>
          <span>{isPlaying ? 'Playing' : 'Paused'}</span>
          <span>{track.duration}</span>
        </div>
      </div>
    </div>
  );
}
