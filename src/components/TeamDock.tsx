import React, { useEffect, useState } from 'react';
import type { ScoreDelta, Team } from '../types/game';
import { AnimatedNumber } from './AnimatedNumber';
import { IconCrown, IconMinus, IconPlus } from './Icons';
import { M3_SHAPE_SEQUENCE, M3Shape } from './M3Shapes';

interface TeamDockProps {
  teams: Team[];
  activeTeamId: string;
  lastDelta: ScoreDelta | null;
  onSelectActiveTeam: (teamId: string) => void;
  onAdjustScore: (teamId: string, delta: number) => void;
  onSetExactScore: (teamId: string, score: number) => void;
}

export const TeamDock: React.FC<TeamDockProps> = ({
  teams,
  activeTeamId,
  lastDelta,
  onSelectActiveTeam,
  onAdjustScore,
  onSetExactScore,
}) => {
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [draftScore, setDraftScore] = useState('');
  const [visibleDelta, setVisibleDelta] = useState<ScoreDelta | null>(null);

  useEffect(() => {
    if (!lastDelta) {
      setVisibleDelta(null);
      return;
    }
    setVisibleDelta(lastDelta);
    const id = window.setTimeout(() => {
      setVisibleDelta((curr) => (curr?.id === lastDelta.id ? null : curr));
    }, 1600);
    return () => window.clearTimeout(id);
  }, [lastDelta]);

  const topScore = Math.max(...teams.map((t) => t.score));
  const hasLeader = topScore > 0;
  const activeIdx = teams.findIndex((t) => t.id === activeTeamId);
  const nextTurnId =
    teams.length > 1 && activeIdx >= 0 ? teams[(activeIdx + 1) % teams.length].id : null;

  const beginEdit = (e: React.MouseEvent, team: Team) => {
    e.stopPropagation();
    setEditingTeamId(team.id);
    setDraftScore(String(team.score));
  };

  const commitEdit = (teamId: string) => {
    const parsed = Number(draftScore);
    if (draftScore.trim() !== '' && Number.isFinite(parsed)) {
      onSetExactScore(teamId, parsed);
    }
    setEditingTeamId(null);
  };

  return (
    <section
      className="team-dock"
      style={{ gridTemplateColumns: `repeat(${teams.length}, minmax(0, 1fr))` }}
      aria-label="Счёт команд"
    >
      {teams.map((team, idx) => {
        const isTurn = team.id === activeTeamId;
        const isNext = !isTurn && team.id === nextTurnId;
        const isLeader = hasLeader && team.score === topScore;
        const delta = visibleDelta && visibleDelta.teamId === team.id ? visibleDelta : null;
        const shapeName = M3_SHAPE_SEQUENCE[(idx + 1) % M3_SHAPE_SEQUENCE.length];

        return (
          <div
            key={team.id}
            className={`team-card ${isTurn ? 'is-turn' : ''}`}
            onClick={() => onSelectActiveTeam(team.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectActiveTeam(team.id);
              }
            }}
          >
            {delta && (
              <span
                key={delta.id}
                className={`delta-tag tabular ${delta.amount >= 0 ? 'is-plus' : 'is-minus'}`}
              >
                {delta.amount >= 0 ? `+${delta.amount}` : delta.amount}
              </span>
            )}

            <div className="team-card-left">
              <M3Shape
                name={shapeName}
                size={44}
                fill={isTurn ? 'var(--accent)' : 'var(--tertiary-c)'}
                spin={idx % 2 === 0 ? 'cw' : 'ccw'}
              />
              <div className="team-card-info">
                <div className="team-name-row">
                  <span className="team-name">{team.name}</span>
                  {isLeader && (
                    <span style={{ color: isTurn ? 'var(--on-primary-c)' : 'var(--accent)', display: 'inline-flex', flexShrink: 0 }} title="Лидер">
                      <IconCrown size={16} />
                    </span>
                  )}
                </div>
                <span className="team-meta tabular">
                  {isTurn
                    ? 'Сейчас ходит'
                    : isNext
                      ? `Далее · Верных: ${team.correctCount}`
                      : `Верных: ${team.correctCount}`}
                </span>
              </div>
            </div>

            <div className="team-card-right">
              <div className="team-adj-group">
                <button
                  type="button"
                  className="adj-btn"
                  title="Убавить 100"
                  aria-label={`Убавить 100 у ${team.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAdjustScore(team.id, -100);
                  }}
                >
                  <IconMinus size={14} />
                </button>
                <button
                  type="button"
                  className="adj-btn"
                  title="Прибавить 100"
                  aria-label={`Прибавить 100 для ${team.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAdjustScore(team.id, 100);
                  }}
                >
                  <IconPlus size={14} />
                </button>
              </div>

              {editingTeamId === team.id ? (
                <input
                  type="number"
                  className="score-input tabular"
                  value={draftScore}
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setDraftScore(e.target.value)}
                  onBlur={() => commitEdit(team.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitEdit(team.id);
                    if (e.key === 'Escape') setEditingTeamId(null);
                  }}
                />
              ) : (
                <button
                  type="button"
                  className={`team-score-btn tabular ${team.score < 0 ? 'is-negative' : ''}`}
                  title="Нажмите, чтобы изменить счёт вручную"
                  onClick={(e) => beginEdit(e, team)}
                >
                  <AnimatedNumber value={team.score} />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
};
