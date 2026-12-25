import React, { useEffect, useRef, useState } from 'react';
import type { ActiveQuestionState, Category, MediaAsset, Question, Team } from '../types/game';
import { getAuctionBounds } from '../engine/gameReducer';
import { CustomSlider } from './CustomSlider';
import { AudioPlayer } from './MediaView';
import {
  IconAuction,
  IconBonus,
  IconCat,
  IconCheck,
  IconClose,
  IconDice,
  IconExpand,
  IconEye,
  IconPause,
  IconPlay,
  IconRestart,
  IconTimer,
} from './Icons';

interface QuestionStageProps {
  activeQuestion: ActiveQuestionState;
  category: Category;
  question: Question;
  teams: Team[];
  activeTeamId: string;
  timerSeconds: number;
  onConfirmSpecial: (teamId: string, value: number) => void;
  onSelectAnsweringTeam: (teamId: string | null) => void;
  onPassToSteal: (teamId: string) => void;
  onRevealAnswer: () => void;
  onJudgeAnswer: (teamId: string, isCorrect: boolean) => void;
  onClose: (markPlayed?: boolean) => void;
}

export const QuestionStage: React.FC<QuestionStageProps> = ({
  activeQuestion,
  category,
  question,
  teams,
  activeTeamId,
  timerSeconds,
  onConfirmSpecial,
  onSelectAnsweringTeam,
  onPassToSteal,
  onRevealAnswer,
  onJudgeAnswer,
  onClose,
}) => {
  const [remaining, setRemaining] = useState(timerSeconds);
  const [timerPaused, setTimerPaused] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  const defaultSpecialTeamId =
    question.type === 'cat'
      ? teams.find((t) => t.id !== activeTeamId)?.id ?? teams[0].id
      : activeTeamId;
  const [specialTeamId, setSpecialTeamId] = useState(defaultSpecialTeamId);
  const specialTeam = teams.find((t) => t.id === specialTeamId) ?? teams[0];
  const auctionBounds = getAuctionBounds(question.value, specialTeam.score);
  const [auctionBid, setAuctionBid] = useState(question.value);

  const mediaAudioRef = useRef<HTMLAudioElement | null>(null);
  const mediaVideoRef = useRef<HTMLVideoElement | null>(null);
  const answerAudioRef = useRef<HTMLAudioElement | null>(null);
  const answerVideoRef = useRef<HTMLVideoElement | null>(null);

  const stopAllMedia = () => {
    [mediaAudioRef.current, answerAudioRef.current].forEach((el) => {
      if (el) {
        el.pause();
        el.currentTime = 0;
      }
    });
    [mediaVideoRef.current, answerVideoRef.current].forEach((el) => {
      if (el) {
        el.pause();
        el.currentTime = 0;
      }
    });
  };

  useEffect(() => {
    return () => stopAllMedia();
  }, []);

  useEffect(() => {
    if (question.type === 'auction') {
      const bounds = getAuctionBounds(question.value, specialTeam.score);
      setAuctionBid((prev) => Math.max(bounds.min, Math.min(bounds.max, prev)));
    }
  }, [question.type, question.value, specialTeam.score]);

  // Every failed or passed attempt gives the next team the full time
  const failedAttempts = activeQuestion.wrongTeamIds.length;
  useEffect(() => {
    if (failedAttempts === 0) return;
    setRemaining(timerSeconds);
    setTimerPaused(false);
  }, [failedAttempts, timerSeconds]);

  // The clock waits while no team is selected to answer
  const hasAnsweringTeam = activeQuestion.selectedTeamId !== null;
  useEffect(() => {
    if (
      activeQuestion.stage !== 'question' ||
      timerSeconds <= 0 ||
      timerPaused ||
      !hasAnsweringTeam ||
      activeQuestion.answerRevealed ||
      activeQuestion.resolvedByTeamId ||
      remaining <= 0
    ) {
      return;
    }

    const id = window.setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    activeQuestion.stage,
    activeQuestion.answerRevealed,
    activeQuestion.resolvedByTeamId,
    hasAnsweringTeam,
    remaining,
    timerPaused,
    timerSeconds,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (zoomedImage) {
        if (e.key === 'Escape') setZoomedImage(null);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        stopAllMedia();
        onClose(activeQuestion.stage === 'question');
        return;
      }

      if (activeQuestion.stage !== 'question') return;

      if (e.code === 'Space' && timerSeconds > 0) {
        e.preventDefault();
        setTimerPaused((p) => !p);
      } else if (e.key === 'Enter' && !activeQuestion.answerRevealed) {
        e.preventDefault();
        onRevealAnswer();
      } else if (/^[1-6]$/.test(e.key) && activeQuestion.stealMode && !activeQuestion.resolvedByTeamId) {
        const idx = Number(e.key) - 1;
        const target = teams[idx];
        if (target && !activeQuestion.wrongTeamIds.includes(target.id)) {
          if (!activeQuestion.assignedTeamId || activeQuestion.assignedTeamId === target.id) {
            onSelectAnsweringTeam(target.id);
          }
        }
      } else if (
        (e.key === '+' || e.key === '=' || e.key.toLowerCase() === 'y') &&
        activeQuestion.selectedTeamId &&
        !activeQuestion.resolvedByTeamId
      ) {
        e.preventDefault();
        stopAllMedia();
        onJudgeAnswer(activeQuestion.selectedTeamId, true);
      } else if (
        (e.key === '-' || e.key.toLowerCase() === 'n') &&
        activeQuestion.selectedTeamId &&
        !activeQuestion.resolvedByTeamId
      ) {
        e.preventDefault();
        onJudgeAnswer(activeQuestion.selectedTeamId, false);
      } else if (
        e.key.toLowerCase() === 'p' &&
        activeQuestion.selectedTeamId &&
        !activeQuestion.resolvedByTeamId
      ) {
        e.preventDefault();
        onPassToSteal(activeQuestion.selectedTeamId);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeQuestion,
    onClose,
    onJudgeAnswer,
    onPassToSteal,
    onRevealAnswer,
    onSelectAnsweringTeam,
    teams,
    timerSeconds,
    zoomedImage,
  ]);

  const handleClose = (markPlayed = true) => {
    stopAllMedia();
    onClose(markPlayed);
  };

  const renderMedia = (media: MediaAsset, isAnswer = false) => {
    if (media.type === 'image') {
      return (
        <div className={isAnswer ? 'media-box' : 'media-box is-image'}>
          <img
            src={media.src}
            alt={media.alt ?? 'Медиа вопроса'}
            className={isAnswer ? 'answer-thumb' : 'media-img'}
            onClick={() => setZoomedImage(media.src)}
          />
          {!isAnswer && (
            <button
              type="button"
              className="media-zoom-btn"
              onClick={() => setZoomedImage(media.src)}
              title="Увеличить"
              aria-label="Увеличить изображение"
            >
              <IconExpand size={16} />
            </button>
          )}
        </div>
      );
    }
    if (media.type === 'video') {
      return (
        <div className="media-box is-video">
          <video
            ref={isAnswer ? answerVideoRef : mediaVideoRef}
            src={media.src}
            controls
            playsInline
            className="media-video"
          />
        </div>
      );
    }
    return <AudioPlayer src={media.src} audioRef={isAnswer ? answerAudioRef : mediaAudioRef} />;
  };

  const progressRatio = timerSeconds > 0 ? remaining / timerSeconds : 1;
  const isUrgent = timerSeconds > 0 && remaining <= 5;
  const hasPromptAndMedia = Boolean(question.prompt && question.media);

  const ownerTeam = teams.find((t) => t.id === activeQuestion.ownerTeamId);
  const remainingTeamsCount = teams.filter(
    (t) =>
      !activeQuestion.wrongTeamIds.includes(t.id) &&
      (!activeQuestion.assignedTeamId || activeQuestion.assignedTeamId === t.id),
  ).length;

  const canPassToSteal =
    !activeQuestion.resolvedByTeamId &&
    Boolean(activeQuestion.selectedTeamId) &&
    remainingTeamsCount > 1;

  const wrongLabel =
    question.type === 'bonus' ? 'Неверно (0)' : `Неверно (−${activeQuestion.effectiveValue})`;

  const [rollingRandom, setRollingRandom] = useState(false);

  const pickRandomOther = () => {
    if (rollingRandom) return;
    const others = teams.filter((t) => t.id !== activeTeamId);
    const pool = others.length > 0 ? others : teams;
    if (pool.length === 0) return;

    setRollingRandom(true);
    let step = 0;
    const totalSteps = 8;
    const interval = window.setInterval(() => {
      const next = pool[step % pool.length];
      setSpecialTeamId(next.id);
      step += 1;
      if (step >= totalSteps) {
        window.clearInterval(interval);
        const finalPick = pool[Math.floor(Math.random() * pool.length)];
        setSpecialTeamId(finalPick.id);
        setRollingRandom(false);
      }
    }, 85);
  };

  return (
    <div className="modal-backdrop">
      <div className="question-panel" role="dialog" aria-modal="true">
        <div>
          <div className="question-header">
            <div className="question-meta">
              <span className="meta-tag">
                {question.type === 'cat' && question.catTheme
                  ? `${category.title} · ${question.catTheme}`
                  : category.title}
              </span>
              <span className="meta-tag is-accent tabular">{activeQuestion.effectiveValue}</span>
              {question.type === 'cat' && <span className="meta-tag">Кот в мешке</span>}
              {question.type === 'auction' && <span className="meta-tag">Аукцион</span>}
              {question.type === 'bonus' && <span className="meta-tag">Вопрос ×2</span>}
              {activeQuestion.stage === 'question' && ownerTeam && !activeQuestion.stealMode && (
                <span className="meta-tag">Отвечает: {ownerTeam.name}</span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {activeQuestion.stage === 'question' && timerSeconds > 0 && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary tabular"
                    style={{
                      height: 36,
                      padding: '0 12px',
                      color: isUrgent ? 'var(--negative)' : undefined,
                      borderColor: isUrgent ? 'var(--negative-border)' : undefined,
                    }}
                    onClick={() => setTimerPaused((p) => !p)}
                    title="Пробел — пауза или продолжить"
                  >
                    <IconTimer size={16} />
                    <span>{remaining === 0 ? 'Время вышло' : `${remaining} с`}</span>
                    {remaining > 0 && (timerPaused ? <IconPlay size={14} /> : <IconPause size={14} />)}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => {
                      setRemaining(timerSeconds);
                      setTimerPaused(false);
                    }}
                    title="Сбросить таймер"
                    aria-label="Сбросить таймер"
                  >
                    <IconRestart size={16} />
                  </button>
                </>
              )}

              <button
                type="button"
                className="icon-btn"
                onClick={() => handleClose(activeQuestion.stage === 'question')}
                title="Закрыть (Esc)"
                aria-label="Закрыть вопрос"
              >
                <IconClose size={18} />
              </button>
            </div>
          </div>

          {activeQuestion.stage === 'question' && timerSeconds > 0 && (
            <div className="timer-rail">
              <div
                className={`timer-fill ${isUrgent ? 'is-urgent' : ''}`}
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
          )}

          {activeQuestion.stage === 'question' &&
            activeQuestion.stealMode &&
            !activeQuestion.resolvedByTeamId &&
            remainingTeamsCount > 0 && (
              <div className="steal-bar">
                Перехват — выберите команду, которая готова ответить
              </div>
            )}
        </div>

        <div className={`question-body ${activeQuestion.answerRevealed ? 'has-answer' : ''}`}>
          {activeQuestion.stage === 'special-setup' ? (
            <div className="special-card">
              <div className="special-card-head">
                <div className="special-card-title-group">
                  <div className="special-icon-box">
                    {question.type === 'cat' && <IconCat size={24} />}
                    {question.type === 'auction' && <IconAuction size={24} />}
                    {question.type === 'bonus' && <IconBonus size={24} />}
                  </div>
                  <div>
                    <h2 className="special-heading">
                      {question.type === 'cat'
                        ? 'Кот в мешке'
                        : question.type === 'auction'
                          ? 'Аукцион'
                          : 'Вопрос ×2'}
                    </h2>
                    {question.type === 'cat' && question.catTheme && (
                      <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 4 }}>
                        Тема: {question.catTheme}
                      </div>
                    )}
                  </div>
                </div>
                <span className="meta-tag is-accent tabular" style={{ height: 32, padding: '0 12px', fontSize: 14 }}>
                  {question.type === 'auction'
                    ? auctionBid
                    : question.type === 'bonus'
                      ? question.value * 2
                      : question.value}
                </span>
              </div>

              <p className="special-text">
                {question.type === 'cat'
                  ? 'Передайте этот вопрос одной из команд. Отвечать сможет только выбранная команда.'
                  : question.type === 'auction'
                    ? 'Выберите команду, выигравшую торги, и установите сумму ставки.'
                    : `Стоимость удвоена до ${question.value * 2}. За неверный ответ баллы не списываются.`}
              </p>

              {question.type !== 'bonus' && (
                <div className="special-team-cards">
                  {teams.map((team) => {
                    const selected = specialTeamId === team.id;
                    return (
                      <button
                        key={team.id}
                        type="button"
                        className={`special-team-card ${selected ? 'is-selected' : ''}`}
                        onClick={() => setSpecialTeamId(team.id)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                          <span className="special-team-card-name">{team.name}</span>
                          {selected && (
                            <span style={{ color: 'var(--accent)', display: 'inline-flex' }}>
                              <IconCheck size={16} />
                            </span>
                          )}
                        </div>
                        <span className="special-team-card-score tabular">Счёт: {team.score}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {question.type === 'auction' && (
                <div className="bid-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Ставка</span>
                    <span className="tabular" style={{ fontSize: 24, fontWeight: 500, color: 'var(--accent)' }}>
                      {auctionBid}
                    </span>
                  </div>

                  {auctionBounds.max > auctionBounds.min && (
                    <CustomSlider
                      min={auctionBounds.min}
                      max={auctionBounds.max}
                      step={50}
                      value={auctionBid}
                      ariaLabel="Ставка аукциона"
                      onChange={setAuctionBid}
                    />
                  )}

                  <div className="footer-group" style={{ justifyContent: 'center' }}>
                    <button
                      type="button"
                      className="btn btn-secondary tabular"
                      style={{ height: 32, padding: '0 12px', fontSize: 12 }}
                      onClick={() => setAuctionBid(auctionBounds.min)}
                    >
                      Номинал ({auctionBounds.min})
                    </button>
                    {auctionBounds.max > auctionBounds.min && (
                      <>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ height: 32, padding: '0 12px', fontSize: 12 }}
                          onClick={() =>
                            setAuctionBid(Math.max(auctionBounds.min, Math.round((auctionBounds.min + auctionBounds.max) / 2)))
                          }
                        >
                          Половина
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary tabular"
                          style={{ height: 32, padding: '0 12px', fontSize: 12 }}
                          onClick={() => setAuctionBid(auctionBounds.max)}
                        >
                          Ва-банк ({auctionBounds.max})
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className="special-card-actions">
                {question.type === 'cat' ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={rollingRandom}
                    onClick={pickRandomOther}
                  >
                    <IconDice size={16} />
                    <span>{rollingRandom ? 'Выбираем…' : 'Случайный выбор'}</span>
                  </button>
                ) : (
                  <div />
                )}

                <button
                  type="button"
                  className="btn btn-accent"
                  disabled={rollingRandom}
                  onClick={() =>
                    onConfirmSpecial(
                      question.type === 'bonus' ? activeTeamId : specialTeamId,
                      question.type === 'auction'
                        ? auctionBid
                        : question.type === 'bonus'
                          ? question.value * 2
                          : question.value,
                    )
                  }
                >
                  <IconPlay size={16} />
                  <span>Открыть вопрос</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                className={hasPromptAndMedia ? 'question-split' : undefined}
                style={{
                  width: '100%',
                  display: hasPromptAndMedia ? undefined : 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 24,
                }}
              >
                {question.media && renderMedia(question.media, false)}
                {question.prompt && (
                  <div className="question-prompt-card">
                    <div className="question-prompt-eyebrow">
                      <span className="question-prompt-dot" />
                      <span>{category.title}</span>
                      <span className="question-prompt-sep">·</span>
                      <span className="question-prompt-points tabular">
                        {activeQuestion.effectiveValue} очков
                      </span>
                    </div>
                    <p className="question-prompt is-in-card">{question.prompt}</p>
                  </div>
                )}
              </div>

              {activeQuestion.answerRevealed && (
                <div
                  className={`answer-card ${question.answerMedia?.type === 'image' ? 'has-bg-image' : ''}`}
                  onClick={
                    question.answerMedia?.type === 'image'
                      ? () => setZoomedImage(question.answerMedia!.src)
                      : undefined
                  }
                  title={
                    question.answerMedia?.type === 'image'
                      ? 'Нажмите, чтобы открыть фото целиком'
                      : undefined
                  }
                >
                  {question.answerMedia && question.answerMedia.type === 'image' && (
                    <>
                      <img
                        src={question.answerMedia.src}
                        alt={question.answerMedia.alt ?? 'Иллюстрация к ответу'}
                        className="answer-bg-img"
                      />
                      <div className="answer-bg-scrim" aria-hidden="true" />
                    </>
                  )}
                  <div className="answer-content">
                    <div className="answer-label">Ответ</div>
                    <div className="answer-value">{question.answer}</div>
                  </div>
                  {question.answerMedia && question.answerMedia.type === 'image' && (
                    <span className="answer-bg-zoom" aria-hidden="true">
                      <IconExpand size={16} />
                    </span>
                  )}
                  {question.answerMedia && question.answerMedia.type !== 'image' && (
                    <div style={{ maxWidth: 320, width: '100%' }}>
                      {renderMedia(question.answerMedia, true)}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {activeQuestion.stage === 'question' && (
          <div className="question-footer">
            <div className="footer-group">
              {teams.map((team, idx) => {
                const isWrong = activeQuestion.wrongTeamIds.includes(team.id);
                const isLockedBeforeSteal =
                  !activeQuestion.stealMode && team.id !== activeQuestion.ownerTeamId;
                const isLocked =
                  isLockedBeforeSteal ||
                  Boolean(activeQuestion.assignedTeamId && activeQuestion.assignedTeamId !== team.id) ||
                  Boolean(activeQuestion.resolvedByTeamId && activeQuestion.resolvedByTeamId !== team.id);
                const isSelected = activeQuestion.selectedTeamId === team.id;
                const isStealCandidate =
                  activeQuestion.stealMode &&
                  !isWrong &&
                  !isLocked &&
                  !activeQuestion.resolvedByTeamId &&
                  !activeQuestion.selectedTeamId;

                return (
                  <button
                    key={team.id}
                    type="button"
                    className={`team-chip ${isSelected ? 'is-selected' : ''} ${isWrong ? 'is-wrong' : ''} ${isStealCandidate ? 'is-steal' : ''}`}
                    disabled={
                      isWrong ||
                      isLocked ||
                      !activeQuestion.stealMode ||
                      Boolean(activeQuestion.resolvedByTeamId)
                    }
                    onClick={() => onSelectAnsweringTeam(isSelected ? null : team.id)}
                  >
                    <span className="keycap tabular">{idx + 1}</span>
                    <span>{team.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="footer-group">
              {!activeQuestion.resolvedByTeamId && (
                <>
                  {canPassToSteal && (
                    <button
                      type="button"
                      className="btn btn-steal"
                      title="Передать на перехват без штрафа (P)"
                      onClick={() => {
                        if (activeQuestion.selectedTeamId) {
                          onPassToSteal(activeQuestion.selectedTeamId);
                        }
                      }}
                    >
                      <span>Не знают</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-negative tabular"
                    disabled={!activeQuestion.selectedTeamId}
                    onClick={() => {
                      if (activeQuestion.selectedTeamId) {
                        onJudgeAnswer(activeQuestion.selectedTeamId, false);
                      }
                    }}
                  >
                    <IconClose size={16} />
                    <span>{wrongLabel}</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-positive tabular"
                    disabled={!activeQuestion.selectedTeamId}
                    onClick={() => {
                      if (activeQuestion.selectedTeamId) {
                        stopAllMedia();
                        onJudgeAnswer(activeQuestion.selectedTeamId, true);
                      }
                    }}
                  >
                    <IconCheck size={16} />
                    <span>Верно (+{activeQuestion.effectiveValue})</span>
                  </button>
                </>
              )}

              {!activeQuestion.answerRevealed && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    if (question.answerMedia && question.answerMedia.type !== 'image') {
                      stopAllMedia();
                    }
                    onRevealAnswer();
                  }}
                >
                  <IconEye size={16} />
                  <span>Ответ</span>
                </button>
              )}

              <button
                type="button"
                className={`btn ${activeQuestion.resolvedByTeamId || activeQuestion.answerRevealed ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => handleClose(true)}
              >
                <span>
                  {activeQuestion.resolvedByTeamId || activeQuestion.answerRevealed
                    ? 'На поле'
                    : 'Пропустить'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      {zoomedImage && (
        <div className="lightbox" onClick={() => setZoomedImage(null)}>
          <img src={zoomedImage} alt="Увеличенное изображение" />
        </div>
      )}
    </div>
  );
};
