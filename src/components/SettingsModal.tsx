import React, { useEffect } from 'react';
import { IconCheck, IconClose, IconMoon, IconPalette, IconSun, IconType } from './Icons';

export type M3Mode = 'dark' | 'light';
export type M3Seed = 'lavender' | 'cobalt' | 'mint' | 'coral';
export type M3Font = 'rubik' | 'unbounded' | 'golos' | 'manrope' | 'montserrat';

export const M3_FONTS: Array<{
  id: M3Font;
  name: string;
  tag: string;
  family: string;
  sample: string;
}> = [
  {
    id: 'rubik',
    name: 'Rubik',
    tag: 'Округлый',
    family: "'Rubik', system-ui, sans-serif",
    sample: 'Своя Игра · 100 · 500',
  },
  {
    id: 'unbounded',
    name: 'Unbounded',
    tag: 'Акцентный',
    family: "'Unbounded', system-ui, sans-serif",
    sample: 'Своя Игра · 100 · 500',
  },
  {
    id: 'golos',
    name: 'Golos Text',
    tag: 'Чёткий',
    family: "'Golos Text', system-ui, sans-serif",
    sample: 'Своя Игра · 100 · 500',
  },
  {
    id: 'manrope',
    name: 'Manrope',
    tag: 'Современный',
    family: "'Manrope', system-ui, sans-serif",
    sample: 'Своя Игра · 100 · 500',
  },
  {
    id: 'montserrat',
    name: 'Montserrat',
    tag: 'Геометричный',
    family: "'Montserrat', system-ui, sans-serif",
    sample: 'Своя Игра · 100 · 500',
  },
];

export const M3_SEEDS: Array<{
  id: M3Seed;
  label: string;
  swatches: [string, string, string];
}> = [
  { id: 'lavender', label: 'Фиалка', swatches: ['#d0bcff', '#4f378b', '#efb8c8'] },
  { id: 'cobalt', label: 'Кобальт', swatches: ['#aac7ff', '#284777', '#ddbce0'] },
  { id: 'mint', label: 'Мята', swatches: ['#83d5c5', '#005047', '#adcbe3'] },
  { id: 'coral', label: 'Коралл', swatches: ['#ffb4a4', '#733427', '#dbc68d'] },
];

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  themeMode: M3Mode;
  themeSeed: M3Seed;
  themeFont: M3Font;
  onSelectMode: (mode: M3Mode) => void;
  onSelectSeed: (seed: M3Seed) => void;
  onSelectFont: (font: M3Font) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  themeMode,
  themeSeed,
  themeFont,
  onSelectMode,
  onSelectSeed,
  onSelectFont,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="m3-dialog-scrim"
      role="dialog"
      aria-modal="true"
      aria-label="Настройки оформления"
      onClick={onClose}
    >
      <div className="m3-dialog" onClick={(e) => e.stopPropagation()}>
        <header className="m3-dialog-head">
          <div>
            <h2 className="m3-dialog-title">Настройки</h2>
            <p className="m3-dialog-sub">Шрифт, цветовая палитра и тема интерфейса</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Закрыть настройки"
            title="Закрыть"
          >
            <IconClose size={20} />
          </button>
        </header>

        <div className="m3-dialog-body">
          {/* Font Picker — visual preview cards, NOT a native <select> */}
          <section className="m3-setting-group">
            <div className="m3-setting-label">
              <IconType size={18} />
              <span>Шрифт</span>
            </div>

            <div className="m3-font-grid" role="radiogroup" aria-label="Выбор шрифта">
              {M3_FONTS.map((font) => {
                const isSelected = font.id === themeFont;
                return (
                  <button
                    key={font.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`m3-font-card ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => onSelectFont(font.id)}
                  >
                    <div className="m3-font-card-top">
                      <span
                        className="m3-font-card-name"
                        style={{ fontFamily: font.family }}
                      >
                        {font.name}
                      </span>
                      {isSelected ? (
                        <span className="m3-check-badge" aria-hidden="true">
                          <IconCheck size={14} />
                        </span>
                      ) : (
                        <span className="m3-font-card-tag">{font.tag}</span>
                      )}
                    </div>
                    <div
                      className="m3-font-card-preview"
                      style={{ fontFamily: font.family }}
                    >
                      {font.sample}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Palette Picker */}
          <section className="m3-setting-group">
            <div className="m3-setting-label">
              <IconPalette size={18} />
              <span>Цветовая палитра</span>
            </div>

            <div className="m3-palette-grid" role="radiogroup" aria-label="Выбор палитры">
              {M3_SEEDS.map((seed) => {
                const isSelected = seed.id === themeSeed;
                return (
                  <button
                    key={seed.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`m3-palette-card ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => onSelectSeed(seed.id)}
                  >
                    <span className="m3-swatch-trio" aria-hidden="true">
                      <span className="m3-swatch-main" style={{ backgroundColor: seed.swatches[0] }} />
                      <span className="m3-swatch-half-top" style={{ backgroundColor: seed.swatches[1] }} />
                      <span className="m3-swatch-half-bot" style={{ backgroundColor: seed.swatches[2] }} />
                    </span>
                    <span className="m3-palette-label">{seed.label}</span>
                    {isSelected && (
                      <span className="m3-check-badge" aria-hidden="true">
                        <IconCheck size={14} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Theme Mode */}
          <section className="m3-setting-group m3-setting-row">
            <div className="m3-setting-label">
              {themeMode === 'dark' ? <IconMoon size={18} /> : <IconSun size={18} />}
              <span>Тема</span>
            </div>

            <div className="segmented" role="radiogroup" aria-label="Светлая или тёмная тема">
              <button
                type="button"
                role="radio"
                aria-checked={themeMode === 'dark'}
                className={`seg-btn ${themeMode === 'dark' ? 'is-active' : ''}`}
                onClick={() => onSelectMode('dark')}
              >
                <IconMoon size={16} />
                <span>Тёмная</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={themeMode === 'light'}
                className={`seg-btn ${themeMode === 'light' ? 'is-active' : ''}`}
                onClick={() => onSelectMode('light')}
              >
                <IconSun size={16} />
                <span>Светлая</span>
              </button>
            </div>
          </section>
        </div>

        <footer className="m3-dialog-foot">
          <button type="button" className="btn btn-accent" onClick={onClose}>
            Готово
          </button>
        </footer>
      </div>
    </div>
  );
};
