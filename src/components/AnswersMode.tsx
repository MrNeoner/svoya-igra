import React, { useMemo, useState } from 'react';
import type { SubjectPackEntry } from '../data/subjectPacks';
import { FormattedPrompt } from './FormattedPrompt';
import { IconCheck, IconClose, IconEye, IconGrid } from './Icons';

interface AnswersModeProps {
  availablePacks: SubjectPackEntry[];
  initialPackId: string;
  onSelectPack: (packId: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const AnswersMode: React.FC<AnswersModeProps> = ({
  availablePacks,
  initialPackId,
  onSelectPack,
}) => {
  const [packId, setPackId] = useState(initialPackId);
  const [activeCatId, setActiveCatId] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [showAll, setShowAll] = useState(false);

  const selectedEntry =
    availablePacks.find((e) => e.id === packId) ?? availablePacks[0];
  const pack = selectedEntry.pack;

  const categories = useMemo(
    () => pack.rounds.flatMap((r) => r.categories),
    [pack],
  );

  const normalizedQuery = search.trim().toLowerCase();

  const visibleCategories = useMemo(() => {
    return categories
      .filter((c) => activeCatId === 'all' || c.id === activeCatId)
      .map((c) => ({
        ...c,
        questions: normalizedQuery
          ? c.questions.filter(
              (q) =>
                q.prompt.toLowerCase().includes(normalizedQuery) ||
                q.answer.toLowerCase().includes(normalizedQuery) ||
                String(q.value).includes(normalizedQuery),
            )
          : c.questions,
      }))
      .filter((c) => c.questions.length > 0);
  }, [categories, activeCatId, normalizedQuery]);

  const visibleFinalThemes = useMemo(() => {
    const themes = pack.finalRound?.themes ?? [];
    if (!normalizedQuery) return themes;
    return themes.filter(
      (t) =>
        t.title.toLowerCase().includes(normalizedQuery) ||
        t.prompt.toLowerCase().includes(normalizedQuery) ||
        t.answer.toLowerCase().includes(normalizedQuery),
    );
  }, [pack, normalizedQuery]);

  const handleSwitchPack = (nextId: string) => {
    setPackId(nextId);
    setActiveCatId('all');
    setSearch('');
    setOpenIds({});
    setShowAll(false);
    onSelectPack(nextId);
  };

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isExpanded = (id: string) => showAll || Boolean(openIds[id]);

  return (
    <div className="answers-page">
      <div className="answers-container">
        <header className="answers-header">
          <div>
            <div className="answers-eyebrow">
              <span className="turn-dot" />
              <span>Панель ведущего · ответы сразу</span>
            </div>
            <h1 className="lobby-title">{selectedEntry.shortTitle}</h1>
          </div>

          <div className="answers-header-actions">
            <button
              type="button"
              className={`btn ${showAll ? 'btn-accent' : 'btn-secondary'}`}
              onClick={() => {
                setShowAll((v) => !v);
                if (showAll) setOpenIds({});
              }}
            >
              <IconEye size={16} />
              <span>{showAll ? 'Свернуть все' : 'Показать все ответы'}</span>
            </button>
            <a href="./" className="btn btn-ghost">
              <IconGrid size={16} />
              <span>К игре</span>
            </a>
          </div>
        </header>

        <section className="answers-subjects" aria-label="Выбор предмета">
          {availablePacks.map((entry) => {
            const active = entry.id === packId;
            return (
              <button
                key={entry.id}
                type="button"
                className={`subject-card ${active ? 'is-selected' : ''}`}
                aria-pressed={active}
                onClick={() => handleSwitchPack(entry.id)}
              >
                <span className="subject-card-title">{entry.shortTitle}</span>
              </button>
            );
          })}
        </section>

        <div className="answers-toolbar">
          <div className="answers-cats" role="tablist" aria-label="Категории">
            <button
              type="button"
              className={`answers-cat-pill ${activeCatId === 'all' ? 'is-active' : ''}`}
              onClick={() => setActiveCatId('all')}
            >
              Все темы
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`answers-cat-pill ${activeCatId === cat.id ? 'is-active' : ''}`}
                onClick={() => setActiveCatId(cat.id)}
              >
                {cat.title}
              </button>
            ))}
          </div>

          <div className="answers-search-wrap">
            <input
              type="text"
              className="text-input answers-search"
              placeholder="Поиск по вопросу или ответу…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="icon-btn answers-search-clear"
                onClick={() => setSearch('')}
                aria-label="Очистить поиск"
              >
                <IconClose size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="answers-list">
          {visibleCategories.map((cat) => (
            <section key={cat.id} className="answers-category">
              <h2 className="answers-category-title">{cat.title}</h2>
              <div className="answers-cards">
                {cat.questions.map((q) => {
                  const open = isExpanded(q.id);
                  return (
                    <article
                      key={q.id}
                      className={`answers-item ${open ? 'is-open' : ''}`}
                    >
                      <button
                        type="button"
                        className="answers-item-head"
                        aria-expanded={open}
                        onClick={() => toggleItem(q.id)}
                      >
                        <span
                          className={`answers-points tabular ${q.value >= 500 ? 'is-high' : q.value >= 400 ? 'is-mid' : ''}`}
                        >
                          {q.value}
                        </span>
                        <span className="answers-prompt-preview">
                          {q.prompt
                            ? q.prompt.split('\n').join(' · ')
                            : q.media?.alt || 'Вопрос с изображением'}
                        </span>
                        <span className="answers-toggle-hint">
                          {open ? 'Скрыть' : 'Ответ'}
                        </span>
                      </button>

                      {open && (
                        <div className="answers-item-body">
                          {q.prompt && q.prompt.includes('\n') && (
                            <FormattedPrompt
                              text={q.prompt}
                              className="answers-formatted-prompt"
                            />
                          )}
                          {q.media?.type === 'image' && (
                            <img
                              src={q.media.src}
                              alt={q.media.alt ?? 'Изображение вопроса'}
                              className="answers-media-img"
                            />
                          )}
                          <div className="answers-box">
                            <div className="answer-label">Правильный ответ</div>
                            <div className="answers-box-value">{q.answer}</div>
                            {q.answerMedia?.type === 'image' && (
                              <img
                                src={q.answerMedia.src}
                                alt={q.answerMedia.alt ?? 'Иллюстрация ответа'}
                                className="answers-media-img is-answer"
                              />
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}

          {visibleFinalThemes.length > 0 && activeCatId === 'all' && (
            <section className="answers-category">
              <h2 className="answers-category-title is-final">
                {pack.finalRound?.title ?? 'Финал'}
              </h2>
              <div className="answers-cards">
                {visibleFinalThemes.map((theme) => {
                  const open = isExpanded(theme.id);
                  return (
                    <article
                      key={theme.id}
                      className={`answers-item is-final ${open ? 'is-open' : ''}`}
                    >
                      <button
                        type="button"
                        className="answers-item-head"
                        aria-expanded={open}
                        onClick={() => toggleItem(theme.id)}
                      >
                        <span className="answers-points is-high">{theme.title}</span>
                        <span className="answers-prompt-preview">
                          {theme.prompt.split('\n').join(' · ')}
                        </span>
                        <span className="answers-toggle-hint">
                          {open ? 'Скрыть' : 'Ответ'}
                        </span>
                      </button>

                      {open && (
                        <div className="answers-item-body">
                          {theme.prompt && theme.prompt.includes('\n') && (
                            <FormattedPrompt
                              text={theme.prompt}
                              className="answers-formatted-prompt"
                            />
                          )}
                          {theme.options && theme.options.length > 0 && (
                            <div className="answers-options-grid">
                              {theme.options.map((opt, idx) => {
                                const isCorrect = theme.correctOptionIndex === idx;
                                return (
                                  <div
                                    key={idx}
                                    className={`answers-opt ${isCorrect ? 'is-correct' : ''}`}
                                  >
                                    <span className="final-option-letter">
                                      {isCorrect ? (
                                        <IconCheck size={14} />
                                      ) : (
                                        OPTION_LETTERS[idx] ?? idx + 1
                                      )}
                                    </span>
                                    <span>{opt}</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          <div className="answers-box">
                            <div className="answer-label">Правильный ответ</div>
                            <div className="answers-box-value">{theme.answer}</div>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {visibleCategories.length === 0 && visibleFinalThemes.length === 0 && (
            <div className="answers-empty">
              Ничего не найдено по запросу «{search}»
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
