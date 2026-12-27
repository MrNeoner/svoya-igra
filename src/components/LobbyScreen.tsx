import React from 'react';
import type { GamePack, Team } from '../types/game';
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
  onSelectPack: (packId: string) => void;
  teams: Team[];
  hasInProgressGame: boolean;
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
    title: 'Таймер',
    text: 'На все вопросы — 30 секунд. В геометрии на расчётные задачи даётся 1 минута.',
  },
  {
    num: '3',
    title: 'Спецвопросы',
    text: 'На поле спрятаны «Кот в мешке», «Аукцион» и «Вопрос ×2» — за ×2 штраф за ошибку равен нулю.',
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
        <header className="lobby-header">
          <div className="lobby-masthead">
            <h1 className="lobby-title">
              {selectedPackId === availablePacks[0]?.id ? 'Тест' : pack.title}
            </h1>
            <div className="lobby-meta-line tabular">
              <span className="lobby-meta-chip">{stats.categories} тем</span>
              <span className="lobby-meta-chip">{stats.questions} вопросов</span>
              {stats.hasFinal && <span className="lobby-meta-chip is-accent">Финал</span>}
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
            <h2 className="section-title">Выбор предмета</h2>
            <p className="section-hint">
              Прогресс сохраняется отдельно для каждого предмета
            </p>
          </div>

          <div className="subject-grid">
            {availablePacks.map((entry) => {
              const isSelected = entry.id === selectedPackId;
              return (
                <button
                  key={entry.id}
                  type="button"
                  className={`subject-card ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectPack(entry.id)}
                >
                  <span className="subject-card-title">{entry.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lobby-section">
          <div className="lobby-section-head">
            <h2 className="section-title">Команды ({teams.length})</h2>

            {teams.length < 6 && (
              <button type="button" className="btn btn-secondary" onClick={onAddTeam}>
                <IconPlus size={16} />
                <span>Добавить команду</span>
              </button>
            )}
          </div>

          <div className="teams-grid">
            {teams.map((team, idx) => (
              <div key={team.id} className="lobby-team-card">
                <div className="lobby-team-head">
                  <span className="tabular">Команда {idx + 1}</span>
                  {teams.length > 2 && (
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 30, height: 30 }}
                      onClick={() => onRemoveTeam(team.id)}
                      aria-label={`Удалить ${team.name}`}
                      title="Удалить команду"
                    >
                      <IconTrash size={14} />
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
          <div className="lobby-timer-spec">
            <IconTimer size={17} />
            <span>30 с на вопрос · 60 с на задачи по геометрии</span>
          </div>

          <div className="lobby-footer-actions">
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
