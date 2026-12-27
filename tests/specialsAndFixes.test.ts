import { describe, expect, it } from 'vitest';
import { createInitialState, gameReducer, hydrateState, serializeState } from '../src/engine/gameReducer';
import { getQuestionTimerSeconds } from '../src/engine/questionTimer';
import { rollSpecials } from '../src/engine/specials';
import type { GamePack, GameState, QuestionType } from '../src/types/game';

function makePack(firstType: QuestionType = 'normal'): GamePack {
  return {
    id: 'test-pack',
    title: 'Test',
    rounds: [
      {
        id: 'r1',
        title: 'R1',
        categories: [0, 1, 2].map((c) => ({
          id: `c${c}`,
          title: `C${c}`,
          questions: [0, 1, 2].map((q) => ({
            id: `c${c}-q${q}`,
            value: (q + 1) * 100,
            type: c === 0 && q === 0 ? firstType : ('normal' as const),
            prompt: 'P',
            answer: 'A',
          })),
        })),
      },
    ],
    finalRound: {
      title: 'Final',
      themes: [{ id: 'f1', title: 'F1', prompt: 'P', answer: 'A' }],
    },
  };
}

function openFirst(state: GameState, pack: GamePack): GameState {
  return gameReducer(state, {
    type: 'OPEN_QUESTION',
    roundIndex: 0,
    categoryIndex: 0,
    questionIndex: 0,
    pack,
  });
}

describe('rollSpecials', () => {
  it('always picks one cat and one auction from different categories', () => {
    const pack = makePack();
    for (let i = 0; i < 200; i++) {
      const entries = Object.entries(rollSpecials(pack));
      expect(entries.map(([, type]) => type).sort()).toEqual(['auction', 'cat']);
      const categories = entries.map(([id]) => id.split('-')[0]);
      expect(new Set(categories).size).toBe(2);
    }
  });

  it('depends on the random source', () => {
    const pack = makePack();
    expect(rollSpecials(pack, () => 0)).not.toEqual(rollSpecials(pack, () => 0.99));
  });

  it('never replaces a bonus question and respects a manual cat', () => {
    for (let i = 0; i < 100; i++) {
      expect(rollSpecials(makePack('bonus'))['c0-q0']).toBeUndefined();
      expect(Object.values(rollSpecials(makePack('cat')))).toEqual(['auction']);
    }
  });
});

describe('random specials in the game', () => {
  it('opens a rolled question as a special one', () => {
    const pack = makePack();
    const state = openFirst(createInitialState(pack, undefined, { 'c0-q0': 'auction' }), pack);
    expect(state.activeQuestion?.questionType).toBe('auction');
    expect(state.activeQuestion?.stage).toBe('special-setup');
  });

  it('uses the new roll after a reset', () => {
    const pack = makePack();
    const state = gameReducer(createInitialState(pack, undefined, { 'c0-q0': 'cat' }), {
      type: 'RESET_GAME',
      pack,
      keepTeams: true,
      specials: { 'c1-q1': 'cat' },
    });
    expect(state.specials).toEqual({ 'c1-q1': 'cat' });
  });
});

describe('fixed bugs', () => {
  it('keeps a scored open question after a page reload', () => {
    const pack = makePack();
    let state = gameReducer(createInitialState(pack), { type: 'START_GAME' });
    state = openFirst(state, pack);
    const teamId = state.teams[0].id;
    state = gameReducer(state, { type: 'JUDGE_ANSWER', teamId, isCorrect: true });

    let restored = hydrateState(serializeState(state), pack)!;
    expect(restored.activeQuestion?.resolvedByTeamId).toBe(teamId);

    restored = gameReducer(restored, { type: 'JUDGE_ANSWER', teamId, isCorrect: true });
    expect(restored.teams[0].score).toBe(100);
    restored = gameReducer(restored, { type: 'CLOSE_QUESTION' });
    expect(restored.playedQuestionIds).toContain('c0-q0');
  });

  it('does not allow stealing cat and auction questions', () => {
    const pack = makePack();
    for (const type of ['cat', 'auction'] as const) {
      let state = openFirst(createInitialState(pack, undefined, { 'c0-q0': type }), pack);
      const teamId = state.teams[1].id;
      state = gameReducer(state, { type: 'CONFIRM_SPECIAL', teamId, value: 100 });
      state = gameReducer(state, { type: 'PASS_TO_STEAL', teamId });
      expect(state.activeQuestion?.stealMode).toBe(false);
      expect(state.activeQuestion?.selectedTeamId).toBe(teamId);
    }
  });

  it('continues the final from the lobby with the same wagers, even after a reload', () => {
    const pack = makePack();
    let state = gameReducer(createInitialState(pack), { type: 'START_GAME' });
    state = gameReducer(state, { type: 'ADJUST_SCORE', teamId: state.teams[0].id, delta: 200 });
    state = gameReducer(state, { type: 'ADJUST_SCORE', teamId: state.teams[1].id, delta: 100 });
    state = gameReducer(state, { type: 'START_FINAL', pack });
    const teamId = state.teams[0].id;
    state = gameReducer(state, { type: 'SET_FINAL_WAGER', teamId, wager: 77 });
    state = gameReducer(state, { type: 'GO_TO_LOBBY' });
    state = gameReducer(state, { type: 'ADD_TEAM' });
    state = hydrateState(serializeState(state), pack)!;
    state = gameReducer(state, { type: 'CONTINUE_GAME' });

    expect(state.phase).toBe('final');
    expect(state.finalState?.wagers[teamId]).toBe(77);
    expect(state.finalState?.judgements[state.teams[3].id]).toBeNull();
  });

  it('returns to wagers from final question preserving wagers and resetting judgements', () => {
    const pack = makePack();
    let state = gameReducer(createInitialState(pack), { type: 'START_GAME' });
    state = gameReducer(state, { type: 'ADJUST_SCORE', teamId: state.teams[0].id, delta: 200 });
    state = gameReducer(state, { type: 'ADJUST_SCORE', teamId: state.teams[1].id, delta: 200 });
    state = gameReducer(state, { type: 'START_FINAL', pack });
    const t0 = state.teams[0].id;
    state = gameReducer(state, { type: 'SET_FINAL_WAGER', teamId: t0, wager: 88 });
    state = gameReducer(state, { type: 'LOCK_FINAL_WAGERS' });
    state = gameReducer(state, { type: 'REVEAL_FINAL_ANSWER' });
    state = gameReducer(state, { type: 'JUDGE_FINAL_TEAM', teamId: t0, result: 'correct' });

    expect(state.phase).toBe('final');
    state = gameReducer(state, { type: 'BACK_TO_FINAL_WAGERS' });
    expect(state.finalState?.step).toBe('wagers');
    expect(state.finalState?.answerRevealed).toBe(false);
    expect(state.finalState?.wagers[t0]).toBe(88);
    expect(state.finalState?.judgements[t0]).toBeNull();
  });

  it('excludes teams with non-positive score from final and auto-finishes on last judgement', () => {
    const pack = makePack();
    let state = gameReducer(createInitialState(pack), { type: 'START_GAME' });
    state = gameReducer(state, { type: 'ADJUST_SCORE', teamId: state.teams[0].id, delta: 500 });
    state = gameReducer(state, { type: 'ADJUST_SCORE', teamId: state.teams[1].id, delta: 400 });
    state = gameReducer(state, { type: 'ADJUST_SCORE', teamId: state.teams[2].id, delta: -200 });
    state = gameReducer(state, { type: 'START_FINAL', pack });
    const [t0, t1, t2] = state.teams.map((t) => t.id);

    // Negative team cannot place a wager or be judged
    state = gameReducer(state, { type: 'SET_FINAL_WAGER', teamId: t2, wager: 50 });
    expect(state.finalState?.wagers[t2]).toBe(0);
    state = gameReducer(state, { type: 'SET_FINAL_WAGER', teamId: t0, wager: 300 });
    state = gameReducer(state, { type: 'SET_FINAL_WAGER', teamId: t1, wager: 200 });
    state = gameReducer(state, { type: 'LOCK_FINAL_WAGERS' });
    state = gameReducer(state, { type: 'REVEAL_FINAL_ANSWER' });

    // First eligible team judged -> still in final
    state = gameReducer(state, { type: 'JUDGE_FINAL_TEAM', teamId: t0, result: 'correct' });
    expect(state.phase).toBe('final');

    // Last eligible team judged -> immediately jumps to podium with calculated scores!
    state = gameReducer(state, { type: 'JUDGE_FINAL_TEAM', teamId: t1, result: 'wrong' });
    expect(state.phase).toBe('podium');
    expect(state.finalState).toBeNull();
    expect(state.teams[0].score).toBe(800);
    expect(state.teams[1].score).toBe(200);
    expect(state.teams[2].score).toBe(-200);
    // Calling GO_TO_PODIUM again never double-counts
    expect(gameReducer(state, { type: 'GO_TO_PODIUM' }).teams[0].score).toBe(800);
  });

  it('uses 60s timer only for Geometry tasks and 30s for everything else', () => {
    expect(getQuestionTimerSeconds('geometry-9-q2', 'Задача: Найдите длину вектора a(3; −4).')).toBe(60);
    expect(getQuestionTimerSeconds('geometry-9-q2', 'Чему равен sin 90°?')).toBe(30);
    expect(getQuestionTimerSeconds('geometry-9-q2', 'Как называются коллинеарные векторы?')).toBe(30);
    expect(getQuestionTimerSeconds('russian-9-q2', 'Сколько запятых нужно в предложении?')).toBe(30);
    expect(getQuestionTimerSeconds('biology-9-q2', 'Задача: Кость прокалили на огне.')).toBe(30);
    expect(getQuestionTimerSeconds('literature-9-q2', 'Против какого народа выступил Игорь?')).toBe(30);
    expect(getQuestionTimerSeconds('svoya-igra-v3', 'Задача: Найдите x.')).toBe(30);
  });
});
