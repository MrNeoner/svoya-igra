import React, { useEffect, useReducer, useState } from 'react';
import type { GamePack } from './types/game';
import { loadPackFromGlobal } from './engine/packLoader';
import { rollSpecials } from './engine/specials';
import {
  createInitialState,
  gameReducer,
  hydrateState,
  serializeState,
} from './engine/gameReducer';
import { fireCorrectConfetti } from './engine/confetti';
import { PinGate } from './components/PinGate';
import { LobbyScreen } from './components/LobbyScreen';
import { TopBar } from './components/TopBar';
import { GameBoard } from './components/GameBoard';
import { TeamDock } from './components/TeamDock';
import { QuestionStage } from './components/QuestionStage';
import { FinalRound } from './components/FinalRound';
import { PodiumScreen } from './components/PodiumScreen';

declare global {
  interface Window {
    SVOYA_IGRA_PACK?: unknown;
  }
}

const STORAGE_STATE_KEY = 'svoya-igra-state-v2';
const SESSION_UNLOCK_KEY = 'svoya-igra-unlocked';
const ACCESS_PIN = '1111';

function loadInitialBoot(): {
  pack: GamePack;
  warning: string | null;
  initialState: ReturnType<typeof createInitialState>;
} {
  const loaded = loadPackFromGlobal(window.SVOYA_IGRA_PACK);
  let saved: ReturnType<typeof hydrateState> = null;
  try {
    saved = hydrateState(window.localStorage.getItem(STORAGE_STATE_KEY), loaded.pack);
  } catch {
    saved = null;
  }

  return {
    pack: loaded.pack,
    warning: loaded.warning,
    initialState: saved ?? createInitialState(loaded.pack, undefined, rollSpecials(loaded.pack)),
  };
}

export const App: React.FC = () => {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [boot] = useState(loadInitialBoot);
  const [pack] = useState<GamePack>(boot.pack);
  const [packWarning] = useState<string | null>(boot.warning);
  const [state, dispatch] = useReducer(gameReducer, boot.initialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STATE_KEY, serializeState(state));
    } catch {
      // Ignore storage restrictions
    }
  }, [state]);

  useEffect(() => {
    document.title = `${pack.title} — Своя Игра`;
  }, [pack.title]);

  // Every new game gets a fresh random cat and auction
  const resetGame = () =>
    dispatch({ type: 'RESET_GAME', pack, keepTeams: true, specials: rollSpecials(pack) });

  const hasInProgressGame =
    state.playedQuestionIds.length > 0 ||
    state.finalState !== null ||
    state.teams.some((t) => t.score !== 0);

  const currentRound = pack.rounds[state.currentRoundIndex] ?? pack.rounds[0];
  const activeTeam = state.teams.find((t) => t.id === state.activeTeamId) ?? state.teams[0] ?? null;

  const activeQuestionMeta = state.activeQuestion
    ? (() => {
        const { roundIndex, categoryIndex, questionIndex, questionType } = state.activeQuestion;
        const c = pack.rounds[roundIndex]?.categories[categoryIndex];
        const q = c?.questions[questionIndex];
        // The type may come from the random roll, not from the pack
        return c && q ? { category: c, question: { ...q, type: questionType } } : null;
      })()
    : null;

  if (!unlocked) {
    return (
      <PinGate
        expectedPin={ACCESS_PIN}
        onUnlock={() => {
          try {
            window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
          } catch {
            // ignore
          }
          setUnlocked(true);
        }}
      />
    );
  }

  if (state.phase === 'lobby') {
    return (
      <LobbyScreen
        pack={pack}
        packWarning={packWarning}
        teams={state.teams}
        settings={state.settings}
        hasInProgressGame={hasInProgressGame}
        onRenameTeam={(teamId, name) => dispatch({ type: 'RENAME_TEAM', teamId, name })}
        onAddTeam={() => dispatch({ type: 'ADD_TEAM' })}
        onRemoveTeam={(teamId) => dispatch({ type: 'REMOVE_TEAM', teamId })}
        onUpdateSettings={(s) => dispatch({ type: 'UPDATE_SETTINGS', settings: s })}
        onStartGame={() => {
          if (hasInProgressGame) {
            resetGame();
          } else {
            dispatch({ type: 'START_GAME' });
          }
        }}
        onContinueGame={() => dispatch({ type: 'CONTINUE_GAME' })}
      />
    );
  }

  if (state.phase === 'podium') {
    return (
      <PodiumScreen
        packTitle={pack.title}
        teams={state.teams}
        onPlayAgain={resetGame}
        onGoToLobby={() => dispatch({ type: 'GO_TO_LOBBY' })}
      />
    );
  }

  return (
    <div className="game-shell">
      <TopBar
        pack={pack}
        phase={state.phase}
        currentRoundIndex={state.currentRoundIndex}
        activeTeam={activeTeam}
        canUndo={state.history.length > 0}
        onSelectRound={(idx) => dispatch({ type: 'SET_ROUND', roundIndex: idx, pack })}
        onStartFinal={() => dispatch({ type: 'START_FINAL', pack })}
        onUndo={() => dispatch({ type: 'UNDO' })}
        onGoToLobby={() => dispatch({ type: 'GO_TO_LOBBY' })}
        onGoToPodium={() => dispatch({ type: 'GO_TO_PODIUM' })}
        onResetGame={resetGame}
      />

      {state.phase === 'board' && currentRound && (
        <GameBoard
          round={currentRound}
          roundIndex={state.currentRoundIndex}
          totalRounds={pack.rounds.length}
          hasFinal={Boolean(pack.finalRound && pack.finalRound.themes.length > 0)}
          playedQuestionIds={state.playedQuestionIds}
          activeQuestionId={state.activeQuestion?.questionId ?? null}
          onOpenQuestion={(categoryIndex, questionIndex) =>
            dispatch({
              type: 'OPEN_QUESTION',
              roundIndex: state.currentRoundIndex,
              categoryIndex,
              questionIndex,
              pack,
            })
          }
          onToggleQuestionPlayed={(questionId) =>
            dispatch({ type: 'TOGGLE_QUESTION_PLAYED', questionId })
          }
          onNextStage={() => {
            if (state.currentRoundIndex + 1 < pack.rounds.length) {
              dispatch({ type: 'SET_ROUND', roundIndex: state.currentRoundIndex + 1, pack });
            } else if (pack.finalRound && pack.finalRound.themes.length > 0) {
              dispatch({ type: 'START_FINAL', pack });
            } else {
              dispatch({ type: 'GO_TO_PODIUM' });
            }
          }}
        />
      )}

      {state.phase === 'final' && pack.finalRound && state.finalState && (
        <FinalRound
          config={pack.finalRound}
          finalState={state.finalState}
          teams={state.teams}
          onEliminateTheme={(themeId) =>
            dispatch({ type: 'ELIMINATE_FINAL_THEME', themeId, pack })
          }
          onSelectWheelTheme={(themeId) =>
            dispatch({ type: 'SELECT_WHEEL_THEME', themeId })
          }
          onSetWager={(teamId, wager) => dispatch({ type: 'SET_FINAL_WAGER', teamId, wager })}
          onLockWagers={() => dispatch({ type: 'LOCK_FINAL_WAGERS' })}
          onRevealAnswer={() => dispatch({ type: 'REVEAL_FINAL_ANSWER' })}
          onJudgeTeam={(teamId, result) => {
            if (result === 'correct') fireCorrectConfetti();
            dispatch({ type: 'JUDGE_FINAL_TEAM', teamId, result });
          }}
          onFinishFinal={() => dispatch({ type: 'FINISH_FINAL' })}
        />
      )}

      <TeamDock
        teams={state.teams}
        activeTeamId={state.activeTeamId}
        lastDelta={state.lastDelta}
        onSelectActiveTeam={(teamId) => dispatch({ type: 'SET_ACTIVE_TEAM', teamId })}
        onAdjustScore={(teamId, delta) => dispatch({ type: 'ADJUST_SCORE', teamId, delta })}
        onSetExactScore={(teamId, score) => dispatch({ type: 'SET_EXACT_SCORE', teamId, score })}
      />

      {state.activeQuestion && activeQuestionMeta && (
        <QuestionStage
          key={state.activeQuestion.questionId}
          activeQuestion={state.activeQuestion}
          category={activeQuestionMeta.category}
          question={activeQuestionMeta.question}
          teams={state.teams}
          activeTeamId={state.activeTeamId}
          timerSeconds={state.settings.timerSeconds}
          onConfirmSpecial={(teamId, value) =>
            dispatch({ type: 'CONFIRM_SPECIAL', teamId, value })
          }
          onSelectAnsweringTeam={(teamId) =>
            dispatch({ type: 'SELECT_ANSWERING_TEAM', teamId })
          }
          onPassToSteal={(teamId) => dispatch({ type: 'PASS_TO_STEAL', teamId })}
          onRevealAnswer={() => dispatch({ type: 'REVEAL_ANSWER' })}
          onJudgeAnswer={(teamId, isCorrect) => {
            if (isCorrect) fireCorrectConfetti();
            dispatch({ type: 'JUDGE_ANSWER', teamId, isCorrect });
          }}
          onClose={(markPlayed) => dispatch({ type: 'CLOSE_QUESTION', markPlayed })}
        />
      )}
    </div>
  );
};
