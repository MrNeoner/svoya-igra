import { DEMO_PACK } from '../data/demoPack';
import type {
  Category,
  FinalRoundConfig,
  FinalTheme,
  GamePack,
  MediaAsset,
  PackLoadResult,
  Question,
  QuestionType,
  Round,
} from '../types/game';

export type PackValidationResult =
  | { ok: true; pack: GamePack }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeMedia(raw: unknown): MediaAsset | null {
  if (!isRecord(raw)) return null;
  const type = raw.type;
  const src = typeof raw.src === 'string' ? raw.src.trim() : '';
  if ((type !== 'image' && type !== 'video' && type !== 'audio') || !src) {
    return null;
  }
  return {
    type,
    src,
    alt: typeof raw.alt === 'string' ? raw.alt : undefined,
  };
}

function normalizeQuestionType(raw: unknown): QuestionType {
  if (
    raw === 'cat' ||
    raw === 'auction' ||
    raw === 'bonus' ||
    raw === 'blitz' ||
    raw === 'lucky' ||
    raw === 'risk'
  ) {
    return raw;
  }
  return 'normal';
}

function normalizeQuestion(
  raw: unknown,
  roundIndex: number,
  categoryIndex: number,
  questionIndex: number,
): Question | null {
  if (!isRecord(raw)) return null;
  const prompt = typeof raw.prompt === 'string' ? raw.prompt.trim() : '';
  const media = normalizeMedia(raw.media);
  if (!prompt && !media) return null;

  const rawValue = typeof raw.value === 'number' && Number.isFinite(raw.value) ? Math.round(raw.value) : (questionIndex + 1) * 100;
  const value = Math.max(10, rawValue);
  const answer = typeof raw.answer === 'string' && raw.answer.trim() ? raw.answer.trim() : 'Ответ не указан';
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : `r${roundIndex + 1}-c${categoryIndex + 1}-q${questionIndex + 1}`;

  const options = Array.isArray(raw.options)
    ? raw.options.filter((o): o is string => typeof o === 'string' && o.trim().length > 0).map((o) => o.trim())
    : undefined;
  const correctOptionIndex =
    typeof raw.correctOptionIndex === 'number' &&
    Number.isInteger(raw.correctOptionIndex) &&
    options &&
    raw.correctOptionIndex >= 0 &&
    raw.correctOptionIndex < options.length
      ? raw.correctOptionIndex
      : undefined;

  return {
    id,
    value,
    type: normalizeQuestionType(raw.type),
    prompt,
    answer,
    solution: typeof raw.solution === 'string' && raw.solution.trim() ? raw.solution.trim() : undefined,
    options: options && options.length >= 2 ? options : undefined,
    correctOptionIndex,
    media,
    answerMedia: normalizeMedia(raw.answerMedia),
    catTheme: typeof raw.catTheme === 'string' && raw.catTheme.trim() ? raw.catTheme.trim() : undefined,
  };
}

function normalizeCategory(raw: unknown, roundIndex: number, categoryIndex: number): Category | null {
  if (!isRecord(raw)) return null;
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : `Тема ${categoryIndex + 1}`;
  if (!Array.isArray(raw.questions) || raw.questions.length === 0) return null;

  const questions: Question[] = [];
  raw.questions.forEach((q, qIdx) => {
    const normalized = normalizeQuestion(q, roundIndex, categoryIndex, qIdx);
    if (normalized) questions.push(normalized);
  });

  if (questions.length === 0) return null;

  const blitzQuestions = Array.isArray(raw.blitzQuestions)
    ? raw.blitzQuestions
        .filter((b): b is { prompt: string; answer: string } => {
          return (
            isRecord(b) &&
            typeof b.prompt === 'string' &&
            b.prompt.trim().length > 0 &&
            typeof b.answer === 'string' &&
            b.answer.trim().length > 0
          );
        })
        .map((b) => ({ prompt: b.prompt.trim(), answer: b.answer.trim() }))
    : undefined;

  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : `r${roundIndex + 1}-cat-${categoryIndex + 1}`;

  return {
    id,
    title,
    questions,
    blitzQuestions: blitzQuestions && blitzQuestions.length > 0 ? blitzQuestions : undefined,
  };
}

function normalizeRound(raw: unknown, roundIndex: number): Round | null {
  if (!isRecord(raw)) return null;
  if (!Array.isArray(raw.categories) || raw.categories.length === 0) return null;

  const categories: Category[] = [];
  raw.categories.forEach((c, cIdx) => {
    const normalized = normalizeCategory(c, roundIndex, cIdx);
    if (normalized) categories.push(normalized);
  });

  if (categories.length === 0) return null;

  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `round-${roundIndex + 1}`;
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : `Раунд ${roundIndex + 1}`;
  const subtitle = typeof raw.subtitle === 'string' && raw.subtitle.trim() ? raw.subtitle.trim() : undefined;

  return { id, title, subtitle, categories };
}

function normalizeFinalRound(raw: unknown): FinalRoundConfig | null {
  if (!isRecord(raw) || !Array.isArray(raw.themes) || raw.themes.length === 0) {
    return null;
  }

  const themes: FinalTheme[] = [];
  raw.themes.forEach((t, idx) => {
    if (!isRecord(t)) return;
    const title = typeof t.title === 'string' && t.title.trim() ? t.title.trim() : `Тема ${idx + 1}`;
    const prompt = typeof t.prompt === 'string' ? t.prompt.trim() : '';
    const media = normalizeMedia(t.media);
    if (!prompt && !media) return;
    const answer = typeof t.answer === 'string' && t.answer.trim() ? t.answer.trim() : 'Ответ не указан';
    const id = typeof t.id === 'string' && t.id.trim() ? t.id.trim() : `final-${idx + 1}`;
    const options = Array.isArray(t.options)
      ? t.options.filter((o): o is string => typeof o === 'string' && o.trim().length > 0).map((o) => o.trim())
      : undefined;
    const correctOptionIndex =
      typeof t.correctOptionIndex === 'number' &&
      options &&
      t.correctOptionIndex >= 0 &&
      t.correctOptionIndex < options.length
        ? Math.floor(t.correctOptionIndex)
        : undefined;

    themes.push({
      id,
      title,
      prompt,
      answer,
      options: options && options.length >= 2 ? options : undefined,
      correctOptionIndex,
      media,
      answerMedia: normalizeMedia(t.answerMedia),
    });
  });

  if (themes.length === 0) return null;

  return {
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Финал',
    subtitle: typeof raw.subtitle === 'string' && raw.subtitle.trim() ? raw.subtitle.trim() : undefined,
    themes,
  };
}

export function validatePack(raw: unknown): PackValidationResult {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Файл пака должен содержать объект с полями title и rounds.' };
  }

  if (!Array.isArray(raw.rounds) || raw.rounds.length === 0) {
    return { ok: false, error: 'В паке не найдено ни одного раунда с вопросами.' };
  }

  const rounds: Round[] = [];
  raw.rounds.forEach((r, idx) => {
    const normalized = normalizeRound(r, idx);
    if (normalized) rounds.push(normalized);
  });

  if (rounds.length === 0) {
    return { ok: false, error: 'Ни один раунд не содержит корректных тем и вопросов.' };
  }

  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Своя Игра';
  const subtitle = typeof raw.subtitle === 'string' && raw.subtitle.trim() ? raw.subtitle.trim() : undefined;
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : `pack-${title.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '-').slice(0, 32)}`;

  return {
    ok: true,
    pack: {
      id,
      title,
      subtitle,
      rounds,
      finalRound: normalizeFinalRound(raw.finalRound),
    },
  };
}

export function parsePackJson(jsonText: string): PackValidationResult {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    return validatePack(parsed);
  } catch {
    return { ok: false, error: 'Не удалось прочитать JSON: проверьте запятые и кавычки.' };
  }
}

export function loadPackFromGlobal(externalGlobal: unknown): PackLoadResult {
  if (typeof externalGlobal === 'undefined' || externalGlobal === null) {
    return {
      pack: DEMO_PACK,
      source: 'fallback',
      warning: 'Файл pack.js не найден рядом с index.html — загружен встроенный демо-пак.',
    };
  }

  const validated = validatePack(externalGlobal);
  if (!validated.ok) {
    return {
      pack: DEMO_PACK,
      source: 'fallback',
      warning: `Ошибка в pack.js (${validated.error}) — загружен встроенный демо-пак.`,
    };
  }

  return {
    pack: validated.pack,
    source: 'external',
    warning: null,
  };
}

export function countPackStats(pack: GamePack): { rounds: number; categories: number; questions: number; hasFinal: boolean } {
  let categories = 0;
  let questions = 0;
  for (const r of pack.rounds) {
    categories += r.categories.length;
    for (const c of r.categories) {
      questions += c.questions.length;
    }
  }
  return {
    rounds: pack.rounds.length,
    categories,
    questions,
    hasFinal: Boolean(pack.finalRound && pack.finalRound.themes.length > 0),
  };
}
