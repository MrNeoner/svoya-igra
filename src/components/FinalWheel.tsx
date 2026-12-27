import React, { useEffect, useRef, useState } from 'react';
import type { FinalTheme } from '../types/game';
import { IconCheck, IconDice, IconPlay } from './Icons';
import { M3Shape } from './M3Shapes';

interface FinalWheelProps {
  themes: [FinalTheme, FinalTheme];
  onConfirmTheme: (themeId: string) => void;
}

const CARD_WIDTH = 240;
const CARD_GAP = 14;
const CARD_STEP = CARD_WIDTH + CARD_GAP;
const REEL_LENGTH = 36; // 36 alternating cards for a smooth, long deceleration

export const FinalWheel: React.FC<FinalWheelProps> = ({ themes, onConfirmTheme }) => {
  const [offsetIndex, setOffsetIndex] = useState(2);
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

    // Pick randomly between theme 0 (even index) and theme 1 (odd index)
    const winThemeIdx: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
    // Land near the end of the reel (indices 26..31) matching parity of winThemeIdx
    const baseTarget = 26 + Math.floor(Math.random() * 3) * 2;
    const targetIdx = baseTarget + winThemeIdx;

    // Reset to start seamlessly if we already spun once, then animate
    setOffsetIndex(targetIdx);

    timerRef.current = window.setTimeout(() => {
      setSpinning(false);
      setWinner(themes[winThemeIdx]);
    }, 3500);
  };

  // Center the `offsetIndex` card inside the viewport
  const translateX = -(offsetIndex * CARD_STEP + CARD_WIDTH / 2);

  return (
    <div className="m3-reel-panel">
      <div className="m3-reel-header">
        <span className="meta-tag is-accent">Выбор финальной темы</span>
        <h2 className="m3-reel-heading">Рулетка тем</h2>
        <p className="m3-reel-sub">
          Остались две темы — запустите рулетку, чтобы определить финальную
        </p>
      </div>

      {/* Candidate preview pills */}
      <div className="m3-reel-candidates">
        {themes.map((theme, idx) => {
          const isWinner = winner?.id === theme.id;
          const isDimmed = Boolean(winner && winner.id !== theme.id);
          return (
            <div
              key={theme.id}
              className={`m3-reel-candidate ${idx === 0 ? 'is-a' : 'is-b'} ${isWinner ? 'is-winner' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
            >
              <M3Shape
                name={idx === 0 ? 'clover' : 'sunny12'}
                size={32}
                fill={idx === 0 ? 'var(--accent)' : 'var(--tertiary)'}
                spin={idx === 0 ? 'cw' : 'ccw'}
              />
              <div className="m3-reel-candidate-body">
                <span className="m3-reel-candidate-tag">Тема {idx + 1}</span>
                <span className="m3-reel-candidate-title">{theme.title}</span>
              </div>
              {isWinner && (
                <span className="m3-check-badge" aria-hidden="true">
                  <IconCheck size={14} />
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Expressive M3E Horizontal Card Reel */}
      <div className="m3-reel-viewport" aria-label="Рулетка выбора темы">
        <div className="m3-reel-marker-top" aria-hidden="true" />
        <div className="m3-reel-marker-bottom" aria-hidden="true" />

        <div
          className="m3-reel-track"
          style={{
            transform: `translate3d(${translateX}px, 0, 0)`,
            transition: spinning
              ? 'transform 3.4s cubic-bezier(0.08, 0.88, 0.14, 1)'
              : 'none',
          }}
        >
          {Array.from({ length: REEL_LENGTH }).map((_, i) => {
            const isA = i % 2 === 0;
            const theme = isA ? themes[0] : themes[1];
            const isLanded = !spinning && winner !== null && i === offsetIndex;

            return (
              <div
                key={i}
                className={`m3-reel-card ${isA ? 'is-a' : 'is-b'} ${isLanded ? 'is-landed' : ''}`}
                style={{ width: CARD_WIDTH }}
              >
                <M3Shape
                  name={isA ? 'clover' : 'sunny12'}
                  size={34}
                  fill={isA ? 'var(--accent)' : 'var(--tertiary)'}
                  spin="none"
                />
                <span className="m3-reel-card-title">{theme.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="m3-reel-actions">
        {!winner ? (
          <button
            type="button"
            className="btn btn-accent btn-lg"
            style={{ minWidth: 240 }}
            disabled={spinning}
            onClick={spin}
          >
            <IconDice size={20} />
            <span>{spinning ? 'Выбираем тему…' : 'Выбрать тему'}</span>
          </button>
        ) : (
          <div className="m3-reel-result">
            <span className="m3-reel-result-text">
              Выпала тема: <strong>{winner.title}</strong>
            </span>
            <button
              type="button"
              className="btn btn-accent btn-lg"
              onClick={() => onConfirmTheme(winner.id)}
            >
              <IconPlay size={18} />
              <span>Перейти к ставкам</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
