import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { ARENA_MAP, MINI_GAME_MAP } from '../data/arenas';
import { pickBilaDialogue } from '../data/dialogue';
import {
  LOGIC_PUZZLE_QUESTIONS,
  NUMBER_CHALLENGE_QUESTIONS,
  PATTERN_DETECTIVE_QUESTIONS,
} from '../data/questionsBrain';
import {
  ESCAPE_CODE_QUESTIONS,
  RIDDLE_ROOM_QUESTIONS,
  WORD_DETECTIVE_QUESTIONS,
} from '../data/questionsMystery';
import { UNITED_TRIVIA_QUESTIONS } from '../data/questionsUnited';
import {
  BubblePopGame,
  BrickBreakerGame,
  EndlessRunnerGame,
  FlappyChallengeGame,
} from '../games/ArcadeGames';
import {
  ColorMatchGame,
  DrawingChallengeGame,
  ShapePuzzleGame,
  StoryBuilderGame,
} from '../games/CreativeGames';
import { MemoryGameEngine } from '../games/MemoryGameEngine';
import { MysteryHiddenClues } from '../games/MysteryHiddenClues';
import { QuizAndInputRunner } from '../games/QuizAndInputRunner';
import {
  SpeedTapGame,
  ReactionTestGame,
  CatchDodgeGame,
  ColorSwitchGame,
} from '../games/ReflexGames';
import {
  TicTacToeGame,
  TowerBuilderGame,
  TacticalChoiceGame,
  ResourceManagerGame,
} from '../games/StrategyGames';
import { GuessUnitedPlayerGame, PenaltyMasterGame } from '../games/UnitedGames';
import { soundEngine } from '../systems/audio';
import { GameplayPauseProvider } from '../systems/pauseContext';
import { getLevelKey, SessionOutcomeSummary } from '../systems/progression';
import { prepareQuizQuestion } from '../systems/randomizer';
import {
  ArenaId,
  DifficultyLabel,
  LevelSessionResult,
  MiniGameId,
  QuizQuestion,
  SavedGameState,
} from '../types/game';
import { BilaAvatar, BilaMood } from './Illustrations';
import { HeartsIndicator, ResultModal } from './SharedUI';

const LEVEL_DIFFICULTY_LABELS: DifficultyLabel[] = [
  'Easy',
  'Normal',
  'Medium',
  'Hard',
  'Expert',
];

const PURE_QUIZ_GAMES: MiniGameId[] = [
  'logic-puzzle',
  'number-challenge',
  'pattern-detective',
  'riddle-room',
  'word-detective',
  'escape-code',
  'united-trivia',
];

interface EngineSummary {
  won: boolean;
  score: number;
  correctCount: number;
  incorrectCount: number;
  remainingHearts: number;
  bonusStarCollected?: boolean;
}

interface GameplayHostProps {
  arenaId: ArenaId;
  gameId: MiniGameId;
  level: 1 | 2 | 3 | 4 | 5;
  state: SavedGameState;
  onVariationUsed: (gameId: MiniGameId, level: number, variationId: string) => void;
  onRecordResult: (result: LevelSessionResult) => SessionOutcomeSummary;
  onGrantBonusReward: (xp: number, coins: number) => void;
  onChangeLevel: (nextLevel: 1 | 2 | 3 | 4 | 5) => void;
  onBackToMiniGame: () => void;
  onBackToArena: () => void;
  onTriggerBirthdayUnlock: () => void;
}

export const GameplayHost: React.FC<GameplayHostProps> = ({
  arenaId,
  gameId,
  level,
  state,
  onVariationUsed,
  onRecordResult,
  onGrantBonusReward,
  onChangeLevel,
  onBackToMiniGame,
  onBackToArena,
  onTriggerBirthdayUnlock,
}) => {
  const arena = ARENA_MAP[arenaId];
  const game = MINI_GAME_MAP[gameId];
  const levelKey = getLevelKey(gameId, level);
  const supportsBonusQuiz = !PURE_QUIZ_GAMES.includes(gameId);
  const [sessionKey, setSessionKey] = useState(0);

  const sessionRecentIds = useMemo(() => {
    return [...(state.recentVariations[levelKey] ?? [])];
    // Intentionally snapshot recent variation history only when a new session begins
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId, level, sessionKey]);
  const [hearts, setHearts] = useState(3);
  const [justLostHeart, setJustLostHeart] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const elapsedSecondsRef = useRef(0);
  elapsedSecondsRef.current = elapsedSeconds;

  const [bilaText, setBilaText] = useState(() =>
    `Level ${level} (${LEVEL_DIFFICULTY_LABELS[level - 1]}) — ${game.levelTitles[level - 1]}. Fokus ya, Duta!`
  );
  const [bilaMood, setBilaMood] = useState<BilaMood>('happy');
  const [bilaNotifVisible, setBilaNotifVisible] = useState(true);
  const [bilaNotifKey, setBilaNotifKey] = useState(0);
  const bilaNotifTimerRef = useRef<number | null>(null);

  const [sessionResult, setSessionResult] = useState<LevelSessionResult | null>(null);
  const [sessionOutcome, setSessionOutcome] = useState<SessionOutcomeSummary | null>(null);

  // Mid-game Video-Style Bonus Quiz Modal State (for non-quiz action/arcade/board games)
  const [bonusQuizOpen, setBonusQuizOpen] = useState(false);
  const [bonusQuizUsed, setBonusQuizUsed] = useState(false);
  const [bonusSelected, setBonusSelected] = useState<string | null>(null);
  const [bonusFeedback, setBonusFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const pausedRef = useRef<boolean>(false);
  pausedRef.current = bonusQuizOpen || Boolean(sessionResult);

  const onRecordResultRef = useRef(onRecordResult);
  onRecordResultRef.current = onRecordResult;

  const onVariationUsedRef = useRef(onVariationUsed);
  onVariationUsedRef.current = onVariationUsed;

  const bonusQuestion: QuizQuestion = useMemo(() => {
    const allMcq = [
      ...LOGIC_PUZZLE_QUESTIONS,
      ...NUMBER_CHALLENGE_QUESTIONS,
      ...PATTERN_DETECTIVE_QUESTIONS,
      ...RIDDLE_ROOM_QUESTIONS,
      ...UNITED_TRIVIA_QUESTIONS,
    ].filter((q) => q.type === 'multiple-choice' && q.options.length >= 2);
    const levelMatches = allMcq.filter((q) => q.level === level);
    const pool = levelMatches.length > 0 ? levelMatches : allMcq;
    const picked = pool[(sessionKey * 7 + level * 3 + gameId.length) % pool.length];
    return prepareQuizQuestion(picked);
  }, [gameId, level, sessionKey]);

  const sessionStartRef = useRef<number>(Date.now());
  const heartTimerRef = useRef<number | null>(null);

  // Reset host session metrics whenever game/level/sessionKey changes
  useEffect(() => {
    setHearts(3);
    setJustLostHeart(false);
    setElapsedSeconds(0);
    setSessionResult(null);
    setSessionOutcome(null);
    setBonusQuizOpen(false);
    setBonusQuizUsed(false);
    setBonusSelected(null);
    setBonusFeedback('idle');
    sessionStartRef.current = Date.now();
    setBilaMood(arenaId === 'mystery-room' ? 'detective' : 'happy');
    setBilaText(
      `Level ${level}: ${game.levelTitles[level - 1]} — ${game.levelDescriptions[level - 1]}`
    );
    setBilaNotifVisible(true);
    setBilaNotifKey((k) => k + 1);
    if (bilaNotifTimerRef.current) window.clearTimeout(bilaNotifTimerRef.current);
    bilaNotifTimerRef.current = window.setTimeout(() => setBilaNotifVisible(false), 5200);
  }, [arenaId, game.levelDescriptions, game.levelTitles, gameId, level, sessionKey]);

  // Track elapsed play seconds while session is active and not paused
  useEffect(() => {
    if (sessionResult) return;
    const id = window.setInterval(() => {
      if (!pausedRef.current) {
        setElapsedSeconds((s) => s + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionResult, sessionKey]);

  useEffect(() => {
    return () => {
      if (heartTimerRef.current) window.clearTimeout(heartTimerRef.current);
      if (bilaNotifTimerRef.current) window.clearTimeout(bilaNotifTimerRef.current);
    };
  }, []);

  const handleHeartsChange = useCallback((nextHearts: number, justLost: boolean) => {
    setHearts(nextHearts);
    if (justLost) {
      if (nextHearts > 0) {
        soundEngine.playHeartLost();
      }
      setJustLostHeart(true);
      if (heartTimerRef.current) window.clearTimeout(heartTimerRef.current);
      heartTimerRef.current = window.setTimeout(() => setJustLostHeart(false), 600);
    }
  }, []);

  const handleBilaSpeak = useCallback(
    (msg: string, mood: 'happy' | 'teasing' | 'proud' | 'surprised' = 'happy') => {
      setBilaText(msg);
      setBilaMood(mood);
      setBilaNotifVisible(true);
      setBilaNotifKey((k) => k + 1);
      if (bilaNotifTimerRef.current) window.clearTimeout(bilaNotifTimerRef.current);
      bilaNotifTimerRef.current = window.setTimeout(() => setBilaNotifVisible(false), 5200);
    },
    []
  );

  const handleVariationUsed = useCallback(
    (variationId: string) => {
      onVariationUsedRef.current(gameId, level, variationId);
    },
    [gameId, level]
  );

  const handleComplete = useCallback(
    (summary: EngineSummary) => {
      const timeUsedSeconds = Math.max(1, elapsedSecondsRef.current || 1);
      const fullResult: LevelSessionResult = {
        gameId,
        arenaId,
        level,
        won: summary.won,
        score: summary.score,
        correctCount: summary.correctCount,
        incorrectCount: summary.incorrectCount,
        remainingHearts: summary.remainingHearts,
        timeUsedSeconds,
        bonusStarCollected: summary.bonusStarCollected,
      };
      const outcome = onRecordResultRef.current(fullResult);
      setSessionResult(fullResult);
      setSessionOutcome(outcome);

      if (summary.won) {
        if (outcome.newlyCompletedArena) {
          soundEngine.playAchievement();
        } else {
          soundEngine.playLevelUnlock();
        }
      } else {
        soundEngine.playGameOver();
      }
    },
    [arenaId, gameId, level]
  );

  const handleRestart = () => {
    soundEngine.playReset();
    setSessionKey((k) => k + 1);
  };

  const handleAnswerBonus = (opt: string) => {
    if (bonusFeedback !== 'idle') return;
    setBonusSelected(opt);
    if (opt === bonusQuestion.correctAnswer) {
      soundEngine.playCorrect();
      setBonusFeedback('correct');
      onGrantBonusReward(10, 15);
      handleBilaSpeak('Mantap! Bonus +10 XP dan +15 Coins langsung masuk!', 'proud');
    } else {
      soundEngine.playWrong();
      setBonusFeedback('wrong');
      handleBilaSpeak('Haha nyaris! Untung ini cuma soal bonus, lanjut main yuk!', 'teasing');
    }
  };

  const renderGameEngine = () => {
    const instanceKey = `${gameId}-L${level}-S${sessionKey}`;
    const commonProps = {
      level,
      recentIds: sessionRecentIds,
      onHeartsChange: handleHeartsChange,
      onBilaSpeak: handleBilaSpeak,
      onVariationUsed: handleVariationUsed,
      onComplete: handleComplete,
    };

    switch (gameId) {
      case 'memory-match':
        return (
          <MemoryGameEngine
            key={instanceKey}
            mode="brain"
            accentColor={arena.theme.accent}
            {...commonProps}
          />
        );
      case 'logic-puzzle':
        return (
          <QuizAndInputRunner
            key={instanceKey}
            questionsPool={LOGIC_PUZZLE_QUESTIONS}
            accentColor={arena.theme.accent}
            {...commonProps}
          />
        );
      case 'number-challenge':
        return (
          <QuizAndInputRunner
            key={instanceKey}
            questionsPool={NUMBER_CHALLENGE_QUESTIONS}
            accentColor={arena.theme.accent}
            {...commonProps}
          />
        );
      case 'pattern-detective':
        return (
          <QuizAndInputRunner
            key={instanceKey}
            questionsPool={PATTERN_DETECTIVE_QUESTIONS}
            accentColor={arena.theme.accent}
            {...commonProps}
          />
        );

      case 'speed-tap':
        return <SpeedTapGame key={instanceKey} {...commonProps} />;
      case 'reaction-test':
        return <ReactionTestGame key={instanceKey} {...commonProps} />;
      case 'catch-dodge':
        return <CatchDodgeGame key={instanceKey} {...commonProps} />;
      case 'color-switch':
        return <ColorSwitchGame key={instanceKey} {...commonProps} />;

      case 'riddle-room':
        return (
          <QuizAndInputRunner
            key={instanceKey}
            questionsPool={RIDDLE_ROOM_QUESTIONS}
            accentColor={arena.theme.accent}
            {...commonProps}
          />
        );
      case 'word-detective':
        return (
          <QuizAndInputRunner
            key={instanceKey}
            questionsPool={WORD_DETECTIVE_QUESTIONS}
            accentColor={arena.theme.accent}
            {...commonProps}
          />
        );
      case 'hidden-clues':
        return <MysteryHiddenClues key={instanceKey} {...commonProps} />;
      case 'escape-code':
        return (
          <QuizAndInputRunner
            key={instanceKey}
            questionsPool={ESCAPE_CODE_QUESTIONS}
            accentColor={arena.theme.accent}
            {...commonProps}
          />
        );

      case 'bubble-pop':
        return <BubblePopGame key={instanceKey} {...commonProps} />;
      case 'brick-breaker':
        return <BrickBreakerGame key={instanceKey} {...commonProps} />;
      case 'endless-runner':
        return <EndlessRunnerGame key={instanceKey} {...commonProps} />;
      case 'flappy-challenge':
        return <FlappyChallengeGame key={instanceKey} {...commonProps} />;

      case 'tic-tac-toe':
        return <TicTacToeGame key={instanceKey} {...commonProps} />;
      case 'tower-builder':
        return <TowerBuilderGame key={instanceKey} {...commonProps} />;
      case 'tactical-choice':
        return <TacticalChoiceGame key={instanceKey} {...commonProps} />;
      case 'resource-manager':
        return <ResourceManagerGame key={instanceKey} {...commonProps} />;

      case 'color-match':
        return <ColorMatchGame key={instanceKey} {...commonProps} />;
      case 'drawing-challenge':
        return <DrawingChallengeGame key={instanceKey} {...commonProps} />;
      case 'shape-puzzle':
        return <ShapePuzzleGame key={instanceKey} {...commonProps} />;
      case 'story-builder':
        return <StoryBuilderGame key={instanceKey} {...commonProps} />;

      case 'united-trivia':
        return (
          <QuizAndInputRunner
            key={instanceKey}
            questionsPool={UNITED_TRIVIA_QUESTIONS}
            accentColor={arena.theme.accent}
            {...commonProps}
          />
        );
      case 'guess-player':
        return <GuessUnitedPlayerGame key={instanceKey} {...commonProps} />;
      case 'united-memory':
        return (
          <MemoryGameEngine
            key={instanceKey}
            mode="united"
            accentColor={arena.theme.accent}
            {...commonProps}
          />
        );
      case 'penalty-master':
        return <PenaltyMasterGame key={instanceKey} {...commonProps} />;
    }
  };

  const resultBilaMessage = (() => {
    if (!sessionResult || !sessionOutcome) return '';
    if (!sessionResult.won) return pickBilaDialogue('failed');
    if (sessionOutcome.newlyCompletedArena) return pickBilaDialogue('arenaComplete');
    if (sessionOutcome.newlyCompletedMiniGame) return pickBilaDialogue('gameComplete');
    return pickBilaDialogue('levelComplete');
  })();

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const elapsedLabel = `${mins}:${secs.toString().padStart(2, '0')}`;

  return (
    <GameplayPauseProvider value={pausedRef}>
      <div
        className="min-h-[calc(100vh-3.5rem)] py-4 px-4 sm:px-6 transition-colors"
        style={{ backgroundColor: arena.theme.bg }}
      >
        {/* Floating Bila Notification Popup (always visible, never buried at bottom) */}
        <AnimatePresence>
          {bilaNotifVisible && !sessionResult && (
            <div className="fixed top-16 left-3 right-3 sm:left-auto sm:right-5 sm:w-[370px] z-40 pointer-events-none">
              <motion.div
                key={bilaNotifKey}
                initial={{ opacity: 0, y: -18, scale: 0.88 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.92 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className={`pointer-events-auto rounded-2xl px-3.5 py-2.5 shadow-xl border-2 flex items-start gap-2.5 backdrop-blur-xs ${
                  bilaMood === 'teasing'
                    ? 'bg-[#FFF5F2]/95 border-[#EF927E]'
                    : bilaMood === 'proud'
                      ? 'bg-[#F2FBF7]/95 border-[#65A887]'
                      : bilaMood === 'surprised'
                        ? 'bg-[#FFFBEB]/95 border-[#F2CF7A]'
                        : 'bg-white/95 border-[#8B78C6]'
                }`}
              >
                <div className="shrink-0 mt-0.5 animate-breathe-zoom">
                  <BilaAvatar mood={bilaMood} size={36} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8B78C6] font-display">
                      Notif Bila
                    </span>
                    <button
                      onClick={() => {
                        soundEngine.playNavClick();
                        setBilaNotifVisible(false);
                      }}
                      className="p-0.5 rounded-md text-[#777986] hover:text-[#202A44] hover:scale-110 cursor-pointer"
                      aria-label="Tutup notifikasi Bila"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs sm:text-[13px] font-semibold text-[#202A44] font-dialogue leading-snug mt-0.5">
                    “{bilaText}”
                  </p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div className="max-w-5xl mx-auto space-y-3 animate-enter-up">
          {/* Sleek Single-Row Gameplay HUD matching video 00:17 */}
          <div className="bg-white border-2 border-[#202A44] rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => {
                  soundEngine.playNavClick();
                  onBackToMiniGame();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7F5F2] border border-[#202A44]/15 text-xs font-bold text-[#202A44] hover:bg-[#202A44]/5 hover:scale-105 active:scale-95 transition-transform cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Level</span>
              </button>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[#777986] truncate">
                  {arena.title} · Level {level} ({LEVEL_DIFFICULTY_LABELS[level - 1]})
                </div>
                <div className="text-sm font-extrabold text-[#202A44] font-display truncate">
                  {game.title}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <HeartsIndicator hearts={hearts} justLost={justLostHeart} />

              <span className="text-xs font-bold text-[#777986] tabular-nums px-1.5">
                {elapsedLabel}
              </span>

              <button
                onClick={() => {
                  soundEngine.playTease();
                  setBilaNotifVisible((v) => !v);
                  setBilaNotifKey((k) => k + 1);
                }}
                title="Lihat Komentar Terakhir Bila"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#DCD6F7]/50 border border-[#8B78C6]/35 text-xs font-bold text-[#202A44] hover:bg-[#DCD6F7] hover:scale-105 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
              >
                <BilaAvatar mood={bilaMood} size={18} />
                <span className="hidden sm:inline">Bila</span>
              </button>

              {supportsBonusQuiz && !bonusQuizUsed && !sessionResult && (
                <button
                  onClick={() => {
                    soundEngine.playReveal();
                    setBonusQuizOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2CF7A] text-[#151D32] border border-[#202A44] text-xs font-extrabold hover:bg-[#eac264] hover:scale-105 active:scale-95 transition-transform cursor-pointer whitespace-nowrap animate-breathe-zoom"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Bonus Soal Bila</span>
                </button>
              )}

              <button
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#202A44]/15 bg-white text-xs font-bold text-[#202A44] hover:bg-[#202A44]/5 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>
            </div>
          </div>

          {/* Main Interactive Gameplay Stage */}
          <div className="bg-white border-2 border-[#202A44] rounded-3xl p-4 sm:p-6 shadow-[0_6px_0_rgba(32,42,68,0.12)] animate-pop-in">
            {renderGameEngine()}
          </div>

          {/* Subtle mini footer strip so Bila's latest note is still readable if toast closed */}
          <div className="bg-white/85 border border-[#202A44]/12 rounded-2xl px-4 py-2 flex items-center gap-2.5">
            <div className="shrink-0">
              <BilaAvatar mood={bilaMood} size={28} />
            </div>
            <p className="text-xs text-[#777986] font-dialogue leading-snug truncate">
              <strong className="text-[#8B78C6]">Bila:</strong> “{bilaText}”
            </p>
          </div>
        </div>

        {/* Video-Style Mid-Game Quiz Overlay Modal (00:25 - 00:43) */}
        {bonusQuizOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#151D32]/65 backdrop-blur-xs">
            <div className="w-full max-w-lg bg-white border-4 border-[#EF927E] rounded-3xl p-6 shadow-2xl space-y-4 animate-pop-in">
              <div className="text-center space-y-1">
                <div className="text-xs font-bold text-[#777986]">
                  Tantangan Bonus Bila · Hadiah +15 Coins & +10 XP
                </div>
                <h3 className="text-lg font-extrabold text-[#202A44] font-display leading-snug">
                  {bonusQuestion.question}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {bonusQuestion.options.map((opt, idx) => {
                  const isSel = bonusSelected === opt;
                  const isCorr = opt === bonusQuestion.correctAnswer;
                  let style =
                    'bg-[#F7F5F2] border-[#202A44]/15 text-[#202A44] hover:border-[#202A44]';
                  if (bonusFeedback !== 'idle') {
                    if (isCorr) style = 'bg-[#65A887]/20 border-[#2E6B4F] text-[#1E4D36]';
                    else if (isSel) style = 'bg-[#DE737A]/20 border-[#B91C1C] text-[#8A1F28]';
                    else style = 'bg-[#F7F5F2]/60 border-[#202A44]/10 text-[#777986] opacity-60';
                  }
                  return (
                    <button
                      key={opt}
                      disabled={bonusFeedback !== 'idle'}
                      onClick={() => handleAnswerBonus(opt)}
                      className={`text-left px-4 py-3 rounded-xl border-2 text-sm font-semibold flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="font-extrabold text-xs">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span>{opt}</span>
                      </span>
                      {bonusFeedback !== 'idle' && isCorr && (
                        <CheckCircle2 className="w-4 h-4 text-[#2E6B4F] shrink-0" />
                      )}
                      {bonusFeedback !== 'idle' && isSel && !isCorr && (
                        <XCircle className="w-4 h-4 text-[#B91C1C] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {bonusFeedback !== 'idle' && (
                <div
                  className={`rounded-xl p-3.5 border space-y-3 ${
                    bonusFeedback === 'correct'
                      ? 'bg-[#65A887]/12 border-[#65A887]/40'
                      : 'bg-[#DE737A]/12 border-[#DE737A]/40'
                  }`}
                >
                  <div className="text-xs font-bold text-[#202A44]">
                    {bonusFeedback === 'correct'
                      ? '✓ Benar! +15 Coins · +10 XP berhasil ditambahkan!'
                      : 'Belum tepat — jawaban benar ditandai hijau.'}
                  </div>
                  <p className="text-xs text-[#292B35]">{bonusQuestion.explanation}</p>
                  <button
                    onClick={() => {
                      soundEngine.playStart();
                      setBonusQuizOpen(false);
                      setBonusQuizUsed(true);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#EF927E] text-[#151D32] border-2 border-[#202A44] text-xs font-extrabold hover:opacity-90 cursor-pointer"
                  >
                    <span>Lanjut Main</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {sessionResult && sessionOutcome && (
          <ResultModal
            result={sessionResult}
            outcome={sessionOutcome}
            bilaMessage={resultBilaMessage}
            hasNextLevel={level < 5}
            onContinue={() => {
              if (sessionOutcome.newlyUnlockedBirthday) {
                setSessionResult(null);
                setSessionOutcome(null);
                onTriggerBirthdayUnlock();
                return;
              }
              if (level < 5) {
                const nextLvl = (level + 1) as 1 | 2 | 3 | 4 | 5;
                setSessionResult(null);
                setSessionOutcome(null);
                onChangeLevel(nextLvl);
              }
            }}
            onRetry={() => {
              if (sessionOutcome.newlyUnlockedBirthday) {
                setSessionResult(null);
                setSessionOutcome(null);
                onTriggerBirthdayUnlock();
                return;
              }
              handleRestart();
            }}
            onBackToGame={() => {
              if (sessionOutcome.newlyUnlockedBirthday) {
                onTriggerBirthdayUnlock();
                return;
              }
              onBackToMiniGame();
            }}
            onReturnToArena={() => {
              if (sessionOutcome.newlyUnlockedBirthday) {
                onTriggerBirthdayUnlock();
                return;
              }
              onBackToArena();
            }}
          />
        )}

        {sessionOutcome?.newlyUnlockedBirthday && sessionResult && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60]">
            <button
              onClick={() => {
                soundEngine.playBirthdayCelebration();
                onTriggerBirthdayUnlock();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F2CF7A] text-[#151D32] font-extrabold text-sm shadow-xl border-2 border-white cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Semua 7 Arena Selesai — Buka Kejutan!</span>
            </button>
          </div>
        )}
      </div>
    </GameplayPauseProvider>
  );
};
