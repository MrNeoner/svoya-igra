import type {
  ActiveQuestionState,
  FinalRoundState,
  GamePack,
  GameSettings,
  GameState,
  HistorySnapshot,
  QuestionType,
  SpecialAssignments,
  Team,
  TeamColorId,
  TeamIconId,
  TeamShape,
} from '../types/game';
import { rollLuckyBonus, rollSpecials } from './specials';

export const STATE_VERSION = 2;
const MAX_HISTORY = 20;
const MIN_TEAMS = 2;
const MAX_TEAMS = 6;

const TEAM_PRESETS: Array<{ shape: TeamShape; icon: TeamIconId; color: TeamColorId }> = [
  { shape: 'clover', icon: 'bolt', color: 'iris' },
  { shape: 'star', icon: 'spark', color: 'coral' },
  { shape: 'squircle', icon: 'comet', color: 'lagoon' },
  { shape: 'scallop', icon: 'flame', color: 'matcha' },
  { shape: 'arch', icon: 'shield', color: 'gold' },
  { shape: 'diamond', icon: 'crown', color: 'rose' },
];

export const ALL_TEAM_SHAPES: TeamShape[] = ['clover', 'star', 'squircle', 'scallop', 'arch', 'diamond'];
export const ALL_TEAM_ICONS: TeamIconId[] = ['bolt', 'spark', 'comet', 'flame', 'shield', 'crown'];
export const ALL_TEAM_COLORS: TeamColorId[] = ['iris', 'coral', 'lagoon', 'matcha', 'gold', 'rose'];

let deltaCounter = 1;

function nextDeltaId(): number {
  deltaCounter += 1;
  return deltaCounter;
}

function cloneTeams(teams: Team[]): Team[] {
  return teams.map((t) => ({ ...t }));
}

function sanitizeTeamNames(teams: Team[]): Team[] {
  return teams.map((t, idx) => ({ ...t, name: t.name.trim() || `Команда ${idx + 1}` }));
}

function pushHistory(state: GameState): HistorySnapshot[] {
  const snapshot: HistorySnapshot = {
    teams: cloneTeams(state.teams),
    activeTeamId: state.activeTeamId,
    playedQuestionIds: [...state.playedQuestionIds],
    currentRoundIndex: state.currentRoundIndex,
  };
  return [...state.history.slice(-(MAX_HISTORY - 1)), snapshot];
}

export function createDefaultTeams(): Team[] {
  return [0, 1, 2].map((index) => ({
    id: `team-${index + 1}`,
    name: `Команда ${index + 1}`,
    score: 0,
    correctCount: 0,
    ...TEAM_PRESETS[index],
  }));
}

export function createInitialState(
  pack: GamePack,
  settings?: Partial<GameSettings>,
  specials: SpecialAssignments = {},
): GameState {
  const teams = createDefaultTeams();
  return {
    version: STATE_VERSION,
    packId: pack.id,
    phase: 'lobby',
    teams,
    activeTeamId: teams[0].id,
    currentRoundIndex: 0,
    playedQuestionIds: [],
    specials,
    activeQuestion: null,
    finalState: null,
    settings: {
      timerSeconds: settings?.timerSeconds ?? 30,
      soundEnabled: settings?.soundEnabled ?? true,
    },
    history: [],
    lastDelta: null,
  };
}

export function getAuctionBounds(nominalValue: number, teamScore: number): { min: number; max: number } {
  const min = Math.max(10, Math.round(nominalValue));
  const max = Math.max(min, Math.round(teamScore));
  return { min, max };
}

export function getFinalWagerBounds(teamScore: number): { min: number; max: number } {
  if (teamScore <= 0) {
    return { min: 0, max: 0 };
  }
  return { min: 1, max: Math.round(teamScore) };
}

export function getFinalEligibleTeams(teams: Team[]): Team[] {
  return teams.filter((t) => t.score > 0);
}

function getDefaultFinalWager(teamScore: number): number {
  if (teamScore <= 0) return 0;
  const bounds = getFinalWagerBounds(teamScore);
  return Math.min(bounds.max, Math.max(bounds.min, Math.round(bounds.max / 2)));
}

function applyFinalJudgements(state: GameState): Team[] {
  if (!state.finalState) return state.teams;
  const { wagers, judgements } = state.finalState;
  return state.teams.map((t) => {
    if (t.score <= 0) return t;
    const j = judgements[t.id];
    const rawWager = Number(wagers[t.id] ?? 0);
    const wager = Number.isFinite(rawWager) ? Math.max(0, Math.round(rawWager)) : 0;
    if (j === 'correct') {
      return { ...t, score: t.score + wager, correctCount: t.correctCount + 1 };
    }
    if (j === 'wrong') {
      return { ...t, score: t.score - wager };
    }
    return t;
  });
}

export type GameAction =
  | { type: 'RENAME_TEAM'; teamId: string; name: string }
  | { type: 'CYCLE_TEAM_STYLE'; teamId: string; field: 'color' | 'shape' | 'icon' }
  | { type: 'ADD_TEAM' }
  | { type: 'REMOVE_TEAM'; teamId: string }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<GameSettings> }
  | { type: 'START_GAME' }
  | { type: 'CONTINUE_GAME' }
  | { type: 'GO_TO_LOBBY' }
  | { type: 'RESET_GAME'; pack: GamePack; keepTeams?: boolean; specials?: SpecialAssignments }
  | { type: 'SET_ACTIVE_TEAM'; teamId: string }
  | { type: 'SET_ROUND'; roundIndex: number; pack: GamePack }
  | { type: 'OPEN_QUESTION'; roundIndex: number; categoryIndex: number; questionIndex: number; pack: GamePack }
  | { type: 'CONFIRM_SPECIAL'; teamId: string; value: number }
  | { type: 'ACTIVATE_RISK_OPTIONS' }
  | { type: 'RESOLVE_SPECIAL_SCORE'; teamId: string; delta: number; correctDelta?: number }
  | { type: 'SELECT_ANSWERING_TEAM'; teamId: string | null }
  | { type: 'PASS_TO_STEAL'; teamId: string }
  | { type: 'REVEAL_ANSWER' }
  | { type: 'JUDGE_ANSWER'; teamId: string; isCorrect: boolean }
  | { type: 'CLOSE_QUESTION'; markPlayed?: boolean }
  | { type: 'TOGGLE_QUESTION_PLAYED'; questionId: string }
  | { type: 'ADJUST_SCORE'; teamId: string; delta: number }
  | { type: 'SET_EXACT_SCORE'; teamId: string; score: number }
  | { type: 'UNDO' }
  | { type: 'START_FINAL'; pack: GamePack }
  | { type: 'ELIMINATE_FINAL_THEME'; themeId: string; pack: GamePack }
  | { type: 'SELECT_WHEEL_THEME'; themeId: string }
  | { type: 'SET_FINAL_WAGER'; teamId: string; wager: number }
  | { type: 'LOCK_FINAL_WAGERS' }
  | { type: 'BACK_TO_FINAL_WAGERS' }
  | { type: 'REVEAL_FINAL_ANSWER' }
  | { type: 'JUDGE_FINAL_TEAM'; teamId: string; result: 'correct' | 'wrong' }
  | { type: 'FINISH_FINAL' }
  | { type: 'GO_TO_PODIUM' };

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'RENAME_TEAM': {
      return {
        ...state,
        teams: state.teams.map((t) => (t.id === action.teamId ? { ...t, name: action.name } : t)),
      };
    }

    case 'CYCLE_TEAM_STYLE': {
      return {
        ...state,
        teams: state.teams.map((t) => {
          if (t.id !== action.teamId) return t;
          if (action.field === 'color') {
            const next = ALL_TEAM_COLORS[(ALL_TEAM_COLORS.indexOf(t.color) + 1) % ALL_TEAM_COLORS.length];
            return { ...t, color: next };
          }
          if (action.field === 'shape') {
            const next = ALL_TEAM_SHAPES[(ALL_TEAM_SHAPES.indexOf(t.shape) + 1) % ALL_TEAM_SHAPES.length];
            return { ...t, shape: next };
          }
          const next = ALL_TEAM_ICONS[(ALL_TEAM_ICONS.indexOf(t.icon) + 1) % ALL_TEAM_ICONS.length];
          return { ...t, icon: next };
        }),
      };
    }

    case 'ADD_TEAM': {
      if (state.teams.length >= MAX_TEAMS) return state;
      const idx = state.teams.length;
      const preset = TEAM_PRESETS[idx % TEAM_PRESETS.length];
      const newTeam: Team = {
        id: `team-${Date.now()}-${idx + 1}`,
        name: `Команда ${idx + 1}`,
        score: 0,
        correctCount: 0,
        ...preset,
      };
      return {
        ...state,
        teams: [...state.teams, newTeam],
      };
    }

    case 'REMOVE_TEAM': {
      if (state.teams.length <= MIN_TEAMS) return state;
      const nextTeams = state.teams.filter((t) => t.id !== action.teamId);
      const nextActive = nextTeams.some((t) => t.id === state.activeTeamId)
        ? state.activeTeamId
        : nextTeams[0].id;
      return {
        ...state,
        teams: nextTeams,
        activeTeamId: nextActive,
      };
    }

    case 'UPDATE_SETTINGS': {
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.settings,
        },
      };
    }

    case 'START_GAME': {
      return {
        ...state,
        teams: sanitizeTeamNames(state.teams),
        phase: 'board',
        activeQuestion: null,
        finalState: null,
      };
    }

    case 'CONTINUE_GAME': {
      const teams = sanitizeTeamNames(state.teams);
      if (!state.finalState) {
        return { ...state, teams, phase: 'board', activeQuestion: null };
      }

      // Teams could be added in the lobby while the final was in progress
      const wagers = { ...state.finalState.wagers };
      const judgements = { ...state.finalState.judgements };
      teams.forEach((team) => {
        wagers[team.id] ??= getDefaultFinalWager(team.score);
        judgements[team.id] ??= null;
      });
      return {
        ...state,
        teams,
        phase: 'final',
        activeQuestion: null,
        finalState: { ...state.finalState, wagers, judgements },
      };
    }

    case 'GO_TO_LOBBY': {
      return {
        ...state,
        phase: 'lobby',
        activeQuestion: null,
      };
    }

    case 'RESET_GAME': {
      const base = createInitialState(action.pack, state.settings, action.specials);
      if (action.keepTeams) {
        const resetTeams = state.teams.map((t) => ({ ...t, score: 0, correctCount: 0 }));
        return {
          ...base,
          teams: resetTeams,
          activeTeamId: resetTeams[0].id,
          phase: 'board',
        };
      }
      return base;
    }

    case 'SET_ACTIVE_TEAM': {
      if (!state.teams.some((t) => t.id === action.teamId)) return state;
      return {
        ...state,
        activeTeamId: action.teamId,
      };
    }

    case 'SET_ROUND': {
      const clamped = Math.max(0, Math.min(action.pack.rounds.length - 1, action.roundIndex));
      return {
        ...state,
        phase: 'board',
        currentRoundIndex: clamped,
        activeQuestion: null,
        finalState: null,
      };
    }

    case 'OPEN_QUESTION': {
      const round = action.pack.rounds[action.roundIndex];
      const category = round?.categories[action.categoryIndex];
      const question = category?.questions[action.questionIndex];
      if (!question) return state;

      const questionType: QuestionType = Object.prototype.hasOwnProperty.call(state.specials, question.id)
        ? state.specials[question.id]
        : question.type;
      const needsSpecialSetup =
        questionType === 'cat' ||
        questionType === 'auction' ||
        questionType === 'bonus' ||
        questionType === 'blitz' ||
        questionType === 'lucky';
      const initialValue = questionType === 'bonus' ? question.value * 2 : question.value;
      const ownerTeamId = state.activeTeamId;

      return {
        ...state,
        activeQuestion: {
          roundIndex: action.roundIndex,
          categoryIndex: action.categoryIndex,
          questionIndex: action.questionIndex,
          questionId: question.id,
          questionType,
          stage: needsSpecialSetup ? 'special-setup' : 'question',
          effectiveValue: initialValue,
          ownerTeamId,
          assignedTeamId: null,
          selectedTeamId: needsSpecialSetup ? null : ownerTeamId,
          wrongTeamIds: [],
          stealMode: false,
          answerRevealed: false,
          resolvedByTeamId: null,
          riskOptionsUsed: false,
          luckyBonus: questionType === 'lucky' ? rollLuckyBonus() : undefined,
        },
      };
    }

    case 'CONFIRM_SPECIAL': {
      if (!state.activeQuestion) return state;
      const safeValue = Math.max(10, Math.round(action.value));
      const locksToSingleTeam =
        state.activeQuestion.questionType === 'cat' ||
        state.activeQuestion.questionType === 'auction' ||
        state.activeQuestion.questionType === 'blitz';
      return {
        ...state,
        activeQuestion: {
          ...state.activeQuestion,
          stage: 'question',
          effectiveValue: safeValue,
          ownerTeamId: action.teamId,
          assignedTeamId: locksToSingleTeam ? action.teamId : null,
          selectedTeamId: action.teamId,
          stealMode: false,
        },
      };
    }

    case 'ACTIVATE_RISK_OPTIONS': {
      if (!state.activeQuestion) return state;
      if (
        state.activeQuestion.questionType !== 'risk' ||
        state.activeQuestion.riskOptionsUsed ||
        state.activeQuestion.answerRevealed ||
        state.activeQuestion.resolvedByTeamId
      ) {
        return state;
      }
      const halved = Math.max(10, Math.round(state.activeQuestion.effectiveValue / 2));
      return {
        ...state,
        activeQuestion: {
          ...state.activeQuestion,
          effectiveValue: halved,
          riskOptionsUsed: true,
        },
      };
    }

    case 'RESOLVE_SPECIAL_SCORE': {
      if (!state.activeQuestion) return state;
      const delta = Math.round(action.delta);
      const correctDelta = Math.max(0, Math.round(action.correctDelta ?? 0));
      const nextTeams = state.teams.map((t) =>
        t.id === action.teamId
          ? { ...t, score: t.score + delta, correctCount: t.correctCount + correctDelta }
          : t,
      );
      const playedQuestionIds = state.playedQuestionIds.includes(state.activeQuestion.questionId)
        ? state.playedQuestionIds
        : [...state.playedQuestionIds, state.activeQuestion.questionId];

      const ownerIdx = state.teams.findIndex((t) => t.id === state.activeQuestion!.ownerTeamId);
      const nextActiveTeamId =
        ownerIdx >= 0 && state.teams.length > 0
          ? state.teams[(ownerIdx + 1) % state.teams.length].id
          : state.activeTeamId;

      return {
        ...state,
        teams: nextTeams,
        activeTeamId: nextActiveTeamId,
        playedQuestionIds,
        activeQuestion: null,
        history: pushHistory(state),
        lastDelta: delta !== 0 ? { id: nextDeltaId(), teamId: action.teamId, amount: delta } : null,
      };
    }

    case 'SELECT_ANSWERING_TEAM': {
      if (!state.activeQuestion) return state;
      // Team switching is only allowed after "Не знают" / stealMode is triggered
      if (!state.activeQuestion.stealMode) return state;
      return {
        ...state,
        activeQuestion: {
          ...state.activeQuestion,
          selectedTeamId: action.teamId,
        },
      };
    }

    case 'PASS_TO_STEAL': {
      if (!state.activeQuestion) return state;
      if (state.activeQuestion.resolvedByTeamId) return state;
      // Cat and auction belong to a single team, nobody can steal them
      if (state.activeQuestion.assignedTeamId) return state;
      const nextWrong = state.activeQuestion.wrongTeamIds.includes(action.teamId)
        ? state.activeQuestion.wrongTeamIds
        : [...state.activeQuestion.wrongTeamIds, action.teamId];

      return {
        ...state,
        activeQuestion: {
          ...state.activeQuestion,
          wrongTeamIds: nextWrong,
          selectedTeamId: null,
          stealMode: true,
        },
      };
    }

    case 'REVEAL_ANSWER': {
      if (!state.activeQuestion) return state;
      return {
        ...state,
        activeQuestion: {
          ...state.activeQuestion,
          answerRevealed: true,
        },
      };
    }

    case 'JUDGE_ANSWER': {
      if (!state.activeQuestion) return state;
      const { effectiveValue, wrongTeamIds, resolvedByTeamId, questionType } = state.activeQuestion;
      if (resolvedByTeamId) return state;

      // Bonus (x2) questions have zero penalty on a wrong attempt
      const delta = action.isCorrect
        ? effectiveValue
        : questionType === 'bonus'
          ? 0
          : -effectiveValue;

      const nextHistory = pushHistory(state);
      const nextTeams = state.teams.map((t) => {
        if (t.id !== action.teamId) return t;
        return {
          ...t,
          score: t.score + delta,
          correctCount: action.isCorrect ? t.correctCount + 1 : t.correctCount,
        };
      });

      const nextWrong = action.isCorrect
        ? wrongTeamIds
        : wrongTeamIds.includes(action.teamId)
          ? wrongTeamIds
          : [...wrongTeamIds, action.teamId];

      const canStealAfterWrong =
        !action.isCorrect && (questionType === 'normal' || questionType === 'bonus');

      return {
        ...state,
        teams: nextTeams,
        history: nextHistory,
        lastDelta: delta !== 0 ? { id: nextDeltaId(), teamId: action.teamId, amount: delta } : state.lastDelta,
        activeQuestion: {
          ...state.activeQuestion,
          wrongTeamIds: nextWrong,
          selectedTeamId: action.isCorrect ? action.teamId : null,
          stealMode: canStealAfterWrong ? true : state.activeQuestion.stealMode,
          answerRevealed: action.isCorrect ? true : state.activeQuestion.answerRevealed,
          resolvedByTeamId: action.isCorrect ? action.teamId : null,
        },
      };
    }

    case 'CLOSE_QUESTION': {
      if (!state.activeQuestion) return state;
      const shouldMarkPlayed = action.markPlayed ?? true;
      const qId = state.activeQuestion.questionId;
      const alreadyPlayed = state.playedQuestionIds.includes(qId);

      const nextHistory = shouldMarkPlayed && !alreadyPlayed ? pushHistory(state) : state.history;
      const nextPlayed =
        shouldMarkPlayed && !alreadyPlayed
          ? [...state.playedQuestionIds, qId]
          : state.playedQuestionIds;

      // Advance turn strictly in sequential order (Team 1 -> Team 2 -> Team 3 -> Team 1)
      let nextActiveTeamId = state.activeTeamId;
      if (shouldMarkPlayed && state.teams.length > 0) {
        const currIdx = state.teams.findIndex((t) => t.id === state.activeTeamId);
        const nextIdx = currIdx >= 0 ? (currIdx + 1) % state.teams.length : 0;
        nextActiveTeamId = state.teams[nextIdx].id;
      }

      return {
        ...state,
        activeTeamId: nextActiveTeamId,
        activeQuestion: null,
        playedQuestionIds: nextPlayed,
        history: nextHistory,
      };
    }

    case 'TOGGLE_QUESTION_PLAYED': {
      const exists = state.playedQuestionIds.includes(action.questionId);
      return {
        ...state,
        history: pushHistory(state),
        playedQuestionIds: exists
          ? state.playedQuestionIds.filter((id) => id !== action.questionId)
          : [...state.playedQuestionIds, action.questionId],
      };
    }

    case 'ADJUST_SCORE': {
      if (action.delta === 0) return state;
      return {
        ...state,
        history: pushHistory(state),
        teams: state.teams.map((t) =>
          t.id === action.teamId ? { ...t, score: t.score + action.delta } : t,
        ),
        lastDelta: { id: nextDeltaId(), teamId: action.teamId, amount: action.delta },
      };
    }

    case 'SET_EXACT_SCORE': {
      const target = state.teams.find((t) => t.id === action.teamId);
      if (!target || !Number.isFinite(action.score)) return state;
      const clean = Math.round(action.score);
      const diff = clean - target.score;
      if (diff === 0) return state;
      return {
        ...state,
        history: pushHistory(state),
        teams: state.teams.map((t) => (t.id === action.teamId ? { ...t, score: clean } : t)),
        lastDelta: { id: nextDeltaId(), teamId: action.teamId, amount: diff },
      };
    }

    case 'UNDO': {
      if (state.history.length === 0) return state;
      const previous = state.history[state.history.length - 1];
      return {
        ...state,
        teams: cloneTeams(previous.teams),
        activeTeamId: previous.activeTeamId,
        playedQuestionIds: [...previous.playedQuestionIds],
        currentRoundIndex: previous.currentRoundIndex,
        activeQuestion: null,
        history: state.history.slice(0, -1),
        lastDelta: null,
      };
    }

    case 'START_FINAL': {
      const finalConfig = action.pack.finalRound;
      const eligible = getFinalEligibleTeams(state.teams);
      if (!finalConfig || finalConfig.themes.length === 0 || eligible.length === 0) {
        return { ...state, phase: 'podium', activeQuestion: null, finalState: null };
      }

      const initialWagers: Record<string, number> = {};
      const initialJudgements: Record<string, 'correct' | 'wrong' | null> = {};
      state.teams.forEach((team) => {
        initialWagers[team.id] = getDefaultFinalWager(team.score);
        initialJudgements[team.id] = null;
      });

      const firstEligibleIdx = Math.max(0, state.teams.findIndex((t) => t.score > 0));
      const onlyOneTheme = finalConfig.themes.length === 1;
      const exactlyTwoThemes = finalConfig.themes.length === 2;
      return {
        ...state,
        phase: 'final',
        activeQuestion: null,
        finalState: {
          step: onlyOneTheme ? 'wagers' : exactlyTwoThemes ? 'wheel' : 'eliminate',
          eliminatedThemeIds: [],
          activeThemeId: onlyOneTheme ? finalConfig.themes[0].id : null,
          eliminatorTeamIndex: firstEligibleIdx,
          wagers: initialWagers,
          judgements: initialJudgements,
          answerRevealed: false,
        },
      };
    }

    case 'ELIMINATE_FINAL_THEME': {
      if (!state.finalState || state.finalState.step !== 'eliminate') return state;
      const themes = action.pack.finalRound?.themes ?? [];
      if (state.finalState.eliminatedThemeIds.includes(action.themeId)) return state;

      const nextEliminated = [...state.finalState.eliminatedThemeIds, action.themeId];
      const remaining = themes.filter((t) => !nextEliminated.includes(t.id));

      if (remaining.length === 2) {
        return {
          ...state,
          finalState: {
            ...state.finalState,
            eliminatedThemeIds: nextEliminated,
            step: 'wheel',
          },
        };
      }

      if (remaining.length <= 1) {
        return {
          ...state,
          finalState: {
            ...state.finalState,
            eliminatedThemeIds: nextEliminated,
            activeThemeId: remaining[0]?.id ?? null,
            step: 'wagers',
          },
        };
      }

      let nextIdx = state.finalState.eliminatorTeamIndex;
      for (let i = 1; i <= state.teams.length; i++) {
        const cand = (state.finalState.eliminatorTeamIndex + i) % state.teams.length;
        if (state.teams[cand].score > 0) {
          nextIdx = cand;
          break;
        }
      }

      return {
        ...state,
        finalState: {
          ...state.finalState,
          eliminatedThemeIds: nextEliminated,
          eliminatorTeamIndex: nextIdx,
        },
      };
    }

    case 'SELECT_WHEEL_THEME': {
      if (!state.finalState || state.finalState.step !== 'wheel') return state;
      return {
        ...state,
        finalState: {
          ...state.finalState,
          activeThemeId: action.themeId,
          step: 'wagers',
        },
      };
    }

    case 'SET_FINAL_WAGER': {
      if (!state.finalState) return state;
      const team = state.teams.find((t) => t.id === action.teamId);
      if (!team || team.score <= 0) return state;
      const bounds = getFinalWagerBounds(team.score);
      const clamped = Math.max(bounds.min, Math.min(bounds.max, Math.round(action.wager || bounds.min)));
      return {
        ...state,
        finalState: {
          ...state.finalState,
          wagers: {
            ...state.finalState.wagers,
            [action.teamId]: clamped,
          },
        },
      };
    }

    case 'LOCK_FINAL_WAGERS': {
      if (!state.finalState) return state;
      return {
        ...state,
        finalState: {
          ...state.finalState,
          step: 'question',
        },
      };
    }

    case 'BACK_TO_FINAL_WAGERS': {
      if (!state.finalState) return state;
      const resetJudgements: Record<string, 'correct' | 'wrong' | null> = {};
      state.teams.forEach((team) => {
        resetJudgements[team.id] = null;
      });
      return {
        ...state,
        finalState: {
          ...state.finalState,
          step: 'wagers',
          answerRevealed: false,
          judgements: resetJudgements,
        },
      };
    }

    case 'REVEAL_FINAL_ANSWER': {
      if (!state.finalState) return state;
      return {
        ...state,
        finalState: {
          ...state.finalState,
          answerRevealed: true,
        },
      };
    }

    case 'JUDGE_FINAL_TEAM': {
      if (!state.finalState) return state;
      const team = state.teams.find((t) => t.id === action.teamId);
      if (!team || team.score <= 0) return state;

      const nextJudgements = {
        ...state.finalState.judgements,
        [action.teamId]: action.result,
      };
      const nextState: GameState = {
        ...state,
        finalState: {
          ...state.finalState,
          judgements: nextJudgements,
        },
      };

      const eligible = getFinalEligibleTeams(state.teams);
      const allEligibleJudged =
        eligible.length > 0 &&
        eligible.every((t) => nextJudgements[t.id] === 'correct' || nextJudgements[t.id] === 'wrong');

      if (allEligibleJudged) {
        return {
          ...nextState,
          teams: applyFinalJudgements(nextState),
          history: pushHistory(state),
          phase: 'podium',
          finalState: null,
          activeQuestion: null,
        };
      }

      return nextState;
    }

    case 'FINISH_FINAL': {
      if (!state.finalState) return { ...state, phase: 'podium' };
      const nextTeams = applyFinalJudgements(state);
      return {
        ...state,
        teams: nextTeams,
        history: pushHistory(state),
        phase: 'podium',
        finalState: null,
        activeQuestion: null,
      };
    }

    case 'GO_TO_PODIUM': {
      const shouldApplyFinal = state.phase === 'final' && state.finalState !== null;
      return {
        ...state,
        teams: shouldApplyFinal ? applyFinalJudgements(state) : state.teams,
        history: shouldApplyFinal ? pushHistory(state) : state.history,
        phase: 'podium',
        finalState: null,
        activeQuestion: null,
      };
    }

    default:
      return state;
  }
}

export function serializeState(state: GameState): string {
  const toSave: GameState = {
    ...state,
    lastDelta: null,
  };
  return JSON.stringify(toSave);
}

/** An open question survives a page reload, so a scored question cannot be replayed. */
function restoreActiveQuestion(parsed: Partial<GameState>, pack: GamePack): ActiveQuestionState | null {
  const saved = parsed.activeQuestion;
  if (parsed.phase !== 'board' || !saved || !Array.isArray(saved.wrongTeamIds)) return null;

  const question =
    pack.rounds[saved.roundIndex]?.categories[saved.categoryIndex]?.questions[saved.questionIndex];
  if (!question || question.id !== saved.questionId) return null;
  if (!parsed.teams?.some((t) => t.id === saved.ownerTeamId)) return null;
  return saved;
}

function restoreFinalState(parsed: Partial<GameState>, pack: GamePack): FinalRoundState | null {
  if (!pack.finalRound || !parsed.finalState) return null;
  return parsed.finalState;
}

function restoreSpecials(parsed: Partial<GameState>, pack: GamePack): SpecialAssignments {
  const saved = parsed.specials;
  if (!saved || typeof saved !== 'object') return rollSpecials(pack);

  const knownIds = new Set(
    pack.rounds.flatMap((r) => r.categories.flatMap((c) => c.questions.map((q) => q.id))),
  );
  const valid = Object.entries(saved).every(
    ([id, type]) =>
      knownIds.has(id) &&
      (type === 'cat' || type === 'auction' || type === 'blitz' || type === 'lucky' || type === 'risk'),
  );
  return valid ? saved : rollSpecials(pack);
}

export function hydrateState(rawJson: string | null, pack: GamePack): GameState | null {
  if (!rawJson) return null;
  try {
    const parsed = JSON.parse(rawJson) as Partial<GameState>;
    if (
      !parsed ||
      parsed.version !== STATE_VERSION ||
      parsed.packId !== pack.id ||
      !Array.isArray(parsed.teams) ||
      parsed.teams.length < MIN_TEAMS ||
      parsed.teams.length > MAX_TEAMS
    ) {
      return null;
    }

    const validTeams = parsed.teams.every(
      (t) =>
        t &&
        typeof t.id === 'string' &&
        typeof t.name === 'string' &&
        typeof t.score === 'number' &&
        Number.isFinite(t.score),
    );
    if (!validTeams) return null;

    const safeRoundIndex = Math.max(
      0,
      Math.min(pack.rounds.length - 1, typeof parsed.currentRoundIndex === 'number' ? parsed.currentRoundIndex : 0),
    );

    const activeTeamId = parsed.teams.some((t) => t.id === parsed.activeTeamId)
      ? (parsed.activeTeamId as string)
      : parsed.teams[0].id;

    return {
      version: STATE_VERSION,
      packId: pack.id,
      phase: parsed.phase === 'board' || parsed.phase === 'final' || parsed.phase === 'podium' ? parsed.phase : 'lobby',
      teams: parsed.teams,
      activeTeamId,
      currentRoundIndex: safeRoundIndex,
      playedQuestionIds: Array.isArray(parsed.playedQuestionIds) ? parsed.playedQuestionIds : [],
      specials: restoreSpecials(parsed, pack),
      activeQuestion: restoreActiveQuestion(parsed, pack),
      finalState: restoreFinalState(parsed, pack),
      settings: {
        timerSeconds: typeof parsed.settings?.timerSeconds === 'number' ? parsed.settings.timerSeconds : 30,
        soundEnabled: typeof parsed.settings?.soundEnabled === 'boolean' ? parsed.settings.soundEnabled : true,
      },
      history: Array.isArray(parsed.history) ? parsed.history.slice(-MAX_HISTORY) : [],
      lastDelta: null,
    };
  } catch {
    return null;
  }
}
