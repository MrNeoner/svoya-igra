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
    num: '01',
    title: 'Ход и перехват',
    text: 'Команды выбирают вопросы по очереди. После неверного ответа остальные могут перехватить.',
  },
  {
    num: '02',
    title: 'Таймер',
    text: 'На все вопросы — 30 секунд. В геометрии на расчётные задачи даётся 1 минута.',
  },
  {
    num: '03',
    title: 'Спецвопросы',
    text: 'На поле спрятаны «Кот в мешке», «Аукцион» и «Вопрос ×2» — за ×2 штраф за ошибку равен нулю.',
  },
  {
    num: '04',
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
            <div className="lobby-eyebrow mono">
              <span className="status-sq" />
              <span>СВОЯ ИГРА // 9 КЛАСС</span>
            </div>
            <h1 className="lobby-title">
              {selectedPackId === availablePacks[0]?.id ? 'Тест' : pack.title}
            </h1>
          </div>

          <div className="lobby-meta-line tabular mono">
            <span className="lobby-meta-cell">
              <span className="lobby-meta-k">ТЕМ</span>
              <span className="lobby-meta-v">{String(stats.categories).padStart(2, '0')}</span>
            </span>
            <span className="lobby-meta-cell">
              <span className="lobby-meta-k">ВОПРОСОВ</span>
              <span className="lobby-meta-v">{String(stats.questions).padStart(2, '0')}</span>
            </span>
            {stats.hasFinal && (
              <span className="lobby-meta-cell is-accent">
                <span className="lobby-meta-k">РАУНД</span>
                <span className="lobby-meta-v">ФИНАЛ</span>
              </span>
            )}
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
            <h2 className="section-title mono">01 / ВЫБОР ПРЕДМЕТА</h2>
            <p className="section-hint">
              Прогресс сохраняется отдельно для каждого предмета
            </p>
          </div>

          <div className="subject-grid">
            {availablePacks.map((entry, idx) => {
              const isSelected = entry.id === selectedPackId;
              return (
                <button
                  key={entry.id}
                  type="button"
                  className={`subject-card ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectPack(entry.id)}
                >
                  <span className="subject-card-index mono">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="subject-card-title">{entry.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lobby-section">
          <div className="lobby-section-head">
            <h2 className="section-title mono">
              02 / КОМАНДЫ ({String(teams.length).padStart(2, '0')})
            </h2>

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
                  <span className="mono tabular">T—{String(idx + 1).padStart(2, '0')}</span>
                  {teams.length > 2 && (
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 28, height: 28 }}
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
            <h2 className="section-title mono">03 / ПРАВИЛА</h2>
            <div className="rules-keys-hint mono">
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
                  <span className="rules-card-num mono tabular">{rule.num}</span>
                  <span>{rule.title}</span>
                </div>
                <p className="rules-card-text">{rule.text}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="lobby-footer">
          <div className="lobby-timer-spec mono">
            <IconTimer size={16} />
            <span>30 СЕК · ГЕОМЕТРИЯ ЗАДАЧИ 60 СЕК</span>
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
