import React, { useEffect, useRef, useState } from 'react';
import type { ActiveQuestionState, Category, MediaAsset, Question, Team } from '../types/game';
import { getAuctionBounds } from '../engine/gameReducer';
import { CustomSlider } from './CustomSlider';
import { AudioPlayer } from './MediaView';
import { FormattedPrompt } from './FormattedPrompt';
import { GeometryDiagram, hasGeometryDiagram } from './GeometryDiagram';
import { MathText } from './MathText';
import { M3Shape, M3WavyTimer } from './M3Shapes';
import { fireCorrectConfetti } from '../engine/confetti';
import { playTimeoutSound } from '../engine/sound';
import {
  IconAuction,
  IconBonus,
  IconCat,
  IconCheck,
  IconChoices,
  IconClose,
  IconDice,
  IconExpand,
  IconEye,
  IconGift,
  IconPause,
  IconPlay,
  IconRestart,
  IconTimer,
  IconZap,
} from './Icons';

const BLITZ_SECONDS = 10;
const AUCTION_OUTBID_SECONDS = 10;
const BLITZ_REWARD = 100;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

interface QuestionStageProps {
  activeQuestion: ActiveQuestionState;
  category: Category;
  question: Question;
  teams: Team[];
  activeTeamId: string;
  timerSeconds: number;
  onConfirmSpecial: (teamId: string, value: number) => void;
  onActivateRiskOptions: () => void;
  onResolveSpecialScore: (teamId: string, delta: number, correctDelta?: number) => void;
  onSelectAnsweringTeam: (teamId: string | null) => void;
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
  onActivateRiskOptions,
  onResolveSpecialScore,
  onSelectAnsweringTeam,
  onRevealAnswer,
  onJudgeAnswer,
  onClose,
}) => {
  const isBlitz = question.type === 'blitz';
  const isLucky = question.type === 'lucky';
  const isRisk = question.type === 'risk';
  const effectiveTimerSeconds = isBlitz ? BLITZ_SECONDS : timerSeconds;

  const [remaining, setRemaining] = useState(effectiveTimerSeconds);
  const [timerPaused, setTimerPaused] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  // Blitz local progression (3 mini-questions of 15s each)
  const blitzItems =
    category.blitzQuestions && category.blitzQuestions.length > 0
      ? category.blitzQuestions
      : [{ prompt: question.prompt, answer: question.answer }];
  const [blitzIndex, setBlitzIndex] = useState(0);
  const [blitzAnswerShown, setBlitzAnswerShown] = useState(false);
  const [blitzResults, setBlitzResults] = useState<Array<'correct' | 'wrong'>>([]);
  const blitzDone = isBlitz && blitzIndex >= blitzItems.length;
  const currentBlitzItem = blitzItems[blitzIndex] ?? null;
  const blitzCorrectCount = blitzResults.filter((r) => r === 'correct').length;
  const blitzEarned = blitzCorrectCount * BLITZ_REWARD;

  useEffect(() => {
    if (isLucky) {
      fireCorrectConfetti();
    }
  }, [isLucky]);

  // Reset 15s timer on each new Blitz step
  useEffect(() => {
    if (!isBlitz || activeQuestion.stage !== 'question' || blitzDone) return;
    setRemaining(BLITZ_SECONDS);
    setTimerPaused(false);
    setBlitzAnswerShown(false);
  }, [isBlitz, activeQuestion.stage, blitzIndex, blitzDone]);

  const defaultSpecialTeamId =
    question.type === 'cat'
      ? teams.find((t) => t.id !== activeTeamId)?.id ?? teams[0].id
      : activeTeamId;
  const [specialTeamId, setSpecialTeamId] = useState(defaultSpecialTeamId);
  // Live multi-team auction state (10s outbid timer that pauses while dragging sliders)
  const [auctionBids, setAuctionBids] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    teams.forEach((t) => {
      init[t.id] = t.id === activeTeamId ? question.value : 0;
    });
    return init;
  });
  const [auctionLeaderId, setAuctionLeaderId] = useState<string>(activeTeamId);
  const [auctionTimer, setAuctionTimer] = useState<number>(AUCTION_OUTBID_SECONDS);
  const [auctionTimerActive, setAuctionTimerActive] = useState<boolean>(false);
  const [auctionDragging, setAuctionDragging] = useState<boolean>(false);

  const auctionHighestBid = Math.max(question.value, auctionBids[auctionLeaderId] ?? question.value);
  const auctionLeaderTeam = teams.find((t) => t.id === auctionLeaderId) ?? teams[0];
  const auctionEnded = question.type === 'auction' && auctionTimerActive && auctionTimer === 0;

  const updateTeamAuctionBid = (teamId: string, rawValue: number) => {
    const team = teams.find((t) => t.id === teamId);
    if (!team) return;
    const bounds = getAuctionBounds(question.value, team.score);
    const nextVal = rawValue <= 0 ? 0 : Math.max(bounds.min, Math.min(bounds.max, rawValue));

    setAuctionBids((prev) => {
      const updated = { ...prev, [teamId]: nextVal };
      let bestId = auctionLeaderId;
      let bestBid = updated[bestId] ?? 0;
      for (const t of teams) {
        const b = updated[t.id] ?? 0;
        if (b > bestBid) {
          bestBid = b;
          bestId = t.id;
        }
      }
      if (bestBid < question.value) {
        updated[activeTeamId] = question.value;
        bestId = activeTeamId;
      }
      setAuctionLeaderId(bestId);
      return updated;
    });

    setAuctionTimer(AUCTION_OUTBID_SECONDS);
    setAuctionTimerActive(true);
  };

  useEffect(() => {
    if (
      activeQuestion.stage !== 'special-setup' ||
      question.type !== 'auction' ||
      !auctionTimerActive ||
      auctionDragging ||
      auctionTimer <= 0
    ) {
      return;
    }

    const id = window.setInterval(() => {
      setAuctionTimer((prev) => {
        if (prev === 1) {
          playTimeoutSound();
        }
        return Math.max(0, prev - 1);
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    activeQuestion.stage,
    question.type,
    auctionTimerActive,
    auctionDragging,
    auctionTimer,
  ]);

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
      effectiveTimerSeconds <= 0 ||
      timerPaused ||
      !hasAnsweringTeam ||
      (isBlitz ? blitzDone || blitzAnswerShown : activeQuestion.answerRevealed || Boolean(activeQuestion.resolvedByTeamId)) ||
      remaining <= 0
    ) {
      return;
    }

    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev === 1) {
          playTimeoutSound();
        }
        return Math.max(0, prev - 1);
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    activeQuestion.stage,
    activeQuestion.answerRevealed,
    activeQuestion.resolvedByTeamId,
    blitzAnswerShown,
    blitzDone,
    effectiveTimerSeconds,
    hasAnsweringTeam,
    isBlitz,
    remaining,
    timerPaused,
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
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeQuestion,
    onClose,
    onJudgeAnswer,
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

  const progressRatio = effectiveTimerSeconds > 0 ? remaining / effectiveTimerSeconds : 1;
  const isUrgent = effectiveTimerSeconds > 0 && remaining <= 5;
  const isTimedOut =
    activeQuestion.stage === 'question' &&
    effectiveTimerSeconds > 0 &&
    remaining === 0 &&
    !(isBlitz ? blitzDone : Boolean(activeQuestion.resolvedByTeamId));
  const showGeoDiagram = !question.media && hasGeometryDiagram(question.id);
  const hasPromptAndMedia = Boolean(question.prompt && (question.media || showGeoDiagram));

  const handleBlitzJudge = (isCorrect: boolean) => {
    if (isCorrect) fireCorrectConfetti();
    setBlitzResults((prev) => [...prev, isCorrect ? 'correct' : 'wrong']);
    setBlitzIndex((prev) => prev + 1);
  };

  const ownerTeam = teams.find((t) => t.id === activeQuestion.ownerTeamId);
  const remainingTeamsCount = teams.filter(
    (t) =>
      !activeQuestion.wrongTeamIds.includes(t.id) &&
      (!activeQuestion.assignedTeamId || activeQuestion.assignedTeamId === t.id),
  ).length;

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

  const isPanelBgReveal =
    (question.id === 'slay-400' || question.id === 'people-400') &&
    activeQuestion.answerRevealed &&
    question.answerMedia?.type === 'image';

  return (
    <div className="modal-backdrop">
      <div
        className={`question-panel ${isPanelBgReveal ? 'has-reveal-bg' : ''}`}
        role="dialog"
        aria-modal="true"
      >
        {isPanelBgReveal && question.answerMedia && (
          <>
            <img
              src={question.answerMedia.src}
              alt={question.answerMedia.alt ?? 'Фон ответа'}
              className="question-panel-bg-img"
            />
            <div className="question-panel-bg-scrim" aria-hidden="true" />
          </>
        )}
        <div className="question-panel-top">
          <div className="question-header">
            <div className="question-meta">
              <span className="meta-tag">
                {question.type === 'cat' && question.catTheme
                  ? `${category.title} · ${question.catTheme}`
                  : category.title}
              </span>
              <span className="meta-tag is-accent tabular">
                {isLucky ? `+${activeQuestion.luckyBonus ?? 150}` : isBlitz ? `Блиц · +${blitzEarned}` : activeQuestion.effectiveValue}
              </span>
              {question.type === 'cat' && <span className="meta-tag">Кот в мешке</span>}
              {question.type === 'auction' && <span className="meta-tag">Аукцион</span>}
              {question.type === 'bonus' && <span className="meta-tag">Вопрос ×2</span>}
              {question.type === 'blitz' && <span className="meta-tag">Блиц · 10 с</span>}
              {question.type === 'lucky' && <span className="meta-tag">Счастливый билет</span>}
              {question.type === 'risk' && <span className="meta-tag">Риск 50/50</span>}
              {activeQuestion.stage === 'question' && ownerTeam && !activeQuestion.stealMode && (
                <span className="meta-tag">Отвечает: {ownerTeam.name}</span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {activeQuestion.stage === 'question' && effectiveTimerSeconds > 0 && !blitzDone && (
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
                      setRemaining(effectiveTimerSeconds);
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

          {activeQuestion.stage === 'question' && effectiveTimerSeconds > 0 && !blitzDone && (
            <M3WavyTimer
              progress={progressRatio}
              urgent={isUrgent}
              paused={
                timerPaused ||
                (isBlitz
                  ? blitzAnswerShown
                  : activeQuestion.answerRevealed || Boolean(activeQuestion.resolvedByTeamId))
              }
            />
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
          {activeQuestion.stage === 'special-setup' && isLucky ? (
            <div className="special-card m3-lucky-card">
              <div className="m3-lucky-badge">
                <M3Shape name="sunny12" size={76} fill="var(--primary-c)" spin="cw" />
                <span className="m3-lucky-icon">
                  <IconGift size={32} />
                </span>
              </div>
              <span className="meta-tag is-accent">Счастливый билет</span>
              <h2 className="special-heading">Подарок для команды «{ownerTeam?.name ?? 'Команда'}»!</h2>
              <div className="m3-lucky-amount tabular">+{activeQuestion.luckyBonus ?? 150}</div>
              <p className="special-text" style={{ textAlign: 'center', maxWidth: 440 }}>
                Без вопроса и без риска — очки сразу идут в копилку команды.
              </p>
              <button
                type="button"
                className="btn btn-accent btn-lg"
                onClick={() =>
                  onResolveSpecialScore(
                    activeQuestion.ownerTeamId,
                    activeQuestion.luckyBonus ?? 150,
                    0,
                  )
                }
              >
                <IconCheck size={20} />
                <span>Забрать +{activeQuestion.luckyBonus ?? 150}</span>
              </button>
            </div>
          ) : activeQuestion.stage === 'special-setup' && isBlitz ? (
            <div className="special-card">
              <div className="special-card-head">
                <div className="special-card-title-group">
                  <div className="special-icon-box">
                    <IconZap size={24} />
                  </div>
                  <div>
                    <h2 className="special-heading">Блиц · {blitzItems.length} вопроса</h2>
                    <div style={{ fontSize: 13, color: 'var(--accent)', marginTop: 4 }}>
                      Тема: {category.title} · Отвечает {ownerTeam?.name ?? 'Команда'}
                    </div>
                  </div>
                </div>
                <span className="meta-tag is-accent tabular">
                  до +{blitzItems.length * BLITZ_REWARD}
                </span>
              </div>

              <p className="special-text">
                {blitzItems.length} быстрых вопроса подряд по {BLITZ_SECONDS} секунд на каждый. За каждый верный ответ +{BLITZ_REWARD} очков, за ошибку штраф равен нулю.
              </p>

              <div className="special-card-actions">
                <div />
                <button
                  type="button"
                  className="btn btn-accent btn-lg"
                  onClick={() => onConfirmSpecial(activeQuestion.ownerTeamId, BLITZ_REWARD)}
                >
                  <IconPlay size={18} />
                  <span>Начать блиц</span>
                </button>
              </div>
            </div>
          ) : activeQuestion.stage === 'special-setup' && question.type === 'auction' ? (
            <div className="special-card m3-auction-card">
              <div className="special-card-head">
                <div className="special-card-title-group">
                  <div className="special-icon-box">
                    <IconAuction size={24} />
                  </div>
                  <div>
                    <h2 className="special-heading">Аукцион</h2>
                    <div style={{ fontSize: 13, color: 'var(--accent)', marginTop: 4 }}>
                      Лидирует: {auctionLeaderTeam.name} · Ставка {auctionHighestBid}
                    </div>
                  </div>
                </div>
                <span className="meta-tag is-accent tabular">
                  {auctionDragging
                    ? 'Меняем ставку…'
                    : auctionEnded
                      ? 'Торги окончены'
                      : auctionTimerActive
                        ? `Перебить: ${auctionTimer} с`
                        : `${AUCTION_OUTBID_SECONDS} с на перебитие`}
                </span>
              </div>

              <div className="m3-auction-timer-wrap">
                <M3WavyTimer
                  progress={auctionTimer / AUCTION_OUTBID_SECONDS}
                  urgent={auctionTimerActive && auctionTimer <= 3}
                  paused={!auctionTimerActive || auctionDragging || auctionEnded}
                />
              </div>

              {auctionEnded && (
                <div className="m3-timeout-banner" role="alert">
                  <IconTimer size={26} />
                  <span>Время вышло! Побеждает {auctionLeaderTeam.name} ({auctionHighestBid})</span>
                </div>
              )}

              <div className="m3-auction-grid">
                {teams.map((team) => {
                  const bounds = getAuctionBounds(question.value, team.score);
                  const teamBid = auctionBids[team.id] ?? 0;
                  const isLeader = team.id === auctionLeaderId;
                  const canOutbid = !isLeader && auctionHighestBid + 50 <= bounds.max;

                  return (
                    <div
                      key={team.id}
                      className={`m3-auction-team ${isLeader ? 'is-leader' : ''}`}
                    >
                      <div className="m3-auction-team-head">
                        <div>
                          <div className="m3-auction-team-name">{team.name}</div>
                          <div className="m3-auction-team-score tabular">Счёт: {team.score}</div>
                        </div>
                        <span className="m3-auction-team-bid tabular">
                          {teamBid > 0 ? teamBid : '—'}
                        </span>
                      </div>

                      <CustomSlider
                        min={0}
                        max={bounds.max}
                        step={50}
                        value={teamBid}
                        ariaLabel={`Ставка команды ${team.name}`}
                        onDragStateChange={setAuctionDragging}
                        onChange={(val) => updateTeamAuctionBid(team.id, val)}
                      />

                      <div className="m3-auction-team-actions">
                        <button
                          type="button"
                          className="btn btn-secondary bid-preset-btn tabular"
                          disabled={!canOutbid}
                          onClick={() => updateTeamAuctionBid(team.id, auctionHighestBid + 50)}
                        >
                          +50 ({auctionHighestBid + 50})
                        </button>
                        {bounds.max > question.value && (
                          <button
                            type="button"
                            className="btn btn-secondary bid-preset-btn tabular"
                            onClick={() => updateTeamAuctionBid(team.id, bounds.max)}
                          >
                            Ва-банк ({bounds.max})
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="special-card-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setAuctionTimer(AUCTION_OUTBID_SECONDS);
                    setAuctionTimerActive(true);
                  }}
                >
                  <IconRestart size={16} />
                  <span>Сбросить 10 с</span>
                </button>

                <button
                  type="button"
                  className="btn btn-accent btn-lg"
                  onClick={() => onConfirmSpecial(auctionLeaderId, auctionHighestBid)}
                >
                  <IconPlay size={18} />
                  <span>Открыть вопрос ({auctionLeaderTeam.name} · {auctionHighestBid})</span>
                </button>
              </div>
            </div>
          ) : activeQuestion.stage === 'special-setup' ? (
            <div className="special-card">
              <div className="special-card-head">
                <div className="special-card-title-group">
                  <div className="special-icon-box">
                    {question.type === 'cat' && <IconCat size={24} />}
                    {question.type === 'bonus' && <IconBonus size={24} />}
                  </div>
                  <div>
                    <h2 className="special-heading">
                      {question.type === 'cat' ? 'Кот в мешке' : 'Вопрос ×2'}
                    </h2>
                    {question.type === 'cat' && question.catTheme && (
                      <div style={{ fontSize: 13, color: 'var(--accent)', marginTop: 4 }}>
                        Тема: {question.catTheme}
                      </div>
                    )}
                  </div>
                </div>
                <span className="meta-tag is-accent tabular" style={{ height: 32, padding: '0 12px', fontSize: 14 }}>
                  {question.type === 'bonus' ? question.value * 2 : question.value}
                </span>
              </div>

              <p className="special-text">
                {question.type === 'cat'
                  ? `Команда «${ownerTeam?.name ?? 'Команда'}» открыла Кота в мешке и обязана передать этот вопрос другой команде.`
                  : `Стоимость удвоена до ${question.value * 2}. За неверный ответ баллы не списываются.`}
              </p>

              {question.type === 'cat' && (
                <div className="special-team-cards">
                  {teams
                    .filter((team) => teams.length <= 1 || team.id !== activeTeamId)
                    .map((team) => {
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
                  disabled={rollingRandom || (question.type === 'cat' && teams.length > 1 && specialTeamId === activeTeamId)}
                  onClick={() =>
                    onConfirmSpecial(
                      question.type === 'bonus' ? activeTeamId : specialTeamId,
                      question.type === 'bonus' ? question.value * 2 : question.value,
                    )
                  }
                >
                  <IconPlay size={16} />
                  <span>Открыть вопрос</span>
                </button>
              </div>
            </div>
          ) : isBlitz ? (
            blitzDone ? (
              <div className="special-card m3-lucky-card">
                <div className="special-icon-box">
                  <IconZap size={26} />
                </div>
                <span className="meta-tag is-accent">Блиц завершён</span>
                <h2 className="special-heading">
                  Верно: {blitzCorrectCount} из {blitzItems.length}
                </h2>
                <div className="m3-lucky-amount tabular">
                  {blitzEarned > 0 ? `+${blitzEarned}` : '0'}
                </div>
                <div className="m3-blitz-steps">
                  {blitzResults.map((res, idx) => (
                    <span
                      key={idx}
                      className={`m3-blitz-step ${res === 'correct' ? 'is-ok' : 'is-miss'}`}
                    >
                      {res === 'correct' ? <IconCheck size={14} /> : <IconClose size={14} />}
                      <span>Вопрос {idx + 1}</span>
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-accent btn-lg"
                  onClick={() =>
                    onResolveSpecialScore(
                      activeQuestion.ownerTeamId,
                      blitzEarned,
                      blitzCorrectCount,
                    )
                  }
                >
                  <IconCheck size={20} />
                  <span>Завершить ({blitzEarned > 0 ? `+${blitzEarned}` : '0'})</span>
                </button>
              </div>
            ) : (
              <>
                <div className="m3-blitz-steps">
                  {blitzItems.map((_, idx) => {
                    const res = blitzResults[idx];
                    const isCurrent = idx === blitzIndex;
                    return (
                      <span
                        key={idx}
                        className={`m3-blitz-step ${isCurrent ? 'is-current' : ''} ${res === 'correct' ? 'is-ok' : res === 'wrong' ? 'is-miss' : ''}`}
                      >
                        {res === 'correct' ? <IconCheck size={14} /> : res === 'wrong' ? <IconClose size={14} /> : null}
                        <span>Вопрос {idx + 1} из {blitzItems.length}</span>
                      </span>
                    );
                  })}
                </div>

                {isTimedOut && (
                  <div className="m3-timeout-banner" role="alert">
                    <IconTimer size={28} />
                    <span>Время вышло!</span>
                  </div>
                )}

                {currentBlitzItem && (
                  <div className="question-prompt-card">
                    <div className="question-prompt-eyebrow">
                      <span className="question-prompt-dot" />
                      <span>Блиц · {category.title}</span>
                      <span className="question-prompt-sep">·</span>
                      <span className="question-prompt-points tabular">+{BLITZ_REWARD} очков</span>
                    </div>
                    <FormattedPrompt
                      text={currentBlitzItem.prompt}
                      className="question-prompt is-in-card"
                    />
                  </div>
                )}

                {blitzAnswerShown && currentBlitzItem && (
                  <div className="answer-card">
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="answer-label">Ответ</div>
                      <div className="answer-value">{currentBlitzItem.answer}</div>
                    </div>
                  </div>
                )}
              </>
            )
          ) : (
            <>
              {isTimedOut && (
                <div className="m3-timeout-banner" role="alert">
                  <IconTimer size={28} />
                  <span>Время вышло!</span>
                </div>
              )}

              <div
                className={hasPromptAndMedia ? (showGeoDiagram ? 'question-split is-geo' : 'question-split') : undefined}
                style={{
                  width: '100%',
                  display: hasPromptAndMedia ? undefined : 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 24,
                }}
              >
                {question.media && renderMedia(question.media, false)}
                {showGeoDiagram && <GeometryDiagram id={question.id} />}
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
                    <FormattedPrompt
                      text={question.prompt}
                      className="question-prompt is-in-card"
                    />
                  </div>
                )}
              </div>

              {isRisk && question.options && question.options.length >= 2 && (
                activeQuestion.riskOptionsUsed ? (
                  <div className="final-options-grid">
                    {question.options.slice(0, 4).map((opt, idx) => {
                      const isCorrect =
                        activeQuestion.answerRevealed && question.correctOptionIndex === idx;
                      const isDimmed =
                        activeQuestion.answerRevealed &&
                        question.correctOptionIndex !== undefined &&
                        question.correctOptionIndex !== idx;
                      return (
                        <div
                          key={idx}
                          className={`final-option-card ${isCorrect ? 'is-correct' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                        >
                          <span className="final-option-letter">
                            {isCorrect ? <IconCheck size={16} /> : OPTION_LETTERS[idx] ?? idx + 1}
                          </span>
                          <span className="final-option-text">
                            <MathText text={opt} />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  !activeQuestion.answerRevealed && !activeQuestion.resolvedByTeamId && (
                    <div className="m3-risk-bar">
                      <button
                        type="button"
                        className="btn btn-tonal"
                        onClick={onActivateRiskOptions}
                      >
                        <IconChoices size={18} />
                        <span>
                          Открыть 4 варианта (за {Math.max(10, Math.round(activeQuestion.effectiveValue / 2))} очков)
                        </span>
                      </button>
                    </div>
                  )
                )
              )}

              {activeQuestion.answerRevealed && (
                <div className="answer-card">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="answer-label">Ответ</div>
                    <div className="answer-value">
                      <MathText text={question.answer} />
                    </div>
                    {question.solution && (
                      <div className="answer-solution">
                        <span className="answer-solution-tag">Решение</span>
                        <span className="answer-solution-text tabular">
                          <MathText text={question.solution} />
                        </span>
                      </div>
                    )}
                  </div>
                  {question.answerMedia &&
                    question.answerMedia.type === 'image' &&
                    !isPanelBgReveal && (
                      <img
                        src={question.answerMedia.src}
                        alt={question.answerMedia.alt ?? 'Иллюстрация к ответу'}
                        className="answer-thumb"
                        onClick={() => setZoomedImage(question.answerMedia!.src)}
                      />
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

        {activeQuestion.stage === 'question' && isBlitz && !blitzDone && (
          <div className="question-footer">
            <div className="footer-group">
              <span className="meta-tag">Отвечает: {ownerTeam?.name ?? 'Команда'}</span>
              <span className="meta-tag is-accent tabular">Набрано: +{blitzEarned}</span>
            </div>
            <div className="footer-group">
              <button
                type="button"
                className="btn btn-negative"
                onClick={() => handleBlitzJudge(false)}
              >
                <IconClose size={16} />
                <span>Неверно (0)</span>
              </button>
              <button
                type="button"
                className="btn btn-positive tabular"
                onClick={() => handleBlitzJudge(true)}
              >
                <IconCheck size={16} />
                <span>Верно (+{BLITZ_REWARD})</span>
              </button>
              {!blitzAnswerShown && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setBlitzAnswerShown(true)}
                >
                  <IconEye size={16} />
                  <span>Ответ</span>
                </button>
              )}
            </div>
          </div>
        )}

        {activeQuestion.stage === 'question' && !isBlitz && (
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
