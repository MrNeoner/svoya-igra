import { describe, it, expect } from 'vitest';
import {
  createInitialState,
  gameReducer,
  getAuctionBounds,
  getFinalWagerBounds,
  hydrateState,
  serializeState,
} from '../src/engine/gameReducer';
import { DEMO_PACK } from '../src/data/demoPack';

describe('gameReducer', () => {
  it('initializes with 3 default teams in lobby phase', () => {
    const state = createInitialState(DEMO_PACK);
    expect(state.phase).toBe('lobby');
    expect(state.teams).toHaveLength(3);
    expect(state.teams.map((t) => t.name)).toEqual(['Команда 1', 'Команда 2', 'Команда 3']);
    expect(state.teams.every((t) => t.score === 0)).toBe(true);
  });

  it('allows renaming teams and clamping team count between 2 and 6', () => {
    let state = createInitialState(DEMO_PACK);
    state = gameReducer(state, {
      type: 'RENAME_TEAM',
      teamId: state.teams[0].id,
      name: 'Мемологи',
    });
    expect(state.teams[0].name).toBe('Мемологи');

    // Add up to 6
    state = gameReducer(state, { type: 'ADD_TEAM' });
    state = gameReducer(state, { type: 'ADD_TEAM' });
    state = gameReducer(state, { type: 'ADD_TEAM' });
    state = gameReducer(state, { type: 'ADD_TEAM' }); // should clamp at 6
    expect(state.teams).toHaveLength(6);

    // Remove down to 2
    for (let i = 0; i < 6; i++) {
      state = gameReducer(state, { type: 'REMOVE_TEAM', teamId: state.teams[state.teams.length - 1].id });
    }
    expect(state.teams).toHaveLength(2);
  });

  it('pre-selects turn owner, supports pass/steal by other teams, and rotates turn in order on close', () => {
    let state = createInitialState(DEMO_PACK);
    state = gameReducer(state, { type: 'START_GAME' });
    expect(state.phase).toBe('board');

    const t1 = state.teams[0].id;
    const t2 = state.teams[1].id;
    const t3 = state.teams[2].id;
    expect(state.activeTeamId).toBe(t1);

    // Open normal question (100 pts) -> Team 1 is pre-selected as owner, stealMode false
    state = gameReducer(state, {
      type: 'OPEN_QUESTION',
      roundIndex: 0,
      categoryIndex: 0,
      questionIndex: 0,
      pack: DEMO_PACK,
    });
    expect(state.activeQuestion?.stage).toBe('question');
    expect(state.activeQuestion?.effectiveValue).toBe(100);
    expect(state.activeQuestion?.ownerTeamId).toBe(t1);
    expect(state.activeQuestion?.selectedTeamId).toBe(t1);
    expect(state.activeQuestion?.stealMode).toBe(false);

    // Switching teams is BLOCKED before "Не знают" / stealMode is triggered
    state = gameReducer(state, { type: 'SELECT_ANSWERING_TEAM', teamId: t2 });
    expect(state.activeQuestion?.selectedTeamId).toBe(t1);

    // Team 1 cannot answer -> pass to steal (0 penalty), stealMode activates!
    state = gameReducer(state, { type: 'PASS_TO_STEAL', teamId: t1 });
    expect(state.teams[0].score).toBe(0);
    expect(state.activeQuestion?.stealMode).toBe(true);
    expect(state.activeQuestion?.wrongTeamIds).toContain(t1);
    expect(state.activeQuestion?.selectedTeamId).toBeNull();

    // Now switching to Team 2 is allowed
    state = gameReducer(state, { type: 'SELECT_ANSWERING_TEAM', teamId: t2 });
    expect(state.activeQuestion?.selectedTeamId).toBe(t2);

    // Team 2 takes the steal and answers wrong -> -100, question stays in stealMode for Team 3
    state = gameReducer(state, { type: 'JUDGE_ANSWER', teamId: t2, isCorrect: false });
    expect(state.teams[1].score).toBe(-100);
    expect(state.activeQuestion?.wrongTeamIds).toContain(t2);

    // Team 3 steals and answers right -> +100
    state = gameReducer(state, { type: 'JUDGE_ANSWER', teamId: t3, isCorrect: true });
    expect(state.teams[2].score).toBe(100);
    expect(state.teams[2].correctCount).toBe(1);
    expect(state.activeQuestion?.answerRevealed).toBe(true);

    // Close question marks it played AND rotates turn strictly in order: t1 -> t2!
    state = gameReducer(state, { type: 'CLOSE_QUESTION' });
    expect(state.activeQuestion).toBeNull();
    expect(state.playedQuestionIds).toContain('r1-c1-100');
    expect(state.activeTeamId).toBe(t2);
  });

  it('doubles points on bonus (x2) questions with no penalty on wrong answer', () => {
    const bonusPack = {
      ...DEMO_PACK,
      rounds: [
        {
          ...DEMO_PACK.rounds[0],
          categories: [
            {
              id: 'c-bonus',
              title: 'Бонус',
              questions: [
                { id: 'q-bonus', value: 300, type: 'bonus' as const, prompt: 'Бонус', answer: 'Да' },
              ],
            },
          ],
        },
      ],
    };

    let state = createInitialState(bonusPack);
    state = gameReducer(state, { type: 'START_GAME' });
    state = gameReducer(state, {
      type: 'OPEN_QUESTION',
      roundIndex: 0,
      categoryIndex: 0,
      questionIndex: 0,
      pack: bonusPack,
    });

    expect(state.activeQuestion?.stage).toBe('special-setup');
    expect(state.activeQuestion?.effectiveValue).toBe(600);

    const t1 = state.teams[0].id;
    const t2 = state.teams[1].id;
    state = gameReducer(state, { type: 'CONFIRM_SPECIAL', teamId: t1, value: 600 });
    expect(state.activeQuestion?.stage).toBe('question');

    // Wrong answer on bonus deducts 0 and allows steal!
    state = gameReducer(state, { type: 'JUDGE_ANSWER', teamId: t1, isCorrect: false });
    expect(state.teams[0].score).toBe(0);
    expect(state.activeQuestion?.stealMode).toBe(true);

    // Team 2 steals bonus -> +600!
    state = gameReducer(state, { type: 'JUDGE_ANSWER', teamId: t2, isCorrect: true });
    expect(state.teams[1].score).toBe(600);
  });

  it('handles Cat-in-a-Bag and Auction setup including fallback bounds when score <= 0', () => {
    let state = createInitialState(DEMO_PACK);
    state = gameReducer(state, { type: 'START_GAME' });

    // Auction bounds when team score is <= 0 fall back to nominal
    expect(getAuctionBounds(500, -200)).toEqual({ min: 500, max: 500 });
    expect(getAuctionBounds(500, 1400)).toEqual({ min: 500, max: 1400 });

    // Open Cat-in-a-Bag (r1-c1-300, index 2)
    state = gameReducer(state, {
      type: 'OPEN_QUESTION',
      roundIndex: 0,
      categoryIndex: 0,
      questionIndex: 2,
      pack: DEMO_PACK,
    });
    expect(state.activeQuestion?.stage).toBe('special-setup');

    const t3 = state.teams[2].id;
    state = gameReducer(state, {
      type: 'CONFIRM_SPECIAL',
      teamId: t3,
      value: 300,
    });
    expect(state.activeQuestion?.stage).toBe('question');
    expect(state.activeQuestion?.assignedTeamId).toBe(t3);
    expect(state.activeQuestion?.selectedTeamId).toBe(t3);
  });

  it('restores exact scores, active turn, and played tiles on UNDO', () => {
    let state = createInitialState(DEMO_PACK);
    state = gameReducer(state, { type: 'START_GAME' });

    state = gameReducer(state, {
      type: 'ADJUST_SCORE',
      teamId: state.teams[0].id,
      delta: 200,
    });
    expect(state.teams[0].score).toBe(200);

    state = gameReducer(state, {
      type: 'OPEN_QUESTION',
      roundIndex: 0,
      categoryIndex: 0,
      questionIndex: 0,
      pack: DEMO_PACK,
    });
    state = gameReducer(state, {
      type: 'JUDGE_ANSWER',
      teamId: state.teams[1].id,
      isCorrect: true,
    });
    state = gameReducer(state, { type: 'CLOSE_QUESTION' });

    expect(state.teams[1].score).toBe(100);
    expect(state.playedQuestionIds).toContain('r1-c1-100');

    // Undo closing & scoring
    state = gameReducer(state, { type: 'UNDO' });
    expect(state.playedQuestionIds).not.toContain('r1-c1-100');

    state = gameReducer(state, { type: 'UNDO' });
    expect(state.teams[1].score).toBe(0);
    expect(state.teams[0].score).toBe(200);
  });

  it('runs Final Round elimination, excludes score <= 0, and resolves to podium immediately', () => {
    let state = createInitialState(DEMO_PACK);
    state = gameReducer(state, { type: 'START_GAME' });
    state = gameReducer(state, { type: 'ADJUST_SCORE', teamId: state.teams[0].id, delta: 500 });
    state = gameReducer(state, { type: 'ADJUST_SCORE', teamId: state.teams[1].id, delta: -200 });
    state = gameReducer(state, { type: 'ADJUST_SCORE', teamId: state.teams[2].id, delta: 100 });

    // Non-positive balance cannot wager in the final
    expect(getFinalWagerBounds(-200)).toEqual({ min: 0, max: 0 });
    expect(getFinalWagerBounds(500)).toEqual({ min: 1, max: 500 });

    state = gameReducer(state, { type: 'START_FINAL', pack: DEMO_PACK });
    expect(state.phase).toBe('final');
    expect(state.finalState?.step).toBe('eliminate');

    // Eliminate 3 of 5 themes -> auto-advances to 'wheel' with 2 remaining themes
    const themes = DEMO_PACK.finalRound!.themes;
    for (let i = 0; i < 3; i++) {
      state = gameReducer(state, {
        type: 'ELIMINATE_FINAL_THEME',
        themeId: themes[i].id,
        pack: DEMO_PACK,
      });
    }
    expect(state.finalState?.step).toBe('wheel');
    expect(state.finalState?.eliminatedThemeIds).toHaveLength(3);

    // Wheel picks one of the remaining 2 themes -> moves to wagers
    state = gameReducer(state, { type: 'SELECT_WHEEL_THEME', themeId: themes[4].id });
    expect(state.finalState?.step).toBe('wagers');
    expect(state.finalState?.activeThemeId).toBe(themes[4].id);

    state = gameReducer(state, { type: 'SET_FINAL_WAGER', teamId: state.teams[0].id, wager: 400 });
    state = gameReducer(state, { type: 'SET_FINAL_WAGER', teamId: state.teams[1].id, wager: 100 });
    state = gameReducer(state, { type: 'SET_FINAL_WAGER', teamId: state.teams[2].id, wager: 50 });
    expect(state.finalState?.wagers[state.teams[1].id]).toBe(0);
    state = gameReducer(state, { type: 'LOCK_FINAL_WAGERS' });
    expect(state.finalState?.step).toBe('question');

    state = gameReducer(state, { type: 'JUDGE_FINAL_TEAM', teamId: state.teams[0].id, result: 'correct' });
    state = gameReducer(state, { type: 'JUDGE_FINAL_TEAM', teamId: state.teams[1].id, result: 'wrong' });
    expect(state.phase).toBe('final');
    state = gameReducer(state, { type: 'JUDGE_FINAL_TEAM', teamId: state.teams[2].id, result: 'correct' });

    // Automatically transitions to podium immediately after the last eligible team is judged
    expect(state.phase).toBe('podium');
    expect(state.teams[0].score).toBe(900);
    expect(state.teams[1].score).toBe(-200);
    expect(state.teams[2].score).toBe(150);
  });

  it('safely ignores corrupt or pack-mismatched serialized localStorage state', () => {
    expect(hydrateState('{bad json', DEMO_PACK)).toBeNull();

    const state = createInitialState(DEMO_PACK);
    const saved = serializeState(state);
    expect(hydrateState(saved, DEMO_PACK)?.packId).toBe(DEMO_PACK.id);
    expect(hydrateState(saved, { ...DEMO_PACK, id: 'other-pack' })).toBeNull();
  });
});
