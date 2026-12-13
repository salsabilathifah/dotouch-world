import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, Sparkles, XCircle } from 'lucide-react';
import { pickSessionVariations, prepareQuizQuestion } from '../systems/randomizer';
import { soundEngine } from '../systems/audio';
import { QuizQuestion } from '../types/game';
import { ProgressBar } from '../components/SharedUI';

interface QuizRunnerProps {
  questionsPool: QuizQuestion[];
  level: 1 | 2 | 3 | 4 | 5;
  recentIds: string[];
  accentColor: string;
  onHeartsChange: (hearts: number, justLost: boolean) => void;
  onBilaSpeak: (msg: string, mood?: 'happy' | 'teasing' | 'proud' | 'surprised') => void;
  onVariationUsed: (variationId: string) => void;
  onComplete: (summary: {
    won: boolean;
    score: number;
    correctCount: number;
    incorrectCount: number;
    remainingHearts: number;
    bonusStarCollected?: boolean;
  }) => void;
}

export const QuizAndInputRunner: React.FC<QuizRunnerProps> = ({
  questionsPool,
  level,
  recentIds,
  accentColor,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const sessionQuestions = useMemo(() => {
    const levelPool = questionsPool.filter((q) => q.level === level);
    const chosen = pickSessionVariations(levelPool, Math.min(2, levelPool.length), recentIds);
    return chosen.map(prepareQuizQuestion);
  }, [questionsPool, level, recentIds]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [bonusCollected, setBonusCollected] = useState(false);
  const [locked, setLocked] = useState(false);

  const [streak, setStreak] = useState(0);

  const currentQ = sessionQuestions[currentIdx];

  useEffect(() => {
    if (currentQ) {
      onVariationUsed(currentQ.id);
    }
  }, [currentQ, onVariationUsed]);

  if (!currentQ) {
    return (
      <div className="bg-white rounded-2xl p-6 text-center text-sm text-[#777986]">
        Memuat tantangan...
      </div>
    );
  }

  const submitAnswer = (rawAnswer: string) => {
    if (locked || feedbackState !== 'idle') return;
    const trimmed = rawAnswer.trim();
    if (!trimmed) return;

    setLocked(true);
    setSelectedOption(trimmed);

    let isCorrect = false;
    if (currentQ.type === 'text-input') {
      const normalized = trimmed.toUpperCase();
      const validSet = (currentQ.acceptedAnswers ?? [currentQ.correctAnswer]).map((a) =>
        a.trim().toUpperCase()
      );
      isCorrect = validSet.includes(normalized);
    } else {
      isCorrect = trimmed === currentQ.correctAnswer;
    }

    if (isCorrect) {
      soundEngine.playCorrect();
      const nextCorrect = correctCount + 1;
      const nextScore = score + currentQ.rewardXP * 10;
      setCorrectCount(nextCorrect);
      setScore(nextScore);
      setStreak((s) => s + 1);
      setFeedbackState('correct');
      onBilaSpeak(currentQ.bilaCorrect || 'Correct! Duta hebat juga ternyata.', 'proud');
    } else {
      soundEngine.playWrong();
      const nextHearts = Math.max(0, hearts - 1);
      const nextIncorrect = incorrectCount + 1;
      setHearts(nextHearts);
      setIncorrectCount(nextIncorrect);
      setStreak(0);
      setFeedbackState('wrong');
      onHeartsChange(nextHearts, true);
      onBilaSpeak(
        currentQ.bilaWrong || 'Belum tepat, Duta. Coba perhatikan lagi penjelasannya.',
        'teasing'
      );

      if (nextHearts <= 0) {
        window.setTimeout(() => {
          onComplete({
            won: false,
            score,
            correctCount,
            incorrectCount: nextIncorrect,
            remainingHearts: 0,
            bonusStarCollected: bonusCollected,
          });
        }, 1250);
      }
    }
  };

  const handleNext = () => {
    if (hearts <= 0) return;
    soundEngine.playNavClick();
    if (currentIdx + 1 < sessionQuestions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setTextInput('');
      setFeedbackState('idle');
      setShowHint(false);
      setLocked(false);
    } else {
      onComplete({
        won: true,
        score,
        correctCount,
        incorrectCount,
        remainingHearts: hearts,
        bonusStarCollected: bonusCollected,
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-4 text-xs font-bold text-[#777986] tabular-nums">
        <span>
          Soal {currentIdx + 1}/{sessionQuestions.length} · Level {level} · Streak {streak}
        </span>
        <span className="text-[#202A44]">Skor: {score}</span>
      </div>

      <ProgressBar
        value={currentIdx + (feedbackState !== 'idle' ? 1 : 0)}
        max={sessionQuestions.length}
        accentColor={accentColor}
        heightClass="h-2"
      />

      {/* Question Card */}
      <div
        className={`relative bg-white border border-[#202A44]/12 rounded-2xl p-6 sm:p-8 shadow-xs transition-transform ${
          feedbackState === 'wrong'
            ? 'animate-shake'
            : feedbackState === 'correct'
              ? 'animate-pulse-correct'
              : ''
        }`}
      >
        {/* Subtle clickable hidden bonus star on question 2 if not yet collected */}
        {currentIdx === 1 && !bonusCollected && (
          <button
            onClick={() => {
              soundEngine.playCoin();
              setBonusCollected(true);
              onBilaSpeak('Eh! Duta nemu Bintang Bonus tersembunyi!', 'surprised');
            }}
            title="Bintang Bonus"
            aria-label="Kumpulkan bintang bonus"
            className="absolute top-3 right-3 p-1.5 rounded-lg text-[#F2CF7A] hover:scale-110 transition-transform cursor-pointer opacity-75 hover:opacity-100"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        )}

        <h2 className="text-lg sm:text-xl font-bold text-[#202A44] leading-relaxed font-dialogue pr-6">
          {currentQ.question}
        </h2>

        {currentQ.hint && feedbackState === 'idle' && (
          <div className="mt-4">
            {!showHint ? (
              <button
                onClick={() => {
                  soundEngine.playReveal();
                  setShowHint(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B78C6] hover:underline cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Lihat Petunjuk Opsional</span>
              </button>
            ) : (
              <div className="bg-[#DCD6F7]/35 border border-[#8B78C6]/30 rounded-xl px-4 py-2.5 text-xs text-[#202A44]">
                <span className="font-bold">Petunjuk: </span>
                {currentQ.hint}
              </div>
            )}
          </div>
        )}

        {/* Answer Area */}
        {currentQ.type === 'text-input' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitAnswer(textInput);
            }}
            className="mt-6 space-y-3"
          >
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              disabled={locked}
              placeholder="Ketik jawabanmu di sini..."
              className="w-full px-4 py-3.5 rounded-xl border border-[#202A44]/20 bg-[#F7F5F2] text-base font-bold text-[#202A44] focus:outline-none focus:border-[#202A44] disabled:opacity-70"
            />
            {feedbackState === 'idle' && (
              <button
                type="submit"
                disabled={!textInput.trim()}
                className="px-6 py-3 rounded-xl bg-[#202A44] text-white text-sm font-bold hover:bg-[#151D32] disabled:opacity-40 cursor-pointer"
              >
                Kirim Jawaban
              </button>
            )}
          </form>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-2.5">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrectOpt = opt === currentQ.correctAnswer;

              let btnStyle =
                'bg-[#F7F5F2] border-[#202A44]/14 text-[#202A44] hover:border-[#202A44] hover:bg-white';
              if (feedbackState !== 'idle') {
                if (isCorrectOpt) {
                  btnStyle = 'bg-[#65A887]/20 border-[#65A887] text-[#1E4D36]';
                } else if (isSelected && !isCorrectOpt) {
                  btnStyle = 'bg-[#DE737A]/20 border-[#DE737A] text-[#8A1F28]';
                } else {
                  btnStyle = 'bg-[#F7F5F2]/60 border-[#202A44]/10 text-[#777986] opacity-60';
                }
              }

              return (
                <button
                  key={opt}
                  disabled={locked}
                  onClick={() => submitAnswer(opt)}
                  className={`text-left px-4 py-3.5 rounded-xl border-2 text-sm font-semibold transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-white/80 border border-[#202A44]/15 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </span>
                  {feedbackState !== 'idle' && isCorrectOpt && (
                    <CheckCircle2 className="w-5 h-5 text-[#2E6B4F] shrink-0" />
                  )}
                  {feedbackState !== 'idle' && isSelected && !isCorrectOpt && (
                    <XCircle className="w-5 h-5 text-[#B91C1C] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Feedback & Explanation Bar */}
        {feedbackState !== 'idle' && (
          <div
            className={`mt-6 rounded-xl p-4 border ${
              feedbackState === 'correct'
                ? 'bg-[#65A887]/12 border-[#65A887]/40'
                : 'bg-[#DE737A]/12 border-[#DE737A]/40'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div
                  className={`text-sm font-extrabold mb-1 ${
                    feedbackState === 'correct' ? 'text-[#2E6B4F]' : 'text-[#9B2C35]'
                  }`}
                >
                  {feedbackState === 'correct'
                    ? 'Correct! Duta hebat juga ternyata.'
                    : 'Belum tepat, Duta. Coba perhatikan lagi penjelasannya.'}
                </div>
                <p className="text-xs text-[#292B35] leading-relaxed">{currentQ.explanation}</p>
              </div>

              {hearts > 0 && (
                <button
                  onClick={handleNext}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#EF927E] text-[#151D32] border-2 border-[#202A44] text-xs font-extrabold hover:opacity-90 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {currentIdx + 1 < sessionQuestions.length ? 'Lanjut' : 'Selesai'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
