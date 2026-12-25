import React, { useEffect, useRef, useState } from 'react';
import type { FinalTheme } from '../types/game';
import { IconCheck, IconDice, IconPlay } from './Icons';

interface FinalWheelProps {
  themes: [FinalTheme, FinalTheme];
  onConfirmTheme: (themeId: string) => void;
}

const SLICE_COUNT = 6; // 6 alternating slices (3 per theme) for a real wheel feel
const SLICE_DEG = 360 / SLICE_COUNT; // 60 deg each

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

export const FinalWheel: React.FC<FinalWheelProps> = ({ themes, onConfirmTheme }) => {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<FinalTheme | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setWinner(null);

    // Pick a winning slice index (0..5): even -> themes[0], odd -> themes[1]
    const sliceIdx = Math.floor(Math.random() * SLICE_COUNT);
    const winThemeIdx: 0 | 1 = sliceIdx % 2 === 0 ? 0 : 1;

    // Slice `sliceIdx` spans [sliceIdx*60 .. (sliceIdx+1)*60], center at sliceIdx*60 + 30.
    // Top pointer is at 0deg. To bring center of sliceIdx to 0deg, rotate by (360 - center).
    const sliceCenter = sliceIdx * SLICE_DEG + SLICE_DEG / 2;
    const jitter = Math.round((Math.random() - 0.5) * 32); // stay cleanly inside the 60deg slice
    const targetMod = (360 - sliceCenter + jitter + 360) % 360;
    const baseSpins = 360 * 6;
    const currentMod = rotation % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const nextRotation = rotation + baseSpins + delta;

    setRotation(nextRotation);

    timerRef.current = window.setTimeout(() => {
      setSpinning(false);
      setWinner(themes[winThemeIdx]);
    }, 4100);
  };

  const shortLabel = (s: string, max = 14) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

  return (
    <div className="wheel-panel">
      <div className="wheel-panel-header">
        <span className="meta-tag is-accent">Колесо фортуны</span>
        <h2 className="special-heading" style={{ fontSize: 'clamp(20px, 2vw, 26px)' }}>
          Выбор финальной темы
        </h2>
      </div>

      <div className="wheel-layout">
        {/* Left Candidate */}
        <div className={`wheel-candidate ${winner?.id === themes[0].id ? 'is-winner' : ''} ${winner && winner.id !== themes[0].id ? 'is-dimmed' : ''}`}>
          <div className="wheel-candidate-top">
            <span className="wheel-swatch is-a" />
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Сектор A</span>
            {winner?.id === themes[0].id && (
              <span style={{ color: 'var(--accent)', marginLeft: 'auto', display: 'inline-flex' }}>
                <IconCheck size={16} />
              </span>
            )}
          </div>
          <div className="wheel-candidate-title">{themes[0].title}</div>
        </div>

        {/* Center Wheel + Prominent Pointer Arrow */}
        <div className="wheel-shell">
          <div className="wheel-arrow-badge" aria-hidden="true">
            <svg width="34" height="36" viewBox="0 0 34 36" fill="none">
              <path
                d="M17 34L4 10C2.6 7.4 4.5 4 7.5 4H26.5C29.5 4 31.4 7.4 30 10L17 34Z"
                fill="#e5a93b"
                stroke="#141415"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <circle cx="17" cy="11" r="3" fill="#141415" />
            </svg>
          </div>

          <svg
            className="wheel-svg"
            width="320"
            height="320"
            viewBox="0 0 320 320"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning
                ? 'transform 4s cubic-bezier(0.12, 0.86, 0.14, 1)'
                : 'none',
            }}
          >
            {/* Outer dark bezel */}
            <circle cx="160" cy="160" r="156" fill="#141415" stroke="rgba(237,237,237,0.16)" strokeWidth="2" />

            {/* 6 alternating slices */}
            {Array.from({ length: SLICE_COUNT }).map((_, i) => {
              const startAngle = i * SLICE_DEG;
              const endAngle = startAngle + SLICE_DEG;
              const isA = i % 2 === 0;
              const theme = isA ? themes[0] : themes[1];
              const midAngle = startAngle + SLICE_DEG / 2;
              const textPos = polarToCartesian(160, 160, 96, midAngle);

              return (
                <g key={i}>
                  <path
                    d={describeSlice(160, 160, 146, startAngle, endAngle)}
                    fill={isA ? '#222226' : '#2e2518'}
                    stroke="rgba(237,237,237,0.12)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={textPos.x}
                    y={textPos.y}
                    fill={isA ? '#ededed' : '#e5a93b'}
                    fontSize="10.5"
                    fontWeight="500"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${midAngle} ${textPos.x} ${textPos.y})`}
                  >
                    {shortLabel(theme.title)}
                  </text>
                </g>
              );
            })}

            {/* Rim pegs */}
            {Array.from({ length: SLICE_COUNT }).map((_, i) => {
              const pt = polarToCartesian(160, 160, 148, i * SLICE_DEG);
              return <circle key={i} cx={pt.x} cy={pt.y} r="3.2" fill="#e5a93b" />;
            })}

            {/* Center studio hub */}
            <circle cx="160" cy="160" r="28" fill="#141415" stroke="rgba(237,237,237,0.22)" strokeWidth="2" />
            <circle cx="160" cy="160" r="10" fill="#e5a93b" />
          </svg>
        </div>

        {/* Right Candidate */}
        <div className={`wheel-candidate ${winner?.id === themes[1].id ? 'is-winner' : ''} ${winner && winner.id !== themes[1].id ? 'is-dimmed' : ''}`}>
          <div className="wheel-candidate-top">
            <span className="wheel-swatch is-b" />
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Сектор B</span>
            {winner?.id === themes[1].id && (
              <span style={{ color: 'var(--accent)', marginLeft: 'auto', display: 'inline-flex' }}>
                <IconCheck size={16} />
              </span>
            )}
          </div>
          <div className="wheel-candidate-title">{themes[1].title}</div>
        </div>
      </div>

      <div className="wheel-actions">
        {!winner ? (
          <button
            type="button"
            className="btn btn-accent"
            style={{ minWidth: 220 }}
            disabled={spinning}
            onClick={spin}
          >
            <IconDice size={18} />
            <span>{spinning ? 'Крутится…' : 'Крутить колесо'}</span>
          </button>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              Выпала тема: <strong style={{ color: 'var(--accent)', fontWeight: 500 }}>{winner.title}</strong>
            </span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onConfirmTheme(winner.id)}
            >
              <IconPlay size={16} />
              <span>Перейти к ставкам</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
