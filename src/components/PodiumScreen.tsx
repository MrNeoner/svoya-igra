import React from 'react';
import type { Team } from '../types/game';
import { AnimatedNumber } from './AnimatedNumber';
import { IconCrown, IconHome, IconRestart } from './Icons';

interface PodiumScreenProps {
  packTitle: string;
  teams: Team[];
  onPlayAgain: () => void;
  onGoToLobby: () => void;
}

export const PodiumScreen: React.FC<PodiumScreenProps> = ({
  packTitle,
  teams,
  onPlayAgain,
  onGoToLobby,
}) => {
  const sorted = [...teams].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);

  return (
    <div className="results-page">
      <div className="results-container">
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
            Итоги · {packTitle}
          </div>
          <h1 className="lobby-title">Победитель — {sorted[0]?.name}</h1>
        </div>

        <div className="results-list">
          {sorted.map((team, idx) => (
            <div key={team.id} className={`result-row ${idx === 0 ? 'is-first' : ''}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span
                  className="tabular"
                  style={{
                    width: 28,
                    fontSize: 16,
                    fontWeight: 500,
                    color: idx === 0 ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                >
                  {idx + 1}
                </span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 500 }}>
                    <span>{team.name}</span>
                    {idx === 0 && (
                      <span style={{ color: 'var(--accent)', display: 'inline-flex' }}>
                        <IconCrown size={16} />
                      </span>
                    )}
                  </div>
                  <div className="tabular" style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    Верных ответов: {team.correctCount}
                  </div>
                </div>
              </div>

              <div className="tabular" style={{ fontSize: 24, fontWeight: 500 }}>
                <AnimatedNumber value={team.score} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={onGoToLobby}>
            <IconHome size={16} />
            <span>В лобби</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={onPlayAgain}>
            <IconRestart size={16} />
            <span>Сыграть ещё раз</span>
          </button>
        </div>
      </div>
    </div>
  );
};
