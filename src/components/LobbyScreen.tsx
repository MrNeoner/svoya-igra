import React from 'react';
import type { GamePack, GameSettings, Team } from '../types/game';
import type { SubjectPackEntry } from '../data/subjectPacks';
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
  availablePacks: SubjectPackEntry[];
  selectedPackId: string;
  progressByPackId: Record<string, boolean>;
  onSelectPack: (packId: string) => void;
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

const GAME_RULES = [
  {
    num: '1',
    title: 'Ход и перехват',
    text: 'Команды выбирают вопросы по очереди. Нажали «Не знают» — остальные могут перехватить без штрафа.',
  },
  {
    num: '2',
    title: 'Очки и таймер',
    text: 'Верный ответ приносит номинал вопроса, неверный — списывает его. Время на ответ задаётся ниже.',
  },
  {
    num: '3',
    title: 'Спецвопросы',
    text: 'На поле спрятаны «Кот в мешке», «Аукцион» и «Вопрос ×2» — за ×2 штраф за ошибку равен нулю.',
  },
  {
    num: '4',
    title: 'Финал',
    text: 'Из 5 тем команды убирают 3, колесо выбирает решающую. Дальше — ставки и 4 варианта ответа A–D.',
  },
];

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  pack,
  packWarning,
  availablePacks,
  selectedPackId,
  progressByPackId,
  onSelectPack,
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
              <span className="lobby-meta-pill">Тем: {stats.categories}</span>
              <span className="lobby-meta-pill">Вопросов: {stats.questions}</span>
              {stats.hasFinal && <span className="lobby-meta-pill is-gold">Финал</span>}
            </div>
          </div>
        </header>

        {packWarning && (
          <div className="notice-bar" role="status">
            <IconAlert size={18} />
            <span>{packWarning}</span>
          </div>
        )}

        <section className="lobby-section" aria-label="Выбор предмета">
          <div className="lobby-section-head">
            <div>
              <h2 className="section-title">Выбор предмета</h2>
              <p className="section-hint">
                Основной пак или предметы 9 класса до конца II четверти — прогресс сохраняется отдельно
              </p>
            </div>
          </div>

          <div className="subject-grid">
            {availablePacks.map((entry) => {
              const isSelected = entry.id === selectedPackId;
              const inProgress = Boolean(progressByPackId[entry.id]);
              return (
                <button
                  key={entry.id}
                  type="button"
                  className={`subject-card ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectPack(entry.id)}
                >
                  <div className="subject-card-top">
                    <span className="subject-card-badge">{entry.badge}</span>
                    {inProgress && (
                      <span className="subject-card-dot" title="Есть сохранённая игра" />
                    )}
                  </div>
                  <div className="subject-card-title">{entry.shortTitle}</div>
                  <div className="subject-card-hint">{entry.accentHint}</div>
                </button>
              );
            })}
          </div>
        </section>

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

        <section className="lobby-section" aria-label="Правила игры">
          <div className="lobby-section-head">
            <h2 className="section-title">Правила игры</h2>
            <div className="rules-keys-hint">
              <span><kbd className="keycap">Пробел</kbd> пауза</span>
              <span><kbd className="keycap">Enter</kbd> ответ</span>
              <span><kbd className="keycap">1–6</kbd> команда</span>
              <span><kbd className="keycap">Esc</kbd> закрыть</span>
            </div>
          </div>

          <div className="rules-grid">
            {GAME_RULES.map((rule) => (
              <div key={rule.num} className="rules-card">
                <div className="rules-card-step">
                  <span className="rules-card-num tabular">{rule.num}</span>
                  <span>{rule.title}</span>
                </div>
                <p className="rules-card-text">{rule.text}</p>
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
            <button type="button" className="btn btn-accent" onClick={onStartGame}>
              <IconPlay size={16} />
              <span>{hasInProgressGame ? 'Начать заново' : 'Начать игру'}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
