import React, { useState } from 'react';
import type { Round } from '../types/game';
import { IconPlay } from './Icons';
import { M3_SHAPE_SEQUENCE, M3Shape } from './M3Shapes';

interface GameBoardProps {
  round: Round;
  roundIndex: number;
  totalRounds: number;
  hasFinal: boolean;
  playedQuestionIds: string[];
  activeQuestionId: string | null;
  onOpenQuestion: (categoryIndex: number, questionIndex: number) => void;
  onToggleQuestionPlayed: (questionId: string) => void;
  onNextStage: () => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  round,
  roundIndex,
  totalRounds,
  hasFinal,
  playedQuestionIds,
  activeQuestionId,
  onOpenQuestion,
  onToggleQuestionPlayed,
  onNextStage,
}) => {
  const [dismissedRound, setDismissedRound] = useState<string | null>(null);

  const maxColumns = Math.max(1, ...round.categories.map((c) => c.questions.length));
  const rowCount = round.categories.length;

  const allQuestions = round.categories.flatMap((c) => c.questions);
  const isRoundComplete =
    allQuestions.length > 0 && allQuestions.every((q) => playedQuestionIds.includes(q.id));

  const showComplete = isRoundComplete && !activeQuestionId && dismissedRound !== round.id;

  const nextLabel =
    roundIndex + 1 < totalRounds
      ? `Раунд ${roundIndex + 2}`
      : hasFinal
        ? 'Перейти к финалу'
        : 'Подвести итоги';

  return (
    <main className="board-wrapper">
      <div
        className="board-grid"
        style={{ gridTemplateRows: `repeat(${rowCount}, minmax(0, 1fr))` }}
      >
        {round.categories.map((category, cIdx) => (
          <div
            key={category.id}
            className="board-row"
            style={{
              gridTemplateColumns: `minmax(200px, 1.5fr) repeat(${maxColumns}, minmax(0, 1fr))`,
            }}
          >
            <div className="category-cell" title={category.title}>
              <M3Shape
                name={M3_SHAPE_SEQUENCE[cIdx % M3_SHAPE_SEQUENCE.length]}
                size={38}
                fill={cIdx % 3 === 0 ? 'var(--primary-c)' : cIdx % 3 === 1 ? 'var(--tertiary-c)' : 'var(--secondary-c)'}
                spin={cIdx % 2 === 0 ? 'cw' : 'ccw'}
              />
              <span>{category.title}</span>
            </div>

            {category.questions.map((question, qIdx) => {
              const isPlayed = playedQuestionIds.includes(question.id);
              return (
                <button
                  key={question.id}
                  type="button"
                  data-value={question.value}
                  className={`tile-btn tabular ${isPlayed ? 'is-played' : ''}`}
                  title={
                    isPlayed
                      ? 'Вопрос сыгран (Shift + клик — вернуть)'
                      : `${category.title} — ${question.value}`
                  }
                  onClick={(e) => {
                    if (isPlayed) {
                      if (e.shiftKey) {
                        onToggleQuestionPlayed(question.id);
                      }
                      return;
                    }
                    onOpenQuestion(cIdx, qIdx);
                  }}
                >
                  {isPlayed ? '—' : question.value}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {showComplete && (
        <div className="round-done-overlay">
          <div className="round-done-card">
            <div style={{ fontSize: 20, fontWeight: 500 }}>{round.title} завершён</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Все вопросы этого раунда открыты
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDismissedRound(round.id)}
              >
                Остаться
              </button>
              <button type="button" className="btn btn-accent" onClick={onNextStage}>
                <IconPlay size={16} />
                <span>{nextLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
