import React from 'react';

export type GaugeStatus = 'coolant' | 'volt' | 'danger' | 'heat' | 'success';

export interface GaugeDialProps {
  percentage?: number; // 0 to 100
  value?: number;
  max?: number;
  label?: string; // center readout e.g. "2h", "80%", "SLA!", "✓"
  centerText?: string;
  status?: GaugeStatus | string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | number | string;
  strokeWidth?: number;
  showTicks?: boolean;
  subLabel?: string;
  className?: string;
  animated?: boolean;
}

export const GaugeDial: React.FC<GaugeDialProps> = ({
  percentage,
  value,
  max = 100,
  label,
  centerText,
  status,
  size = 'md',
  strokeWidth,
  showTicks = true,
  subLabel,
  className = '',
  animated = true,
}) => {
  // Resolve percentage (supports both value/max and percentage)
  const rawPercentage = percentage !== undefined 
    ? percentage 
    : value !== undefined 
      ? (value / max) * 100 
      : 75;

  const colorMap: Record<GaugeStatus, { stroke: string; glow: string; text: string; bgRing: string }> = {
    coolant: {
      stroke: '#00E6C3',
      glow: 'rgba(0, 230, 195, 0.35)',
      text: 'text-[#00E6C3]',
      bgRing: 'rgba(0, 230, 195, 0.15)',
    },
    volt: {
      stroke: '#FFC53D',
      glow: 'rgba(255, 197, 61, 0.35)',
      text: 'text-[#FFC53D]',
      bgRing: 'rgba(255, 197, 61, 0.15)',
    },
    danger: {
      stroke: '#FF3B4E',
      glow: 'rgba(255, 59, 78, 0.45)',
      text: 'text-[#FF3B4E]',
      bgRing: 'rgba(255, 59, 78, 0.15)',
    },
    heat: {
      stroke: '#FF4E14',
      glow: 'rgba(255, 78, 20, 0.40)',
      text: 'text-[#FF4E14]',
      bgRing: 'rgba(255, 78, 20, 0.15)',
    },
    success: {
      stroke: '#35D07F',
      glow: 'rgba(53, 208, 127, 0.35)',
      text: 'text-[#35D07F]',
      bgRing: 'rgba(53, 208, 127, 0.15)',
    },
  };

  // Determine color based on status or percentage
  let resolvedStatus: GaugeStatus = 'coolant';
  if (status && status in colorMap) {
    resolvedStatus = status as GaugeStatus;
  } else if (status === 'Low Stock') {
    resolvedStatus = 'volt';
  } else if (status === 'Out of Stock') {
    resolvedStatus = 'danger';
  } else if (status === 'In Stock') {
    resolvedStatus = 'success';
  } else {
    if (rawPercentage >= 100) resolvedStatus = 'danger';
    else if (rawPercentage >= 75) resolvedStatus = 'volt';
    else if (rawPercentage > 0) resolvedStatus = 'coolant';
    else resolvedStatus = 'success';
  }

  const currentTheme = colorMap[resolvedStatus];

  const sizePresets: Record<string, { width: number; stroke: number; radius: number; text: string; sub: string }> = {
    sm: { width: 36, stroke: 3, radius: 14, text: 'text-[10px]', sub: 'text-[7px]' },
    md: { width: 48, stroke: 3.5, radius: 19, text: 'text-xs', sub: 'text-[8px]' },
    lg: { width: 68, stroke: 4.5, radius: 27, text: 'text-sm', sub: 'text-[9px]' },
    xl: { width: 92, stroke: 5.5, radius: 37, text: 'text-lg', sub: 'text-[10px]' },
  };

  let width = 48;
  let stroke = 3.5;
  let radius = 19;
  let textClass = 'text-xs';
  let subClass = 'text-[8px]';

  if (typeof size === 'number') {
    width = size;
    stroke = strokeWidth || Math.max(2, Math.round(width * 0.08));
    radius = Math.max(4, (width - stroke * 2) / 2);
    textClass = width < 40 ? 'text-[10px]' : width < 60 ? 'text-xs' : width < 80 ? 'text-sm' : 'text-lg';
    subClass = width < 50 ? 'text-[7px]' : 'text-[9px]';
  } else if (typeof size === 'string' && size in sizePresets) {
    const preset = sizePresets[size];
    width = preset.width;
    stroke = strokeWidth || preset.stroke;
    radius = preset.radius;
    textClass = preset.text;
    subClass = preset.sub;
  } else {
    const preset = sizePresets.md;
    width = preset.width;
    stroke = strokeWidth || preset.stroke;
    radius = preset.radius;
    textClass = preset.text;
    subClass = preset.sub;
  }

  const center = width / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPercentage = Math.min(100, Math.max(0, rawPercentage));
  const strokeDashoffset = circumference - (clampedPercentage / 100) * circumference;

  const displayReadout = centerText !== undefined 
    ? centerText 
    : label !== undefined 
      ? label 
      : `${Math.round(rawPercentage)}%`;

  const uniqueGlowId = `glow-${resolvedStatus}-${typeof size === 'number' ? size : size || 'md'}`;

  return (
    <div className={`relative inline-flex flex-col items-center justify-center shrink-0 ${className}`}>
      <div className="relative flex items-center justify-center" style={{ width, height: width }}>
        <svg
          width={width}
          height={width}
          viewBox={`0 0 ${width} ${width}`}
          className="overflow-visible"
        >
          {/* Outer glow filter definition */}
          <defs>
            <filter id={uniqueGlowId} x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor={currentTheme.stroke} floodOpacity="0.45" />
            </filter>
          </defs>

          {/* Background track circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#262E38"
            strokeWidth={stroke}
            className="opacity-70"
          />

          {/* Secondary dim glow track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={currentTheme.bgRing}
            strokeWidth={stroke}
          />

          {/* Active progress arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={currentTheme.stroke}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            filter={`url(#${uniqueGlowId})`}
            className={`gauge-ring origin-center ${animated ? 'transition-all duration-700 ease-out' : ''}`}
          />

          {/* Optional decorative automotive tick marks on large gauges */}
          {showTicks && (width >= 65) && (
            <g className="opacity-30 stroke-current text-[#9BA7B4]">
              <line x1={center} y1={center - radius + stroke + 1} x2={center} y2={center - radius + stroke + 4} strokeWidth="1.5" />
              <line x1={center} y1={center + radius - stroke - 1} x2={center} y2={center + radius - stroke - 4} strokeWidth="1.5" />
              <line x1={center - radius + stroke + 1} y1={center} x2={center - radius + stroke + 4} y2={center} strokeWidth="1.5" />
              <line x1={center + radius - stroke - 1} y1={center} x2={center + radius - stroke - 4} y2={center} strokeWidth="1.5" />
            </g>
          )}
        </svg>

        {/* Center mono readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
          <span className={`font-mono font-bold tracking-tight ${textClass} ${currentTheme.text}`}>
            {displayReadout}
          </span>
          {subLabel && (
            <span className={`font-mono font-medium uppercase text-[#9BA7B4] ${subClass} leading-none mt-0.5`}>
              {subLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
