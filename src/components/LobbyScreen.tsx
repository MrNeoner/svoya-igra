import React from 'react';
import type { GamePack, GameSettings, Team } from '../types/game';
import { countPackStats } from '../engine/packLoader';
import {
  IconAlert,
  IconPlay,
  IconPlus,
  IconTimer,
  IconTrash,
} from './Icons';

interface LobbyScreenProps {
  pack: GamePack;
  packWarning: string | null;
  teams: Team[];
  settings: GameSettings;
  hasInProgressGame: boolean;
  onRenameTeam: (teamId: string, name: string) => void;
  onAddTeam: () => void;
  onRemoveTeam: (teamId: string) => void;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
  onStartGame: () => void;
  onContinueGame: () => void;
}

const TIMER_OPTIONS = [
  { value: 15, label: '15 с' },
  { value: 30, label: '30 с' },
  { value: 45, label: '45 с' },
  { value: 0, label: 'Без таймера' },
];

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  pack,
  packWarning,
  teams,
  settings,
  hasInProgressGame,
  onRenameTeam,
  onAddTeam,
  onRemoveTeam,
  onUpdateSettings,
  onStartGame,
  onContinueGame,
}) => {
  const stats = countPackStats(pack);

  return (
    <div className="lobby-page">
      <div className="lobby-container">
        <header className="lobby-header">
          <div>
            <h1 className="lobby-title">{pack.title}</h1>
            {pack.subtitle && <p className="lobby-subtitle">{pack.subtitle}</p>}
            <div className="lobby-meta-line tabular">
              <span>Тем: {stats.categories}</span>
              <span>Вопросов: {stats.questions}</span>
              {stats.hasFinal && <span>Финал</span>}
            </div>
          </div>
        </header>

        {packWarning && (
          <div className="notice-bar" role="status">
            <IconAlert size={18} />
            <span>{packWarning}</span>
          </div>
        )}

        <section className="lobby-section">
          <div className="lobby-section-head">
            <div>
              <h2 className="section-title">Команды ({teams.length})</h2>
              <p className="section-hint">
                Команды ходят по порядку. Если команда не знает ответ, вопрос можно передать на перехват
              </p>
            </div>

            {teams.length < 6 && (
              <button type="button" className="btn btn-secondary" onClick={onAddTeam}>
                <IconPlus size={18} />
                <span>Добавить команду</span>
              </button>
            )}
          </div>

          <div className="teams-grid">
            {teams.map((team, idx) => (
              <div key={team.id} className="lobby-team-card">
                <div className="lobby-team-head">
                  <span className="tabular">Ход {idx + 1}</span>
                  {teams.length > 2 && (
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 32, height: 32 }}
                      onClick={() => onRemoveTeam(team.id)}
                      aria-label={`Удалить ${team.name}`}
                      title="Удалить команду"
                    >
                      <IconTrash size={16} />
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  className="text-input"
                  value={team.name}
                  maxLength={28}
                  placeholder={`Команда ${idx + 1}`}
                  aria-label={`Название команды ${idx + 1}`}
                  onChange={(e) => onRenameTeam(team.id, e.target.value)}
                />
              </div>
            ))}
          </div>
        </section>

        <footer className="lobby-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: 'var(--text-secondary)', display: 'inline-flex' }}>
              <IconTimer size={20} />
            </span>
            <div className="segmented" role="group" aria-label="Таймер вопроса">
              {TIMER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`seg-btn tabular ${settings.timerSeconds === opt.value ? 'is-active' : ''}`}
                  onClick={() => onUpdateSettings({ timerSeconds: opt.value })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {hasInProgressGame && (
              <button type="button" className="btn btn-secondary" onClick={onContinueGame}>
                <span>Продолжить</span>
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={onStartGame}>
              <IconPlay size={16} />
              <span>{hasInProgressGame ? 'Начать заново' : 'Начать игру'}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
