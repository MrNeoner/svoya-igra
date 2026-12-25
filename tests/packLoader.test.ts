import { describe, it, expect } from 'vitest';
import { loadPackFromGlobal, parsePackJson, validatePack } from '../src/engine/packLoader';
import { DEMO_PACK } from '../src/data/demoPack';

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
});
