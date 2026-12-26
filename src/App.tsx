import React, { useEffect, useMemo, useReducer, useState } from 'react';
import type { GamePack } from './types/game';
import { loadPackFromGlobal } from './engine/packLoader';
import { getQuestionTimerSeconds } from './engine/questionTimer';
import { BUILTIN_SUBJECT_PACKS, type SubjectPackEntry } from './data/subjectPacks';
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
const SELECTED_PACK_KEY = 'svoya-igra-selected-pack-v1';
const SESSION_UNLOCK_KEY = 'svoya-igra-unlocked';
const ACCESS_PIN = '1111';

function getStorageKeyForPack(packId: string, externalPackId: string): string {
  return packId === externalPackId ? STORAGE_STATE_KEY : `${STORAGE_STATE_KEY}::${packId}`;
}

function hasSavedProgress(pack: GamePack, storageKey: string): boolean {
  try {
    const saved = hydrateState(window.localStorage.getItem(storageKey), pack);
    if (!saved) return false;
    return (
      saved.playedQuestionIds.length > 0 ||
      saved.finalState !== null ||
      saved.teams.some((t) => t.score !== 0)
    );
  } catch {
    return false;
  }
}

interface PackSessionProps {
  pack: GamePack;
  packWarning: string | null;
  storageKey: string;
  availablePacks: SubjectPackEntry[];
  selectedPackId: string;
  progressByPackId: Record<string, boolean>;
  onSelectPack: (packId: string) => void;
}

const PackSession: React.FC<PackSessionProps> = ({
  pack,
  packWarning,
  storageKey,
  availablePacks,
  selectedPackId,
  progressByPackId,
  onSelectPack,
}) => {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => {
    let saved: ReturnType<typeof hydrateState> = null;
    try {
      saved = hydrateState(window.localStorage.getItem(storageKey), pack);
    } catch {
      saved = null;
    }
    if (saved) {
      // Always land on the main menu when opening the site or switching subjects,
      // while keeping all saved progress intact for "Продолжить".
      return { ...saved, phase: 'lobby' as const, activeQuestion: null };
    }
    return createInitialState(pack, undefined, rollSpecials(pack));
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, serializeState(state));
    } catch {
      // Ignore storage restrictions
    }
  }, [state, storageKey]);

  useEffect(() => {
    document.title = `${pack.title} — Своя Игра`;
  }, [pack.title]);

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
        return c && q ? { category: c, question: { ...q, type: questionType } } : null;
      })()
    : null;

  if (state.phase === 'lobby') {
    return (
      <LobbyScreen
        pack={pack}
        packWarning={packWarning}
        availablePacks={availablePacks}
        selectedPackId={selectedPackId}
        progressByPackId={progressByPackId}
        onSelectPack={onSelectPack}
        teams={state.teams}
        hasInProgressGame={hasInProgressGame}
        onRenameTeam={(teamId, name) => dispatch({ type: 'RENAME_TEAM', teamId, name })}
        onAddTeam={() => dispatch({ type: 'ADD_TEAM' })}
        onRemoveTeam={(teamId) => dispatch({ type: 'REMOVE_TEAM', teamId })}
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
          packId={pack.id}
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
          onBackToWagers={() => dispatch({ type: 'BACK_TO_FINAL_WAGERS' })}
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
          timerSeconds={getQuestionTimerSeconds(pack.id, activeQuestionMeta.question.prompt)}
          onConfirmSpecial={(teamId, value) =>
            dispatch({ type: 'CONFIRM_SPECIAL', teamId, value })
          }
          onSelectAnsweringTeam={(teamId) =>
            dispatch({ type: 'SELECT_ANSWERING_TEAM', teamId })
          }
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

export const App: React.FC = () => {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });

  const externalLoaded = useMemo(() => loadPackFromGlobal(window.SVOYA_IGRA_PACK), []);

  const availablePacks = useMemo<SubjectPackEntry[]>(() => {
    const mainEntry: SubjectPackEntry = {
      id: externalLoaded.pack.id,
      shortTitle: 'Тест',
      pack: externalLoaded.pack,
    };
    return [mainEntry, ...BUILTIN_SUBJECT_PACKS];
  }, [externalLoaded.pack]);

  const [selectedPackId, setSelectedPackId] = useState<string>(() => {
    try {
      const savedId = window.localStorage.getItem(SELECTED_PACK_KEY);
      if (savedId && availablePacks.some((e) => e.id === savedId)) {
        return savedId;
      }
    } catch {
      // ignore
    }
    return availablePacks[0].id;
  });

  const selectedEntry =
    availablePacks.find((e) => e.id === selectedPackId) ?? availablePacks[0];

  const handleSelectPack = (packId: string) => {
    if (!availablePacks.some((e) => e.id === packId)) return;
    setSelectedPackId(packId);
    try {
      window.localStorage.setItem(SELECTED_PACK_KEY, packId);
    } catch {
      // ignore
    }
  };

  const progressByPackId = useMemo<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const entry of availablePacks) {
      const key = getStorageKeyForPack(entry.pack.id, externalLoaded.pack.id);
      map[entry.id] = hasSavedProgress(entry.pack, key);
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availablePacks, externalLoaded.pack.id, selectedPackId]);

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

  return (
    <PackSession
      key={selectedEntry.id}
      pack={selectedEntry.pack}
      packWarning={selectedEntry.id === externalLoaded.pack.id ? externalLoaded.warning : null}
      storageKey={getStorageKeyForPack(selectedEntry.pack.id, externalLoaded.pack.id)}
      availablePacks={availablePacks}
      selectedPackId={selectedEntry.id}
      progressByPackId={progressByPackId}
      onSelectPack={handleSelectPack}
    />
  );
};
