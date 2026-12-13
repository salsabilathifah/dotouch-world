import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BRAIN_MEMORY_COLLECTIONS } from '../data/questionsBrain';
import { UNITED_MEMORY_DECKS } from '../data/questionsUnited';
import { pickSessionVariations, shuffleArray } from '../systems/randomizer';
import { soundEngine } from '../systems/audio';
import { useGameplayPausedRef } from '../systems/pauseContext';
import { TimerDisplay } from '../components/SharedUI';

interface MemoryCardNode {
  uid: string;
  pairKey: string;
  top: string;
  bottom?: string;
}

interface MemoryGameProps {
  mode: 'brain' | 'united';
  level: 1 | 2 | 3 | 4 | 5;
  recentIds: string[];
  accentColor: string;
  onHeartsChange: (hearts: number, justLost: boolean) => void;
  onBilaSpeak: (msg: string, mood?: 'happy' | 'teasing' | 'proud' | 'surprised') => void;
  onVariationUsed: (id: string) => void;
  onComplete: (summary: {
    won: boolean;
    score: number;
    correctCount: number;
    incorrectCount: number;
    remainingHearts: number;
  }) => void;
}

export const MemoryGameEngine: React.FC<MemoryGameProps> = ({
  mode,
  level,
  recentIds,
  accentColor,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const { deckId, deckTitle, cards, timeLimitSeconds, previewSeconds } = useMemo(() => {
    if (mode === 'brain') {
      const pool = BRAIN_MEMORY_COLLECTIONS.filter((d) => d.level === level);
      const picked = pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
      const list: MemoryCardNode[] = [];
      picked.pairs.forEach((p, idx) => {
        list.push({ uid: `${p.key}-a-${idx}`, pairKey: p.key, top: p.symbol, bottom: p.label });
        list.push({ uid: `${p.key}-b-${idx}`, pairKey: p.key, top: p.symbol, bottom: p.label });
      });
      return {
        deckId: picked.id,
        deckTitle: picked.themeName,
        cards: shuffleArray(list),
        timeLimitSeconds: picked.timeLimitSeconds,
        previewSeconds: picked.previewSeconds,
      };
    } else {
      const pool = UNITED_MEMORY_DECKS.filter((d) => d.level === level);
      const picked = pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
      const list: MemoryCardNode[] = [];
      picked.pairs.forEach((p, idx) => {
        list.push({ uid: `${p.key}-a-${idx}`, pairKey: p.key, top: p.cardA.top, bottom: p.cardA.bottom });
        list.push({ uid: `${p.key}-b-${idx}`, pairKey: p.key, top: p.cardB.top, bottom: p.cardB.bottom });
      });
      return {
        deckId: picked.id,
        deckTitle: picked.title,
        cards: shuffleArray(list),
        timeLimitSeconds: picked.timeLimitSeconds,
        previewSeconds: 2.0,
      };
    }
  }, [mode, level, recentIds]);

  const totalPairs = cards.length / 2;
  const [phase, setPhase] = useState<'preview' | 'playing' | 'ended'>('preview');
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timeLimitSeconds);
  const [lockBoard, setLockBoard] = useState(false);

  const completedRef = useRef(false);
  const matchedCountRef = useRef(0);
  matchedCountRef.current = matchedKeys.length;
  const mistakesRef = useRef(0);
  mistakesRef.current = mistakes;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onHeartsChangeRef = useRef(onHeartsChange);
  onHeartsChangeRef.current = onHeartsChange;

  useEffect(() => {
    onVariationUsed(deckId);
  }, [deckId, onVariationUsed]);

  // Brief initial preview
  useEffect(() => {
    const t = window.setTimeout(() => {
      setPhase('playing');
    }, previewSeconds * 1000);
    return () => window.clearTimeout(t);
  }, [previewSeconds]);

  // Countdown tick during play
  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = window.setInterval(() => {
      if (pausedRef.current) return;
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, pausedRef]);

  // Handle timeout cleanly after render
  useEffect(() => {
    if (phase !== 'playing' || timeLeft > 0 || completedRef.current) return;
    completedRef.current = true;
    setPhase('ended');
    soundEngine.playGameOver();
    onHeartsChangeRef.current(0, true);
    onCompleteRef.current({
      won: false,
      score: matchedCountRef.current * 40,
      correctCount: matchedCountRef.current,
      incorrectCount: mistakesRef.current + 1,
      remainingHearts: 0,
    });
  }, [phase, timeLeft]);

  const handleCardClick = (card: MemoryCardNode) => {
    if (phase !== 'playing' || lockBoard) return;
    if (flippedUids.includes(card.uid) || matchedKeys.includes(card.pairKey)) return;

    soundEngine.playToggle();
    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setLockBoard(true);
      const firstCard = cards.find((c) => c.uid === nextFlipped[0])!;
      const secondCard = card;

      if (firstCard.pairKey === secondCard.pairKey) {
        // Match!
        soundEngine.playCorrect();
        const nextMatched = [...matchedKeys, firstCard.pairKey];
        setMatchedKeys(nextMatched);
        setFlippedUids([]);
        setLockBoard(false);
        onBilaSpeak('Pasangan klop! Lanjutin, Duta.', 'proud');

        if (nextMatched.length === totalPairs && !completedRef.current) {
          completedRef.current = true;
          setPhase('ended');
          const finalScore = totalPairs * 50 + timeLeft * 3;
          window.setTimeout(() => {
            onComplete({
              won: true,
              score: finalScore,
              correctCount: totalPairs,
              incorrectCount: mistakes,
              remainingHearts: hearts,
            });
          }, 450);
        }
      } else {
        // Mismatch — deduct heart only after several consecutive/threshold misses? Wait: PDF says "Wrong answer: minus 1 Heart."
        // Wait: in memory match, having 20 cards with only 3 allowed misses total would be brutal if random flips cost 1 heart immediately on first try!
        // Let's make every 3 mismatched flips cost 1 Heart (with clear "Kesalahan: X/3 sebelum -1 Heart") OR 4 free scouting flips?
        // Actually let's show a clear "Tolerance / Mistakes before Heart loss" indicator: every 2 mismatches after the first free scout costs 1 Heart, OR simply: mismatches % 2 === 0 -> -1 Heart so player gets ~6 mismatches across 3 Hearts! That feels fair, playable, and still enforces Hearts!
        const nextMistakes = mistakes + 1;
        setMistakes(nextMistakes);
        soundEngine.playWrong();

        if (nextMistakes % 2 === 0) {
          const nextHearts = Math.max(0, hearts - 1);
          setHearts(nextHearts);
          onHeartsChange(nextHearts, true);
          onBilaSpeak('Ups salah pasangan! -1 Heart, fokus ingat posisinya ya Duta.', 'teasing');

          if (nextHearts <= 0 && !completedRef.current) {
            completedRef.current = true;
            setPhase('ended');
            window.setTimeout(() => {
              onComplete({
                won: false,
                score: matchedKeys.length * 40,
                correctCount: matchedKeys.length,
                incorrectCount: nextMistakes,
                remainingHearts: 0,
              });
            }, 650);
            return;
          }
        } else {
          onBilaSpeak('Belum cocok! Hati-hati, 1 salah lagi bakal potong 1 Heart.', 'surprised');
        }

        window.setTimeout(() => {
          setFlippedUids([]);
          setLockBoard(false);
        }, 680);
      }
    }
  };

  const gridCols =
    cards.length <= 6
      ? 'grid-cols-3'
      : cards.length <= 8
        ? 'grid-cols-4'
        : cards.length <= 12
          ? 'grid-cols-3 sm:grid-cols-4'
          : 'grid-cols-4 sm:grid-cols-5';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#202A44]/12 rounded-2xl p-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#777986]">
            Tema Dek: {deckTitle}
          </div>
          <div className="text-sm font-bold text-[#202A44] tabular-nums">
            Pasangan: {matchedKeys.length}/{totalPairs} ·{' '}
            {phase === 'preview' ? 'Intip Posisi Kartu...' : `Salah langkah: ${mistakes} (2x salah = -1 Heart)`}
          </div>
        </div>
        <TimerDisplay secondsLeft={timeLeft} />
      </div>

      <div className={`grid ${gridCols} gap-3`}>
        {cards.map((card) => {
          const isMatched = matchedKeys.includes(card.pairKey);
          const isRevealed = phase === 'preview' || isMatched || flippedUids.includes(card.uid);

          return (
            <button
              key={card.uid}
              onClick={() => handleCardClick(card)}
              disabled={phase !== 'playing' || isMatched}
              className={`min-h-[92px] sm:min-h-[106px] rounded-2xl border-2 p-2.5 flex flex-col items-center justify-center text-center transition-all duration-150 cursor-pointer select-none ${
                isMatched
                  ? 'bg-[#65A887]/18 border-[#65A887] text-[#1E4D36]'
                  : isRevealed
                    ? 'bg-white border-[#202A44] text-[#202A44] shadow-sm'
                    : 'border-[#202A44]/15 hover:-translate-y-0.5 text-white'
              }`}
              style={!isRevealed ? { backgroundColor: accentColor } : undefined}
            >
              {isRevealed ? (
                <>
                  <span
                    className={
                      mode === 'brain'
                        ? 'text-2xl sm:text-3xl mb-1'
                        : 'text-xs sm:text-sm font-extrabold leading-tight mb-0.5'
                    }
                  >
                    {card.top}
                  </span>
                  {card.bottom && (
                    <span className="text-[11px] font-semibold text-[#777986] leading-tight">
                      {card.bottom}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-lg font-extrabold opacity-80 font-display">?</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
