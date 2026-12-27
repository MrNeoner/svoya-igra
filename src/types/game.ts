export type MediaType = 'image' | 'video' | 'audio';

export interface MediaAsset {
  type: MediaType;
  src: string;
  alt?: string;
}

export type QuestionType = 'normal' | 'cat' | 'auction' | 'bonus' | 'blitz' | 'lucky' | 'risk';
export type SpecialType = 'cat' | 'auction' | 'blitz' | 'lucky' | 'risk';
/** id вопроса -> случайно выпавший спецтип */
export type SpecialAssignments = Record<string, SpecialType>;

export interface BlitzItem {
  prompt: string;
  answer: string;
}

export interface Question {
  id: string;
  value: number;
  type: QuestionType;
  prompt: string;
  answer: string;
  solution?: string;
  options?: string[];
  correctOptionIndex?: number;
  media?: MediaAsset | null;
  answerMedia?: MediaAsset | null;
  catTheme?: string;
}

export interface Category {
  id: string;
  title: string;
  questions: Question[];
  blitzQuestions?: BlitzItem[];
}

export interface Round {
  id: string;
  title: string;
  subtitle?: string;
  categories: Category[];
}

export interface FinalTheme {
  id: string;
  title: string;
  prompt: string;
  answer: string;
  solution?: string;
  options?: string[];
  correctOptionIndex?: number;
  media?: MediaAsset | null;
  answerMedia?: MediaAsset | null;
}

export interface FinalRoundConfig {
  title: string;
  subtitle?: string;
  themes: FinalTheme[];
}

export interface GamePack {
  id: string;
  title: string;
  subtitle?: string;
  rounds: Round[];
  finalRound?: FinalRoundConfig | null;
}

export type TeamShape = 'clover' | 'star' | 'squircle' | 'scallop' | 'arch' | 'diamond';
export type TeamIconId = 'bolt' | 'spark' | 'crown' | 'comet' | 'shield' | 'flame';
export type TeamColorId = 'iris' | 'coral' | 'lagoon' | 'matcha' | 'gold' | 'rose';
export type PaletteId = 'iris' | 'matcha' | 'coral' | 'lagoon';
export type ThemeMode = 'dark' | 'light';

export interface Team {
  id: string;
  name: string;
  score: number;
  correctCount: number;
  shape: TeamShape;
  icon: TeamIconId;
  color: TeamColorId;
}

export interface GameSettings {
  timerSeconds: number;
  soundEnabled: boolean;
}

export interface ActiveQuestionState {
  roundIndex: number;
  categoryIndex: number;
  questionIndex: number;
  questionId: string;
  questionType: QuestionType;
  stage: 'special-setup' | 'question';
  effectiveValue: number;
  ownerTeamId: string;
  assignedTeamId: string | null;
  selectedTeamId: string | null;
  wrongTeamIds: string[];
  stealMode: boolean;
  answerRevealed: boolean;
  resolvedByTeamId: string | null;
  riskOptionsUsed?: boolean;
  luckyBonus?: number;
}

export interface FinalRoundState {
  step: 'eliminate' | 'wheel' | 'wagers' | 'question';
  eliminatedThemeIds: string[];
  activeThemeId: string | null;
  eliminatorTeamIndex: number;
  wagers: Record<string, number>;
  judgements: Record<string, 'correct' | 'wrong' | null>;
  answerRevealed: boolean;
}

export interface ScoreDelta {
  id: number;
  teamId: string;
  amount: number;
}

export interface HistorySnapshot {
  teams: Team[];
  activeTeamId: string;
  playedQuestionIds: string[];
  currentRoundIndex: number;
}

export type GamePhase = 'lobby' | 'board' | 'final' | 'podium';

export interface GameState {
  version: number;
  packId: string;
  phase: GamePhase;
  teams: Team[];
  activeTeamId: string;
  currentRoundIndex: number;
  playedQuestionIds: string[];
  specials: SpecialAssignments;
  activeQuestion: ActiveQuestionState | null;
  finalState: FinalRoundState | null;
  settings: GameSettings;
  history: HistorySnapshot[];
  lastDelta: ScoreDelta | null;
}

export interface PackLoadResult {
  pack: GamePack;
  source: 'external' | 'uploaded' | 'fallback';
  warning: string | null;
}
