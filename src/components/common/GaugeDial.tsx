import React from 'react';

export type GaugeStatus = 'coolant' | 'volt' | 'danger' | 'heat' | 'success';

interface GaugeDialProps {
  percentage?: number; // 0 to 100
  label?: string; // center readout e.g. "2h", "80%", "SLA!", "✓"
  status?: GaugeStatus;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTicks?: boolean;
  subLabel?: string;
  className?: string;
  animated?: boolean;
}

export const GaugeDial: React.FC<GaugeDialProps> = ({
  percentage = 75,
  label,
  status,
  size = 'md',
  showTicks = true,
  subLabel,
  className = '',
  animated = true,
}) => {
  // Determine color based on status or percentage
  let resolvedStatus: GaugeStatus = status || 'coolant';
  if (!status) {
    if (percentage >= 100) resolvedStatus = 'danger';
    else if (percentage >= 75) resolvedStatus = 'volt';
    else if (percentage > 0) resolvedStatus = 'coolant';
    else resolvedStatus = 'success';
  }

  const colorMap = {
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

  const currentTheme = colorMap[resolvedStatus];

  const sizeDimensions = {
    sm: { width: 36, stroke: 3, radius: 14, text: 'text-[10px]', sub: 'text-[7px]' },
    md: { width: 48, stroke: 3.5, radius: 19, text: 'text-xs', sub: 'text-[8px]' },
    lg: { width: 68, stroke: 4.5, radius: 27, text: 'text-sm', sub: 'text-[9px]' },
    xl: { width: 92, stroke: 5.5, radius: 37, text: 'text-lg', sub: 'text-[10px]' },
  };

  const { width, stroke, radius, text, sub } = sizeDimensions[size];
  const center = width / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPercentage = Math.min(100, Math.max(0, percentage));
  const strokeDashoffset = circumference - (clampedPercentage / 100) * circumference;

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
            <filter id={`glow-${resolvedStatus}-${size}`} x="-30%" y="-30%" width="160%" height="160%">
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
            filter={`url(#glow-${resolvedStatus}-${size})`}
            className={`gauge-ring origin-center ${animated ? 'transition-all duration-700 ease-out' : ''}`}
          />

          {/* Optional decorative automotive tick marks on large gauges */}
          {showTicks && (size === 'lg' || size === 'xl') && (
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
          <span className={`font-mono font-bold tracking-tight ${text} ${currentTheme.text}`}>
            {label !== undefined ? label : `${Math.round(percentage)}%`}
          </span>
          {subLabel && (
            <span className={`font-mono font-medium uppercase text-[#9BA7B4] ${sub} leading-none mt-0.5`}>
              {subLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
