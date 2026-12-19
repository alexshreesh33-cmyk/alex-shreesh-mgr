import {
  Camera,
  CheckCircle2,
  Clock,
  CloudSun,
  Compass,
  CreditCard,
  FileText,
  Headphones,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  Settings,
  Calendar,
} from 'lucide-react';
import type { AppIconItem, AppearanceMode, IconPackId, IconShape, IconSize } from '../types/theme';
import { computeContrastText, getShapeRadiusClass } from '../utils/themeEngine';

interface IconGlyphProps {
  app: AppIconItem;
  iconPack: IconPackId;
  iconShape: IconShape;
  iconSize: IconSize;
  appearance: AppearanceMode;
  useCustomTint: boolean;
  iconTintHex: string;
  showBadges: boolean;
  showLabel?: boolean;
  onClick?: () => void;
  compact?: boolean;
  labelColorClass?: string;
  interactive?: boolean;
}

export function GlyphVector({
  glyphKey,
  className,
  strokeWidth = 1.75,
}: {
  glyphKey: string;
  className?: string;
  strokeWidth?: number;
}) {
  const props = { className, strokeWidth };
  switch (glyphKey) {
    case 'phone':
      return <Phone {...props} />;
    case 'message':
      return <MessageCircle {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'camera':
      return <Camera {...props} />;
    case 'image':
      return <ImageIcon {...props} />;
    case 'mail':
      return <Mail {...props} />;
    case 'calendar':
      return <Calendar {...props} />;
    case 'map':
      return <MapPin {...props} />;
    case 'file-text':
      return <FileText {...props} />;
    case 'music':
      return <Music2 {...props} />;
    case 'cloud-sun':
      return <CloudSun {...props} />;
    case 'settings':
      return <Settings {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'check-circle':
      return <CheckCircle2 {...props} />;
    case 'credit-card':
      return <CreditCard {...props} />;
    case 'headphones':
      return <Headphones {...props} />;
    default:
      return <Compass {...props} />;
  }
}

export function getIconVisualStyle(params: {
  app: AppIconItem;
  iconPack: IconPackId;
  appearance: AppearanceMode;
  useCustomTint: boolean;
  iconTintHex: string;
}): {
  style: React.CSSProperties;
  glyphColor: string;
  strokeWidth: number;
  extraClass: string;
} {
  const { app, iconPack, appearance, useCustomTint, iconTintHex } = params;
  const isDark = appearance === 'dark';
  const tint = useCustomTint ? iconTintHex : app.brandColor;

  switch (iconPack) {
    case 'liquid-glass':
      return {
        style: {
          background: isDark
            ? `linear-gradient(155deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 50%, rgba(20,22,28,0.45) 100%)`
            : `linear-gradient(155deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.34) 55%, rgba(235,238,244,0.48) 100%)`,
          border: isDark
            ? '1px solid rgba(255,255,255,0.28)'
            : '1px solid rgba(255,255,255,0.78)',
          boxShadow: isDark
            ? 'inset 0 1px 1px rgba(255,255,255,0.34), 0 8px 18px -10px rgba(0,0,0,0.65)'
            : 'inset 0 1px 2px rgba(255,255,255,0.85), 0 8px 16px -10px rgba(15,15,20,0.25)',
        },
        glyphColor: useCustomTint ? iconTintHex : isDark ? '#F5F7FA' : '#1A1D22',
        strokeWidth: 1.75,
        extraClass: 'backdrop-blur-md',
      };

    case 'tinted-minimal':
      return {
        style: {
          background: isDark
            ? 'linear-gradient(160deg, #1f2126 0%, #121316 100%)'
            : 'linear-gradient(160deg, #27282d 0%, #18191c 100%)',
          border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.2)'}`,
          boxShadow: '0 6px 14px -8px rgba(0,0,0,0.45)',
        },
        glyphColor: useCustomTint ? iconTintHex : '#D7D9DF',
        strokeWidth: 1.7,
        extraClass: '',
      };

    case 'editorial-line':
      return {
        style: {
          background: isDark ? 'rgba(14,15,18,0.52)' : 'rgba(252,251,247,0.72)',
          border: `1.25px solid ${
            useCustomTint ? iconTintHex : isDark ? 'rgba(255,255,255,0.42)' : 'rgba(24,24,27,0.48)'
          }`,
          boxShadow: 'none',
        },
        glyphColor: useCustomTint ? iconTintHex : isDark ? '#F4F4F5' : '#18181B',
        strokeWidth: 1.45,
        extraClass: 'backdrop-blur-sm',
      };

    case 'filled-matte': {
      const bg = useCustomTint ? tint : isDark ? app.darkBg : app.brandColor;
      const fg = useCustomTint ? computeContrastText(tint) : '#FFFFFF';
      return {
        style: {
          background: bg,
          border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(255,255,255,0.18)',
          boxShadow: '0 4px 10px -6px rgba(0,0,0,0.3)',
        },
        glyphColor: isDark && !useCustomTint ? tint : fg,
        strokeWidth: 1.8,
        extraClass: '',
      };
    }

    case 'brushed-titanium':
      return {
        style: {
          background: isDark
            ? 'linear-gradient(145deg, #3c3f46 0%, #24262b 48%, #34373d 100%)'
            : 'linear-gradient(145deg, #f2f1ee 0%, #d2d0ca 52%, #e8e6e1 100%)',
          border: isDark
            ? '1px solid rgba(255,255,255,0.16)'
            : '1px solid rgba(24,24,27,0.12)',
          boxShadow: isDark
            ? 'inset 0 1px 0 rgba(255,255,255,0.22), 0 6px 14px -8px rgba(0,0,0,0.6)'
            : 'inset 0 1px 0 rgba(255,255,255,0.9), 0 6px 14px -8px rgba(0,0,0,0.2)',
        },
        glyphColor: useCustomTint ? iconTintHex : isDark ? '#E4E6EB' : '#26282C',
        strokeWidth: 1.7,
        extraClass: '',
      };

    case 'duotone-soft':
      return {
        style: {
          background: isDark ? app.darkBg : app.lightBg,
          border: isDark
            ? '1px solid rgba(255,255,255,0.1)'
            : '1px solid rgba(24,24,27,0.08)',
          boxShadow: '0 4px 10px -6px rgba(0,0,0,0.2)',
        },
        glyphColor: tint,
        strokeWidth: 1.85,
        extraClass: '',
      };
  }
}

export function IconGlyph({
  app,
  iconPack,
  iconShape,
  iconSize,
  appearance,
  useCustomTint,
  iconTintHex,
  showBadges,
  showLabel = true,
  onClick,
  compact = false,
  labelColorClass = 'text-white',
  interactive = true,
}: IconGlyphProps) {
  const isLarge = iconSize === 'large' && !compact;
  const radiusClass = getShapeRadiusClass(iconShape, isLarge);
  const { style, glyphColor, strokeWidth, extraClass } = getIconVisualStyle({
    app,
    iconPack,
    appearance,
    useCustomTint,
    iconTintHex,
  });

  const sizeClass = compact
    ? 'w-11 h-11'
    : isLarge
      ? 'w-[58px] h-[58px]'
      : 'w-[52px] h-[52px]';

  const glyphSizeClass = compact
    ? 'w-5 h-5'
    : isLarge
      ? 'w-6 h-6'
      : 'w-[22px] h-[22px]';

  const shouldRenderLabel = showLabel && !isLarge;

  const content = (
    <>
      <span
        style={style}
        className={`relative flex items-center justify-center ${sizeClass} ${radiusClass} ${extraClass} transition-transform duration-150 ${
          interactive ? 'group-hover:scale-[1.04]' : ''
        }`}
      >
        <span style={{ color: glyphColor }} className="flex items-center justify-center">
          <GlyphVector glyphKey={app.glyphKey} className={glyphSizeClass} strokeWidth={strokeWidth} />
        </span>

        {showBadges && app.notificationCount && app.notificationCount > 0 && (
          <span
            aria-label={`${app.notificationCount} notifications`}
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#e0483e] text-white text-[10px] font-semibold tabular-nums flex items-center justify-center shadow-sm"
          >
            {app.notificationCount}
          </span>
        )}
      </span>

      {shouldRenderLabel && (
        <span
          className={`text-[10px] font-medium leading-none tracking-tight max-w-[60px] truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] ${labelColorClass}`}
        >
          {app.label}
        </span>
      )}
    </>
  );

  if (!interactive) {
    return (
      <div aria-hidden="true" className="relative flex flex-col items-center justify-start gap-1.5">
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${app.label} app`}
      className="group relative flex flex-col items-center justify-start gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-2xl transition-transform duration-150 active:scale-95"
    >
      {content}
    </button>
  );
}
