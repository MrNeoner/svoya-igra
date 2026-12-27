import React, { useRef, useState } from 'react';

interface CustomSliderProps {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  onDragStateChange?: (dragging: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
}

export const CustomSlider: React.FC<CustomSliderProps> = ({
  min,
  max,
  step = 1,
  value,
  onChange,
  onDragStateChange,
  disabled = false,
  ariaLabel = 'Выбор значения',
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const safeMax = Math.max(min, max);
  const clamped = Math.max(min, Math.min(safeMax, value));
  const percent = safeMax > min ? ((clamped - min) / (safeMax - min)) * 100 : 100;

  const updateFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track || safeMax <= min) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    if (ratio <= 0.01) {
      onChange(min);
      return;
    }
    if (ratio >= 0.99) {
      onChange(safeMax);
      return;
    }
    const raw = min + ratio * (safeMax - min);
    // Snap cleanly to multiples of step (10, 20, 30...) without adding +min offset!
    const snapped = Math.round(raw / step) * step;
    const finalVal = Math.max(min, Math.min(safeMax, Math.round(snapped)));
    onChange(finalVal);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    onDragStateChange?.(true);
    updateFromClientX(e.clientX);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || disabled) return;
    updateFromClientX(e.clientX);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setDragging(false);
      onDragStateChange?.(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = clamped === min && step > 1 && min % step !== 0
        ? Math.min(safeMax, Math.ceil(min / step) * step)
        : Math.min(safeMax, clamped + step);
      onChange(next);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(min, clamped - step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onChange(min);
    } else if (e.key === 'End') {
      e.preventDefault();
      onChange(safeMax);
    }
  };

  return (
    <div className="cslider-wrap">
      <div
        ref={trackRef}
        className={`cslider-track ${dragging ? 'is-dragging' : ''}`}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={min}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <div className="cslider-fill" style={{ width: `${percent}%` }} />
        <div className="cslider-thumb" style={{ left: `${percent}%` }} />
      </div>
      <div className="cslider-bounds tabular">
        <span>{min}</span>
        <span>{safeMax}</span>
      </div>
    </div>
  );
};
