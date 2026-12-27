import React from 'react';

export type M3ShapeName = 'clover' | 'cookie7' | 'cookie9' | 'sunny12' | 'flower';

function makeScallopPath(lobes: number, outerR: number, innerAmp: number, steps = 160): string {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = outerR - innerAmp * (0.5 - 0.5 * Math.cos(lobes * a));
    const x = 50 + r * Math.cos(a);
    const y = 50 + r * Math.sin(a);
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`;
  }
  return `${d}Z`;
}

const SHAPE_PATHS: Record<M3ShapeName, string> = {
  clover: makeScallopPath(4, 46, 13),
  cookie7: makeScallopPath(7, 46, 8.5),
  cookie9: makeScallopPath(9, 46, 7.5),
  sunny12: makeScallopPath(12, 46, 8.5),
  flower: makeScallopPath(6, 46, 11),
};

export const M3_SHAPE_SEQUENCE: M3ShapeName[] = [
  'sunny12',
  'clover',
  'cookie7',
  'flower',
  'cookie9',
];

interface M3ShapeProps {
  name: M3ShapeName;
  size?: number;
  fill?: string;
  spin?: 'cw' | 'ccw' | 'none';
  className?: string;
}

export const M3Shape: React.FC<M3ShapeProps> = ({
  name,
  size = 32,
  fill = 'var(--primary-c)',
  spin = 'cw',
  className = '',
}) => {
  const spinClass = spin === 'cw' ? 'm3-spin-cw' : spin === 'ccw' ? 'm3-spin-ccw' : '';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`${spinClass} ${className}`.trim()}
      style={{ display: 'block', flexShrink: 0 }}
      aria-hidden="true"
    >
      <path d={SHAPE_PATHS[name]} fill={fill} />
    </svg>
  );
};

interface M3WavyTimerProps {
  progress: number; // 0..1
  urgent?: boolean;
  paused?: boolean;
}

/**
 * Official Material 3 Expressive Linear Progress Indicator:
 * Thick pill active bar + 4px M3 gap + rounded inactive track + end stop dot.
 */
export const M3WavyTimer: React.FC<M3WavyTimerProps> = ({
  progress,
  urgent = false,
  paused = false,
}) => {
  const clamped = Math.max(0, Math.min(1, progress));
  const pct = clamped * 100;

  return (
    <div
      className={`m3-timer-bar ${urgent ? 'is-urgent' : ''} ${paused ? 'is-paused' : ''}`}
      aria-hidden="true"
    >
      {pct > 0 && (
        <div
          className="m3-timer-active"
          style={{ width: `${pct}%` }}
        />
      )}
      {pct < 100 && (
        <div className="m3-timer-track">
          <span className="m3-timer-stop-dot" />
        </div>
      )}
    </div>
  );
};
