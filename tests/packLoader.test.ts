import { describe, it, expect } from 'vitest';
import { loadPackFromGlobal, parsePackJson, validatePack } from '../src/engine/packLoader';
import { DEMO_PACK } from '../src/data/demoPack';
import { BUILTIN_SUBJECT_PACKS } from '../src/data/subjectPacks';

describe('packLoader', () => {
  it('falls back to DEMO_PACK with Russian warning when external global is missing', () => {
    const result = loadPackFromGlobal(undefined);
    expect(result.source).toBe('fallback');
    expect(result.pack.id).toBe(DEMO_PACK.id);
    expect(result.warning).toBeTruthy();
  });

  it('falls back to DEMO_PACK when external global is malformed', () => {
    const result = loadPackFromGlobal({ title: 'Broken', rounds: [] });
    expect(result.source).toBe('fallback');
    expect(result.pack.id).toBe(DEMO_PACK.id);
    expect(result.warning).toContain('pack.js');
  });

  it('normalizes a valid pack with missing optional IDs, question types, and no finalRound', () => {
    const raw = {
      title: 'Мой мем-пак',
      rounds: [
        {
          title: 'Первый',
          categories: [
            {
              title: 'Коты',
              questions: [
                { value: 100, prompt: 'Кто это?', answer: 'Кот' },
                { value: 200, type: 'cat', prompt: 'Секрет', answer: 'Мем' },
              ],
            },
          ],
        },
      ],
    };

    const validated = validatePack(raw);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;

    expect(validated.pack.id).toBeTruthy();
    expect(validated.pack.rounds[0].categories[0].questions[0].type).toBe('normal');
    expect(validated.pack.rounds[0].categories[0].questions[0].id).toBeTruthy();
    expect(validated.pack.rounds[0].categories[0].questions[1].type).toBe('cat');
    expect(validated.pack.finalRound).toBeNull();
  });

  it('parses valid JSON string and rejects invalid JSON cleanly', () => {
    const bad = parsePackJson('{ not json');
    expect(bad.ok).toBe(false);

    const good = parsePackJson(JSON.stringify(DEMO_PACK));
    expect(good.ok).toBe(true);
    if (good.ok) {
      expect(good.pack.title).toBe(DEMO_PACK.title);
    }
  });

  it('keeps all built-in subject packs and answers 100% synchronized with valid answers and final options', () => {
    const allPacks = [DEMO_PACK, ...BUILTIN_SUBJECT_PACKS.map((e) => e.pack)];
    expect(allPacks.length).toBeGreaterThanOrEqual(5);

    for (const pack of allPacks) {
      const seenIds = new Set<string>();
      const questions = pack.rounds.flatMap((r) => r.categories.flatMap((c) => c.questions));
      expect(questions.length).toBeGreaterThan(0);

      for (const q of questions) {
        expect(seenIds.has(q.id)).toBe(false);
        seenIds.add(q.id);
        expect(q.answer.trim().length).toBeGreaterThan(0);
        expect(Boolean(q.prompt.trim() || q.media)).toBe(true);
      }

      if (pack.finalRound) {
        for (const t of pack.finalRound.themes) {
          expect(seenIds.has(t.id)).toBe(false);
          seenIds.add(t.id);
          expect(t.answer.trim().length).toBeGreaterThan(0);
          if (t.options && t.options.length > 0) {
            expect(t.correctOptionIndex).toBeDefined();
            expect(t.correctOptionIndex!).toBeGreaterThanOrEqual(0);
            expect(t.correctOptionIndex!).toBeLessThan(t.options.length);
          }
        }
      }
    }
  });
});
