import React, { useEffect, useState } from 'react';
import { IconBackspace, IconLock } from './Icons';

interface PinGateProps {
  expectedPin: string;
  onUnlock: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

export const PinGate: React.FC<PinGateProps> = ({ expectedPin, onUnlock }) => {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState(false);

  const pushDigit = (d: string) => {
    setError(false);
    setDigits((prev) => {
      if (prev.length >= expectedPin.length) return prev;
      const next = prev + d;
      if (next.length === expectedPin.length) {
        if (next === expectedPin) {
          window.setTimeout(onUnlock, 120);
        } else {
          setError(true);
          window.setTimeout(() => setDigits(''), 420);
        }
      }
      return next;
    });
  };

  const popDigit = () => {
    setError(false);
    setDigits((prev) => prev.slice(0, -1));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        pushDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        popDigit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="pin-page">
      <div className={`pin-card ${error ? 'is-shake' : ''}`}>
        <div className="pin-icon">
          <IconLock size={22} />
        </div>
        <h1 className="pin-title">Вход в игру</h1>
        <p className="pin-subtitle">Введите {expectedPin.length}-значный код доступа</p>

        <div className="pin-dots" aria-label="Код доступа">
          {Array.from({ length: expectedPin.length }).map((_, i) => (
            <span
              key={i}
              className={`pin-dot ${i < digits.length ? 'is-filled' : ''} ${error ? 'is-error' : ''}`}
            />
          ))}
        </div>

        <div className="pin-keypad">
          {KEYS.map((k, idx) => {
            if (k === '') return <div key={idx} />;
            if (k === 'del') {
              return (
                <button
                  key={idx}
                  type="button"
                  className="pin-key is-action"
                  onClick={popDigit}
                  aria-label="Стереть"
                >
                  <IconBackspace size={22} />
                </button>
              );
            }
            return (
              <button
                key={idx}
                type="button"
                className="pin-key tabular"
                onClick={() => pushDigit(k)}
              >
                {k}
              </button>
            );
          })}
        </div>

        {error && <div className="pin-error">Неверный код</div>}
      </div>
    </div>
  );
};
