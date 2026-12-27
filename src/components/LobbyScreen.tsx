import React from 'react';
import type { GamePack, Team } from '../types/game';
import type { SubjectPackEntry } from '../data/subjectPacks';
import { countPackStats } from '../engine/packLoader';
import type { M3Mode } from './SettingsModal';
import {
  IconAlert,
  IconMoon,
  IconPlay,
  IconPlus,
  IconSettings,
  IconSun,
  IconTimer,
  IconTrash,
} from './Icons';
import { M3_SHAPE_SEQUENCE, M3Shape } from './M3Shapes';

interface LobbyScreenProps {
  pack: GamePack;
  packWarning: string | null;
  availablePacks: SubjectPackEntry[];
  selectedPackId: string;
  onSelectPack: (packId: string) => void;
  teams: Team[];
  hasInProgressGame: boolean;
  themeMode: M3Mode;
  onToggleMode: () => void;
  onOpenSettings: () => void;
  onRenameTeam: (teamId: string, name: string) => void;
  onAddTeam: () => void;
  onRemoveTeam: (teamId: string) => void;
  onStartGame: () => void;
  onContinueGame: () => void;
}

const GAME_RULES = [
  {
    num: '1',
    title: 'Ход и перехват',
    text: 'Команды выбирают вопросы по очереди. После неверного ответа остальные могут перехватить.',
  },
  {
    num: '2',
    title: 'Очки и таймер',
    text: 'На все вопросы — 30 секунд. В геометрии на расчётные задачи даётся 1 минута.',
  },
  {
    num: '3',
    title: 'Спецсобытия',
    text: 'На поле спрятаны «Кот в мешке», «Аукцион», «Блиц», «Счастливый билет» и «Риск 50/50».',
  },
  {
    num: '4',
    title: 'Финал',
    text: 'В финале участвуют команды с плюсовым балансом. После отметок всех ответов сразу откроются итоги.',
  },
];

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  pack,
  packWarning,
  availablePacks,
  selectedPackId,
  onSelectPack,
  teams,
  hasInProgressGame,
  themeMode,
  onToggleMode,
  onOpenSettings,
  onRenameTeam,
  onAddTeam,
  onRemoveTeam,
  onStartGame,
  onContinueGame,
}) => {
  const stats = countPackStats(pack);

  return (
    <div className="lobby-page">
      <div className="lobby-container">
        <header className="lobby-m3-topbar">
          <div className="lobby-brand-row">
            <M3Shape name="clover" size={40} fill="var(--accent)" spin="cw" />
            <h1 className="lobby-brand-title">
              {selectedPackId === availablePacks[0]?.id ? 'Своя Игра · Мемы' : pack.title}
            </h1>
            <div className="lobby-meta-group">
              <span className="lobby-meta-pill tabular">Тем: {stats.categories}</span>
              <span className="lobby-meta-pill tabular">Вопросов: {stats.questions}</span>
              {stats.hasFinal && <span className="lobby-meta-pill is-gold">Финал</span>}
            </div>
          </div>

          <div className="m3-theme-controls">
            <button
              type="button"
              className="btn btn-tonal m3-settings-trigger"
              onClick={onOpenSettings}
              aria-label="Открыть настройки"
            >
              <IconSettings size={18} />
              <span>Настройки</span>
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
                Выберите игру — прогресс сохраняется отдельно для каждого предмета
              </p>
            </div>
          </div>

          <div className="subject-grid">
            {availablePacks.map((entry, idx) => {
              const isSelected = entry.id === selectedPackId;
              const shape = M3_SHAPE_SEQUENCE[idx % M3_SHAPE_SEQUENCE.length];
              return (
                <button
                  key={entry.id}
                  type="button"
                  className={`subject-card ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectPack(entry.id)}
                >
                  <M3Shape
                    name={shape}
                    size={38}
                    fill={isSelected ? 'var(--accent)' : 'var(--tertiary-c)'}
                    spin={idx % 2 === 0 ? 'cw' : 'ccw'}
                  />
                  <span className="subject-card-title">{entry.shortTitle}</span>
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
                Команды ходят по порядку. После неверного ответа вопрос переходит на перехват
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
                      style={{ width: 34, height: 34 }}
                      onClick={() => onRemoveTeam(team.id)}
                      aria-label={`Удалить ${team.name}`}
                      title="Удалить команду"
                    >
                      <IconTrash size={16} />
                    </button>
                  )}
                </div>

                <div className="lobby-team-input-row">
                  <M3Shape
                    name={M3_SHAPE_SEQUENCE[(idx + 1) % M3_SHAPE_SEQUENCE.length]}
                    size={42}
                    fill={idx === 0 ? 'var(--primary-c)' : idx === 1 ? 'var(--tertiary-c)' : 'var(--secondary-c)'}
                    spin={idx % 2 === 0 ? 'cw' : 'ccw'}
                  />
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
          <div className="lobby-timer-note">
            <IconTimer size={20} />
            <span>Таймер: 30 с на вопрос · 60 с на задачи по геометрии</span>
          </div>

          <div className="lobby-cta-group">
            {hasInProgressGame && (
              <button type="button" className="btn btn-secondary btn-lg" onClick={onContinueGame}>
                <span>Продолжить</span>
              </button>
            )}
            <button type="button" className="btn btn-accent btn-lg" onClick={onStartGame}>
              <IconPlay size={18} />
              <span>{hasInProgressGame ? 'Начать заново' : 'Начать игру'}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
