import React, { useEffect, useRef, useState } from 'react';
import type { GamePack, GamePhase, Team } from '../types/game';
import type { M3Mode } from './SettingsModal';
import {
  IconExitFullscreen,
  IconFullscreen,
  IconHome,
  IconMenu,
  IconMoon,
  IconRestart,
  IconSettings,
  IconSun,
  IconTrophy,
  IconUndo,
} from './Icons';
import { M3Shape } from './M3Shapes';

interface TopBarProps {
  pack: GamePack;
  phase: GamePhase;
  currentRoundIndex: number;
  activeTeam: Team | null;
  canUndo: boolean;
  themeMode: M3Mode;
  onToggleMode: () => void;
  onOpenSettings: () => void;
  onSelectRound: (roundIndex: number) => void;
  onStartFinal: () => void;
  onUndo: () => void;
  onGoToLobby: () => void;
  onGoToPodium: () => void;
  onResetGame: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  pack,
  phase,
  currentRoundIndex,
  activeTeam,
  canUndo,
  themeMode,
  onToggleMode,
  onOpenSettings,
  onSelectRound,
  onStartFinal,
  onUndo,
  onGoToLobby,
  onGoToPodium,
  onResetGame,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const rightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (rightRef.current && !rightRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [menuOpen]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  const hasFinal = Boolean(pack.finalRound && pack.finalRound.themes.length > 0);

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <button
          type="button"
          className="brand-btn"
          onClick={onGoToLobby}
          title="Вернуться в лобби"
        >
          <M3Shape name="clover" size={32} fill="var(--accent)" spin="cw" />
          <span>{pack.title}</span>
        </button>

        <nav className="segmented" aria-label="Раунды игры">
          {pack.rounds.map((round, idx) => (
            <button
              key={round.id}
              type="button"
              className={`seg-btn ${phase === 'board' && currentRoundIndex === idx ? 'is-active' : ''}`}
              onClick={() => onSelectRound(idx)}
            >
              {round.title}
            </button>
          ))}
          {hasFinal && (
            <button
              type="button"
              className={`seg-btn ${phase === 'final' ? 'is-active' : ''}`}
              onClick={onStartFinal}
            >
              {pack.finalRound?.title ?? 'Финал'}
            </button>
          )}
        </nav>

        {phase === 'board' && activeTeam && (
          <div className="turn-indicator">
            <span className="turn-dot" />
            <span>
              Ход: <strong>{activeTeam.name}</strong>
            </span>
          </div>
        )}
      </div>

      <div className="top-bar-right" ref={rightRef}>
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          title="Настройки шрифта и темы"
          aria-label="Настройки"
        >
          <IconSettings size={20} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleMode}
          title={themeMode === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          aria-label={themeMode === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
        >
          {themeMode === 'dark' ? <IconSun size={20} /> : <IconMoon size={20} />}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onUndo}
          disabled={!canUndo}
          title="Отменить последнее действие"
          aria-label="Отменить последнее действие"
        >
          <IconUndo size={20} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Выйти из полного экрана' : 'Во весь экран'}
          aria-label={isFullscreen ? 'Выйти из полного экрана' : 'Во весь экран'}
        >
          {isFullscreen ? <IconExitFullscreen size={20} /> : <IconFullscreen size={20} />}
        </button>

        <button
          type="button"
          className={`icon-btn ${menuOpen ? 'is-active' : ''}`}
          onClick={() => setMenuOpen((o) => !o)}
          title="Меню ведущего"
          aria-label="Меню ведущего"
        >
          <IconMenu size={20} />
        </button>

        {menuOpen && (
          <div className="menu-popover" role="menu">
            <button
              type="button"
              className="menu-row"
              onClick={() => {
                setMenuOpen(false);
                onGoToLobby();
              }}
            >
              <IconHome size={16} />
              <span>Команды и предметы</span>
            </button>
            <button
              type="button"
              className="menu-row"
              onClick={() => {
                setMenuOpen(false);
                onGoToPodium();
              }}
            >
              <IconTrophy size={16} />
              <span>Итоги игры</span>
            </button>
            <button
              type="button"
              className="menu-row is-danger"
              onClick={() => {
                setMenuOpen(false);
                onResetGame();
              }}
            >
              <IconRestart size={16} />
              <span>Сбросить очки и поле</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
