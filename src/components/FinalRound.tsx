import React, { useEffect, useState } from 'react';
import type { FinalRoundConfig, FinalRoundState, FinalTheme, Team } from '../types/game';
import { getFinalEligibleTeams, getFinalWagerBounds } from '../engine/gameReducer';
import { getQuestionTimerSeconds } from '../engine/questionTimer';
import { CustomSlider } from './CustomSlider';
import { FinalWheel } from './FinalWheel';
import { MediaView } from './MediaView';
import { FormattedPrompt } from './FormattedPrompt';
import {
  IconCheck,
  IconClose,
  IconEye,
  IconPause,
  IconPlay,
  IconTimer,
  IconTrophy,
} from './Icons';

interface FinalRoundProps {
  packId: string;
  config: FinalRoundConfig;
  finalState: FinalRoundState;
  teams: Team[];
  onEliminateTheme: (themeId: string) => void;
  onSelectWheelTheme: (themeId: string) => void;
  onSetWager: (teamId: string, wager: number) => void;
  onLockWagers: () => void;
  onBackToWagers: () => void;
  onRevealAnswer: () => void;
  onJudgeTeam: (teamId: string, result: 'correct' | 'wrong') => void;
  onFinishFinal: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const FinalRound: React.FC<FinalRoundProps> = ({
  packId,
  config,
  finalState,
  teams,
  onEliminateTheme,
  onSelectWheelTheme,
  onSetWager,
  onLockWagers,
  onBackToWagers,
  onRevealAnswer,
  onJudgeTeam,
  onFinishFinal,
}) => {
  const remainingThemes = config.themes.filter(
    (t) => !finalState.eliminatedThemeIds.includes(t.id),
  );
  const activeTheme = config.themes.find((t) => t.id === finalState.activeThemeId) ?? remainingThemes[0] ?? config.themes[0];
  const finalTimerSeconds = getQuestionTimerSeconds(packId, activeTheme.prompt);
  const [remaining, setRemaining] = useState(finalTimerSeconds);
  const [paused, setPaused] = useState(false);

  const eligibleTeams = getFinalEligibleTeams(teams);
  const eliminator = teams[finalState.eliminatorTeamIndex % teams.length];

  useEffect(() => {
    if (finalState.step === 'question') {
      setRemaining(finalTimerSeconds);
      setPaused(false);
    }
  }, [finalState.step, finalTimerSeconds]);

  useEffect(() => {
    if (finalState.step !== 'question' || paused || finalState.answerRevealed || remaining <= 0) return;
    const id = window.setInterval(() => setRemaining((p) => Math.max(0, p - 1)), 1000);
    return () => window.clearInterval(id);
  }, [finalState.step, finalState.answerRevealed, paused, remaining]);

  const allJudged =
    eligibleTeams.length > 0 &&
    eligibleTeams.every(
      (t) => finalState.judgements[t.id] === 'correct' || finalState.judgements[t.id] === 'wrong',
    );
  const hasOptions = Boolean(activeTheme.options && activeTheme.options.length >= 2);

  return (
    <main className="final-stage">
      {finalState.step === 'eliminate' && (
        <>
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
            <span className="meta-tag">{config.title} · Уберите 3 лишние темы</span>
            <h2 className="special-heading">Убирает тему: {eliminator.name}</h2>
            <p className="special-text">
              Когда останутся две темы, финальную выберет колесо.
            </p>
          </div>

          <div className="final-themes">
            {config.themes.map((theme) => {
              const eliminated = finalState.eliminatedThemeIds.includes(theme.id);
              return (
                <button
                  key={theme.id}
                  type="button"
                  disabled={eliminated}
                  className={`final-theme-btn ${eliminated ? 'is-eliminated' : ''}`}
                  onClick={() => onEliminateTheme(theme.id)}
                >
                  {theme.title}
                </button>
              );
            })}
          </div>
        </>
      )}

      {finalState.step === 'wheel' && remainingThemes.length >= 2 && (
        <FinalWheel
          themes={[remainingThemes[0] as FinalTheme, remainingThemes[1] as FinalTheme]}
          onConfirmTheme={onSelectWheelTheme}
        />
      )}

      {finalState.step === 'wagers' && (
        <>
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
            <span className="meta-tag is-accent">Финальная тема: {activeTheme.title}</span>
            <h2 className="special-heading">Ставки команд</h2>
            <p className="special-text">
              Команды с балансом 0 или ниже не участвуют в финале и ставки не делают.
            </p>
          </div>

          <div className="wagers-grid">
            {teams.map((team) => {
              const excluded = team.score <= 0;
              if (excluded) {
                return (
                  <div key={team.id} className="wager-card" style={{ opacity: 0.52 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{team.name}</div>
                        <div className="tabular" style={{ fontSize: 12, color: 'var(--negative)', marginTop: 4 }}>
                          Баланс: {team.score}
                        </div>
                      </div>
                      <span className="meta-tag">Выбыла</span>
                    </div>
                    <p className="special-text" style={{ fontSize: 12 }}>
                      Не участвует в финале и не делает ставку
                    </p>
                  </div>
                );
              }
              const bounds = getFinalWagerBounds(team.score);
              const wager = finalState.wagers[team.id] ?? bounds.min;
              return (
                <div key={team.id} className="wager-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{team.name}</div>
                      <div className="tabular" style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                        Счёт: {team.score}
                      </div>
                    </div>
                    <span className="tabular" style={{ fontSize: 22, fontWeight: 500, color: 'var(--accent)' }}>
                      {wager}
                    </span>
                  </div>

                  <CustomSlider
                    min={bounds.min}
                    max={bounds.max}
                    step={bounds.max >= 100 ? 10 : 1}
                    value={wager}
                    ariaLabel={`Ставка команды ${team.name}`}
                    onChange={(val) => onSetWager(team.id, val)}
                  />

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-secondary tabular"
                      style={{ flex: 1, height: 32, padding: '0 8px', fontSize: 12 }}
                      onClick={() => onSetWager(team.id, bounds.min)}
                    >
                      {bounds.min}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ flex: 1, height: 32, padding: '0 8px', fontSize: 12 }}
                      onClick={() => onSetWager(team.id, Math.max(bounds.min, Math.round(bounds.max / 2)))}
                    >
                      50%
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary tabular"
                      style={{ flex: 1, height: 32, padding: '0 8px', fontSize: 12 }}
                      onClick={() => onSetWager(team.id, bounds.max)}
                    >
                      {bounds.max}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button type="button" className="btn btn-primary" onClick={onLockWagers}>
            <IconPlay size={16} />
            <span>Показать финальный вопрос</span>
          </button>
        </>
      )}

      {finalState.step === 'question' && (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ height: 36, padding: '0 12px', fontSize: 12 }}
              onClick={onBackToWagers}
              title="Вернуться к изменению ставок"
            >
              <span>← К ставкам</span>
            </button>
            <span className="meta-tag is-accent">{activeTheme.title}</span>
            <button
              type="button"
              className="btn btn-secondary tabular"
              style={{
                height: 36,
                padding: '0 12px',
                color: remaining <= 5 ? 'var(--negative)' : undefined,
              }}
              onClick={() => setPaused((p) => !p)}
            >
              <IconTimer size={16} />
              <span>{remaining === 0 ? 'Время вышло' : `${remaining} с`}</span>
              {remaining > 0 && (paused ? <IconPlay size={14} /> : <IconPause size={14} />)}
            </button>
          </div>

          {activeTheme.media && (
            <MediaView
              media={activeTheme.media}
              fallbackAlt="Финал"
              stopped={finalState.answerRevealed}
            />
          )}

          {activeTheme.prompt && (
            <FormattedPrompt text={activeTheme.prompt} className="question-prompt" />
          )}

          {hasOptions && (
            <div className="final-options-grid">
              {activeTheme.options!.slice(0, 4).map((opt, idx) => {
                const isCorrect =
                  finalState.answerRevealed && activeTheme.correctOptionIndex === idx;
                const isDimmed =
                  finalState.answerRevealed &&
                  activeTheme.correctOptionIndex !== undefined &&
                  activeTheme.correctOptionIndex !== idx;

                return (
                  <div
                    key={idx}
                    className={`final-option-card ${isCorrect ? 'is-correct' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                  >
                    <span className="final-option-letter">
                      {isCorrect ? <IconCheck size={16} /> : OPTION_LETTERS[idx] ?? idx + 1}
                    </span>
                    <span className="final-option-text">{opt}</span>
                  </div>
                );
              })}
            </div>
          )}

          {!finalState.answerRevealed ? (
            <button type="button" className="btn btn-secondary" onClick={onRevealAnswer}>
              <IconEye size={16} />
              <span>Показать ответ</span>
            </button>
          ) : (
            <>
              {!hasOptions && (
                <div className="answer-card">
                  <div>
                    <div className="answer-label">Ответ</div>
                    <div className="answer-value">{activeTheme.answer}</div>
                  </div>
                </div>
              )}

              {activeTheme.answerMedia && (
                <MediaView media={activeTheme.answerMedia} fallbackAlt="Иллюстрация к ответу" />
              )}

              <div className="wagers-grid">
                {teams.map((team) => {
                  if (team.score <= 0) {
                    return (
                      <div key={team.id} className="wager-card" style={{ gap: 8, opacity: 0.5 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 14, fontWeight: 500 }}>{team.name}</span>
                          <span className="meta-tag">Выбыла</span>
                        </div>
                        <div className="tabular" style={{ fontSize: 12, color: 'var(--negative)' }}>
                          Баланс: {team.score} — не участвует в финале
                        </div>
                      </div>
                    );
                  }
                  const wager = Math.max(0, Number(finalState.wagers[team.id] ?? 0));
                  const result = finalState.judgements[team.id];
                  const projected =
                    result === 'correct'
                      ? team.score + wager
                      : result === 'wrong'
                        ? team.score - wager
                        : team.score;
                  return (
                    <div key={team.id} className="wager-card" style={{ gap: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 14, fontWeight: 500 }}>{team.name}</span>
                        <span className="tabular" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          Ставка: {wager}
                        </span>
                      </div>
                      <div
                        className="tabular"
                        style={{
                          fontSize: 12,
                          color:
                            result === 'correct'
                              ? 'var(--positive)'
                              : result === 'wrong'
                                ? 'var(--negative)'
                                : 'var(--text-muted)',
                        }}
                      >
                        {result === 'correct'
                          ? `${team.score} → ${projected} (+${wager})`
                          : result === 'wrong'
                            ? `${team.score} → ${projected} (−${wager})`
                            : `Счёт: ${team.score} — отметьте ответ`}
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className={`btn ${result === 'wrong' ? 'btn-negative' : 'btn-secondary'}`}
                          style={{ flex: 1, height: 36 }}
                          onClick={() => onJudgeTeam(team.id, 'wrong')}
                        >
                          <IconClose size={15} />
                          <span>Неверно</span>
                        </button>
                        <button
                          type="button"
                          className={`btn ${result === 'correct' ? 'btn-positive' : 'btn-secondary'}`}
                          style={{ flex: 1, height: 36 }}
                          onClick={() => onJudgeTeam(team.id, 'correct')}
                        >
                          <IconCheck size={15} />
                          <span>Верно</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center' }}>
                Как только отметите ответ последней команды — сразу откроется итоговая таблица с баллами
              </div>
              {allJudged && (
                <button
                  type="button"
                  className="btn btn-accent"
                  onClick={onFinishFinal}
                >
                  <IconTrophy size={16} />
                  <span>Подвести итоги</span>
                </button>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
};
