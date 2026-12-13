import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SPEED_TAP_CONFIGS, CATCH_DODGE_CONFIGS } from '../data/configsReflexArcadeCreative';
import { pickSessionVariations } from '../systems/randomizer';
import { soundEngine } from '../systems/audio';
import { useGameplayPausedRef } from '../systems/pauseContext';
import { ProgressBar, TimerDisplay } from '../components/SharedUI';

interface ReflexCommonProps {
  level: 1 | 2 | 3 | 4 | 5;
  recentIds: string[];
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

// 1. SPEED TAP
interface TapTarget {
  id: number;
  x: number;
  y: number;
  isDecoy: boolean;
  size: number;
}

export const SpeedTapGame: React.FC<ReflexCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const cfg = useMemo(() => {
    const pool = SPEED_TAP_CONFIGS.filter((c) => c.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const [hits, setHits] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [timeLeft, setTimeLeft] = useState(cfg.timeLimitSeconds);
  const [targets, setTargets] = useState<TapTarget[]>([]);
  const finishedRef = useRef(false);
  const idRef = useRef(1);

  useEffect(() => {
    onVariationUsed(cfg.id);
    onBilaSpeak(cfg.bilaIntro, 'happy');
  }, [cfg, onBilaSpeak, onVariationUsed]);

  // Spawn targets periodically
  useEffect(() => {
    const hasDecoys = cfg.specialMechanics.includes('decoys');
    const isSmall = cfg.specialMechanics.includes('smaller-target');
    const hasDrift = cfg.specialMechanics.includes('drift');

    const spawnOne = () => {
      if (finishedRef.current || pausedRef.current) return;
      const isDecoy = hasDecoys && Math.random() < 0.28;
      const next: TapTarget = {
        id: idRef.current++,
        x: 10 + Math.random() * 80,
        y: 14 + Math.random() * 72,
        isDecoy,
        size: isSmall ? 46 : 56,
      };
      setTargets((prev) => [...prev.slice(-4), next]);
    };

    spawnOne();
    const spawnTimer = window.setInterval(spawnOne, cfg.spawnRateMs);

    let driftTimer: number | undefined;
    if (hasDrift) {
      driftTimer = window.setInterval(() => {
        if (pausedRef.current) return;
        setTargets((prev) =>
          prev.map((t) => ({
            ...t,
            x: Math.max(8, Math.min(92, t.x + (Math.random() - 0.5) * 8)),
            y: Math.max(12, Math.min(88, t.y + (Math.random() - 0.5) * 8)),
          }))
        );
      }, 320);
    }

    return () => {
      window.clearInterval(spawnTimer);
      if (driftTimer) window.clearInterval(driftTimer);
    };
  }, [cfg]);

  const hitsRef = useRef(0);
  hitsRef.current = hits;
  const mistakesRef = useRef(0);
  mistakesRef.current = mistakes;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onHeartsChangeRef = useRef(onHeartsChange);
  onHeartsChangeRef.current = onHeartsChange;
  const onBilaSpeakRef = useRef(onBilaSpeak);
  onBilaSpeakRef.current = onBilaSpeak;

  // Countdown tick (stable 1s interval)
  useEffect(() => {
    const t = window.setInterval(() => {
      if (pausedRef.current) return;
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [cfg, pausedRef]);

  useEffect(() => {
    if (timeLeft > 0 || finishedRef.current) return;
    finishedRef.current = true;
    soundEngine.playGameOver();
    onHeartsChangeRef.current(0, true);
    onBilaSpeakRef.current(cfg.bilaLose, 'teasing');
    onCompleteRef.current({
      won: false,
      score: hitsRef.current * 20,
      correctCount: hitsRef.current,
      incorrectCount: mistakesRef.current + 1,
      remainingHearts: 0,
    });
  }, [timeLeft, cfg]);

  const handleHit = (t: TapTarget) => {
    if (finishedRef.current) return;
    setTargets((prev) => prev.filter((item) => item.id !== t.id));

    if (t.isDecoy) {
      soundEngine.playWrong();
      const nextMistakes = mistakes + 1;
      const nextHearts = Math.max(0, hearts - 1);
      setMistakes(nextMistakes);
      setHearts(nextHearts);
      onHeartsChange(nextHearts, true);
      onBilaSpeak('Aduh itu target jebakan ×! Jangan dipencet dong Duta.', 'surprised');
      if (nextHearts <= 0) {
        finishedRef.current = true;
        onComplete({
          won: false,
          score: hits * 20,
          correctCount: hits,
          incorrectCount: nextMistakes,
          remainingHearts: 0,
        });
      }
      return;
    }

    soundEngine.playPop();
    const nextHits = hits + 1;
    setHits(nextHits);
    if (nextHits >= cfg.targetScore && !finishedRef.current) {
      finishedRef.current = true;
      onBilaSpeak(cfg.bilaWin, 'proud');
      onComplete({
        won: true,
        score: nextHits * 25 + timeLeft * 15,
        correctCount: nextHits,
        incorrectCount: mistakes,
        remainingHearts: hearts,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#202A44]/12 rounded-2xl p-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#4C9C98]">
            {cfg.title}
          </div>
          <div className="text-sm font-bold text-[#202A44] tabular-nums">
            Target: {hits}/{cfg.targetScore}
          </div>
        </div>
        <TimerDisplay secondsLeft={timeLeft} />
      </div>

      <ProgressBar value={hits} max={cfg.targetScore} accentColor="#4C9C98" />

      <div className="relative w-full h-[360px] sm:h-[400px] bg-white border-2 border-[#4C9C98]/40 rounded-3xl overflow-hidden select-none touch-none">
        {targets.map((t) => (
          <button
            key={t.id}
            onPointerDown={(e) => {
              e.preventDefault();
              handleHit(t);
            }}
            style={{
              left: `${t.x}%`,
              top: `${t.y}%`,
              width: `${t.size}px`,
              height: `${t.size}px`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 flex items-center justify-center font-extrabold shadow-md transition-transform active:scale-90 cursor-pointer ${
              t.isDecoy
                ? 'bg-[#DE737A] border-[#151D32] text-white text-xl'
                : 'bg-[#4C9C98] border-[#151D32] text-white text-sm hover:bg-[#3e8582]'
            }`}
          >
            {t.isDecoy ? '×' : 'TAP'}
          </button>
        ))}
      </div>
    </div>
  );
};

// 2. REACTION TEST
interface ReactionStimulus {
  id: string;
  ruleText: string;
  displayLabel: string;
  shape: 'circle' | 'triangle' | 'square';
  bgColor: string;
  textColor: string;
  shouldClick: boolean;
}

export const ReactionTestGame: React.FC<ReflexCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const variationIndex = useMemo(() => {
    const last = recentIds[recentIds.length - 1];
    return last?.endsWith('v1') ? 2 : 1;
  }, [recentIds]);

  const targetSuccesses = level === 1 ? 4 : level === 2 ? 5 : level === 3 ? 6 : level === 4 ? 7 : 8;
  const [successes, setSuccesses] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [stimulus, setStimulus] = useState<ReactionStimulus | null>(null);
  const [responded, setResponded] = useState(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    onVariationUsed(`ref-react-l${level}-v${variationIndex}`);
    onBilaSpeak('Perhatikan aturan di atas! Klik hanya saat stimulus cocok.', 'happy');
  }, [level, variationIndex, onBilaSpeak, onVariationUsed]);

  const generateStimulus = (): ReactionStimulus => {
    const uid = `${Date.now()}-${Math.random()}`;
    if (level === 1) {
      const isGreen = Math.random() < 0.6;
      return {
        id: uid,
        ruleText: 'ATURAN: Klik saat HIJAU muncul. Jangan klik MERAH!',
        displayLabel: isGreen ? 'HIJAU' : 'MERAH',
        shape: 'circle',
        bgColor: isGreen ? '#65A887' : '#DE737A',
        textColor: '#FFFFFF',
        shouldClick: isGreen,
      };
    }
    if (level === 2) {
      const isCircle = Math.random() < 0.6;
      return {
        id: uid,
        ruleText: 'ATURAN: Klik LINGKARAN saja. Abaikan SEGITIGA!',
        displayLabel: isCircle ? 'KLIK' : 'ABAIKAN',
        shape: isCircle ? 'circle' : 'triangle',
        bgColor: '#4C9C98',
        textColor: '#FFFFFF',
        shouldClick: isCircle,
      };
    }
    if (level === 3) {
      const isGo = Math.random() < 0.6;
      return {
        id: uid,
        ruleText: 'ATURAN: Klik saat kata GO muncul. Jangan klik STOP!',
        displayLabel: isGo ? 'GO' : 'STOP',
        shape: 'square',
        bgColor: isGo ? '#202A44' : '#EF927E',
        textColor: '#FFFFFF',
        shouldClick: isGo,
      };
    }
    if (level === 4) {
      // Stroop color-word interference
      const words = ['MERAH', 'BIRU', 'HIJAU'] as const;
      const targetWord = variationIndex === 1 ? 'MERAH' : 'BIRU';
      const chosenWord = Math.random() < 0.55 ? targetWord : words[Math.floor(Math.random() * words.length)];
      const fontColors = ['#DE737A', '#3B82F6', '#65A887'];
      const chosenColor = fontColors[Math.floor(Math.random() * fontColors.length)];
      return {
        id: uid,
        ruleText: `ATURAN STROOP: Klik jika TULISAN-nya "${targetWord}" (abaikan warna hurufnya!).`,
        displayLabel: chosenWord,
        shape: 'square',
        bgColor: '#FFFFFF',
        textColor: chosenColor,
        shouldClick: chosenWord === targetWord,
      };
    }
    // Level 5: combined color + shape + fake instruction
    const isFake = Math.random() < 0.25;
    const isMatch = !isFake && Math.random() < 0.65;
    return {
      id: uid,
      ruleText: isFake
        ? 'INSTRUKSI PALSU: Jangan diklik apapun!'
        : 'ATURAN VALID: Klik LINGKARAN TEAL saja!',
      displayLabel: isFake ? 'JEBAKAN!' : isMatch ? 'TEAL' : 'LAINNYA',
      shape: isMatch ? 'circle' : 'triangle',
      bgColor: isMatch ? '#4C9C98' : '#EF927E',
      textColor: '#FFFFFF',
      shouldClick: isMatch && !isFake,
    };
  };

  useEffect(() => {
    let active = true;
    const cycle = () => {
      if (!active || finishedRef.current || pausedRef.current) return;
      const next = generateStimulus();
      setStimulus(next);
      setResponded(false);
    };

    cycle();
    const intervalMs = level <= 2 ? 1850 : level === 3 ? 1650 : 1550;
    const timer = window.setInterval(cycle, intervalMs);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [level, variationIndex]);

  const handleStimulusClick = () => {
    if (!stimulus || responded || finishedRef.current) return;
    setResponded(true);

    if (stimulus.shouldClick) {
      soundEngine.playCorrect();
      const nextSucc = successes + 1;
      setSuccesses(nextSucc);
      if (nextSucc >= targetSuccesses) {
        finishedRef.current = true;
        onBilaSpeak('Refleks & fokus luar biasa, Duta!', 'proud');
        onComplete({
          won: true,
          score: nextSucc * 35 + hearts * 25,
          correctCount: nextSucc,
          incorrectCount: mistakes,
          remainingHearts: hearts,
        });
      }
    } else {
      soundEngine.playWrong();
      const nextMistakes = mistakes + 1;
      const nextHearts = Math.max(0, hearts - 1);
      setMistakes(nextMistakes);
      setHearts(nextHearts);
      onHeartsChange(nextHearts, true);
      onBilaSpeak('Eh kejebak! Baca instruksi aktifnya dulu, Duta.', 'teasing');
      if (nextHearts <= 0) {
        finishedRef.current = true;
        onComplete({
          won: false,
          score: successes * 30,
          correctCount: successes,
          incorrectCount: nextMistakes,
          remainingHearts: 0,
        });
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="text-sm font-bold text-[#202A44] tabular-nums">
          Reaksi Benar: {successes}/{targetSuccesses}
        </div>
        <ProgressBar value={successes} max={targetSuccesses} accentColor="#4C9C98" heightClass="h-2.5" />
      </div>

      {stimulus && (
        <div className="bg-white border border-[#202A44]/12 rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <div className="inline-block bg-[#C6E8E8]/45 border border-[#4C9C98]/35 rounded-xl px-4 py-2 text-sm font-extrabold text-[#202A44]">
            {stimulus.ruleText}
          </div>

          <div className="flex justify-center py-4">
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                handleStimulusClick();
              }}
              disabled={responded}
              className="cursor-pointer transition-transform active:scale-95 focus:outline-none disabled:opacity-60"
            >
              {stimulus.shape === 'triangle' ? (
                <svg width="160" height="150" viewBox="0 0 160 150">
                  <polygon points="80,10 150,140 10,140" fill={stimulus.bgColor} stroke="#202A44" strokeWidth="3" />
                  <text x="80" y="108" textAnchor="middle" fill={stimulus.textColor} fontSize="18" fontWeight="800">
                    {stimulus.displayLabel}
                  </text>
                </svg>
              ) : (
                <div
                  style={{ backgroundColor: stimulus.bgColor, color: stimulus.textColor }}
                  className={`w-40 h-40 border-3 border-[#202A44] flex items-center justify-center text-2xl font-extrabold font-display shadow-md ${
                    stimulus.shape === 'circle' ? 'rounded-full' : 'rounded-2xl'
                  }`}
                >
                  {stimulus.displayLabel}
                </div>
              )}
            </button>
          </div>

          <p className="text-xs text-[#777986]">
            {responded ? 'Menunggu stimulus berikutnya...' : 'Klik bentuk di atas jika sesuai aturan!'}
          </p>
        </div>
      )}
    </div>
  );
};

// 3. CATCH & DODGE (HTML5 Canvas)
export const CatchDodgeGame: React.FC<ReflexCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const cfg = useMemo(() => {
    const pool = CATCH_DODGE_CONFIGS.filter((c) => c.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scoreDisplay, setScoreDisplay] = useState(0);
  const [timeLeft, setTimeLeft] = useState(cfg.timeLimitSeconds);

  const stateRef = useRef({
    basketX: 250,
    basketW: 86,
    score: 0,
    mistakes: 0,
    hearts: 3,
    finished: false,
    keys: { left: false, right: false },
    items: [] as { x: number; y: number; vx: number; vy: number; kind: 'good' | 'bonus' | 'bad' }[],
  });

  useEffect(() => {
    onVariationUsed(cfg.id);
    onBilaSpeak(cfg.bilaIntro, 'happy');
  }, [cfg, onBilaSpeak, onVariationUsed]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') stateRef.current.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') stateRef.current.keys.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') stateRef.current.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') stateRef.current.keys.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const t = window.setInterval(() => {
      if (pausedRef.current) return;
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [pausedRef]);

  useEffect(() => {
    if (timeLeft > 0 || stateRef.current.finished) return;
    stateRef.current.finished = true;
    soundEngine.playGameOver();
    onHeartsChange(0, true);
    onComplete({
      won: false,
      score: stateRef.current.score * 20,
      correctCount: stateRef.current.score,
      incorrectCount: stateRef.current.mistakes + 1,
      remainingHearts: 0,
    });
  }, [timeLeft, onComplete, onHeartsChange]);

  useEffect(() => {
    const hasPenalties = !cfg.specialMechanics.includes('no-penalties');
    const hasBonus = cfg.specialMechanics.includes('bonus-items');
    const hasWind = cfg.specialMechanics.includes('wind');

    const spawnTimer = window.setInterval(() => {
      if (stateRef.current.finished || pausedRef.current) return;
      const r = Math.random();
      let kind: 'good' | 'bonus' | 'bad' = 'good';
      if (hasPenalties && r < (cfg.specialMechanics.includes('heavy-penalties') ? 0.36 : 0.25)) {
        kind = 'bad';
      } else if (hasBonus && r > 0.82) {
        kind = 'bonus';
      }
      stateRef.current.items.push({
        x: 24 + Math.random() * 452,
        y: -18,
        vx: hasWind ? (Math.random() - 0.5) * 1.4 : 0,
        vy: cfg.speed + Math.random() * 0.9,
        kind,
      });
    }, cfg.spawnRateMs);

    let rafId = 0;
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const st = stateRef.current;

      if (!st.finished && !pausedRef.current) {
        if (st.keys.left) st.basketX = Math.max(46, st.basketX - 7);
        if (st.keys.right) st.basketX = Math.min(454, st.basketX + 7);
      }

      ctx.clearRect(0, 0, 500, 340);
      // Soft background
      ctx.fillStyle = '#F7F5F2';
      ctx.fillRect(0, 0, 500, 340);

      // Update and draw falling items
      const remaining: typeof st.items = [];
      for (const item of st.items) {
        if (!pausedRef.current) {
          item.x += item.vx;
          item.y += item.vy;
        }
        if (item.x < 16 || item.x > 484) item.vx *= -1;

        // Check basket catch
        const inY = item.y >= 285 && item.y <= 322;
        const inX = Math.abs(item.x - st.basketX) <= st.basketW / 2 + 12;

        if (inY && inX && !st.finished) {
          if (item.kind === 'bad') {
            soundEngine.playWrong();
            st.mistakes += 1;
            st.hearts = Math.max(0, st.hearts - 1);
            onHeartsChange(st.hearts, true);
            onBilaSpeak('Aduh ketangkep jebakan! Hindari yang merah ya Duta.', 'teasing');
            if (st.hearts <= 0) {
              st.finished = true;
              onComplete({
                won: false,
                score: st.score * 20,
                correctCount: st.score,
                incorrectCount: st.mistakes,
                remainingHearts: 0,
              });
            }
          } else {
            soundEngine.playCoin();
            st.score += item.kind === 'bonus' ? 2 : 1;
            setScoreDisplay(st.score);
            if (st.score >= cfg.targetScore) {
              st.finished = true;
              onBilaSpeak(cfg.bilaWin, 'proud');
              onComplete({
                won: true,
                score: st.score * 25 + st.hearts * 20,
                correctCount: st.score,
                incorrectCount: st.mistakes,
                remainingHearts: st.hearts,
              });
            }
          }
          continue;
        }

        if (item.y < 355) {
          remaining.push(item);
          // Draw item
          ctx.beginPath();
          ctx.arc(item.x, item.y, 13, 0, Math.PI * 2);
          ctx.fillStyle =
            item.kind === 'bad' ? '#DE737A' : item.kind === 'bonus' ? '#F2CF7A' : '#4C9C98';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#202A44';
          ctx.stroke();

          ctx.fillStyle = '#202A44';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(item.kind === 'bad' ? '×' : item.kind === 'bonus' ? '★' : '+', item.x, item.y + 1);
        }
      }
      st.items = remaining;

      // Draw basket
      ctx.fillStyle = '#202A44';
      ctx.beginPath();
      ctx.roundRect(st.basketX - st.basketW / 2, 296, st.basketW, 22, 8);
      ctx.fill();
      ctx.fillStyle = '#C6E8E8';
      ctx.fillRect(st.basketX - st.basketW / 2 + 10, 302, st.basketW - 20, 4);

      if (!st.finished) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.clearInterval(spawnTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [cfg, onBilaSpeak, onComplete, onHeartsChange]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    stateRef.current.basketX = Math.max(46, Math.min(454, xRatio * 500));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#202A44]/12 rounded-2xl p-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#4C9C98]">
            {cfg.title} · Hijau/Emas = Tangkap · Merah (×) = Hindari
          </div>
          <div className="text-sm font-bold text-[#202A44] tabular-nums">
            Terkumpul: {scoreDisplay}/{cfg.targetScore}
          </div>
        </div>
        <TimerDisplay secondsLeft={timeLeft} />
      </div>

      <ProgressBar value={scoreDisplay} max={cfg.targetScore} accentColor="#4C9C98" />

      <div className="bg-white border border-[#202A44]/15 rounded-3xl p-3 flex flex-col items-center">
        <canvas
          ref={canvasRef}
          width={500}
          height={340}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          className="w-full max-w-[560px] h-auto rounded-2xl border border-[#202A44]/10 touch-none cursor-ew-resize"
        />
        <p className="text-xs text-[#777986] mt-2">
          Gerakkan keranjang dengan mouse, sentuhan jari, atau tombol Panah Kiri/Kanan (A/D).
        </p>
      </div>
    </div>
  );
};

// 4. COLOR SWITCH
const COLOR_OPTIONS = [
  { id: 'teal', name: 'TEAL', hex: '#4C9C98' },
  { id: 'coral', name: 'CORAL', hex: '#EF927E' },
  { id: 'purple', name: 'UNGU', hex: '#8B78C6' },
  { id: 'yellow', name: 'KUNING', hex: '#F2CF7A' },
] as const;

const SHAPE_OPTIONS = ['circle', 'square', 'triangle'] as const;

export const ColorSwitchGame: React.FC<ReflexCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const totalPrompts = level === 1 ? 3 : level === 2 ? 5 : level === 3 ? 6 : level === 4 ? 8 : 15;
  const variationIndex = useMemo(() => (recentIds[recentIds.length - 1]?.endsWith('v1') ? 2 : 1), [recentIds]);

  const [step, setStep] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [prompt, setPrompt] = useState<{
    targetColorId: string;
    targetShape: 'circle' | 'square' | 'triangle' | null;
    instructionText: string;
    decoBg: string;
  }>({ targetColorId: 'teal', targetShape: null, instructionText: '', decoBg: '#FFFFFF' });

  useEffect(() => {
    onVariationUsed(`ref-cswitch-l${level}-v${variationIndex}`);
    onBilaSpeak('Pilih kombinasi warna & bentuk sesuai instruksi aktif!', 'happy');
  }, [level, variationIndex, onBilaSpeak, onVariationUsed]);

  const nextPrompt = () => {
    const c = COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)];
    const deco = COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)].hex;
    const useShape = level >= 3;
    const shape = useShape ? SHAPE_OPTIONS[Math.floor(Math.random() * SHAPE_OPTIONS.length)] : null;
    const shapeIndo = shape === 'circle' ? 'LINGKARAN' : shape === 'square' ? 'KOTAK' : 'SEGITIGA';

    setPrompt({
      targetColorId: c.id,
      targetShape: shape,
      instructionText: shape ? `Pilih ${shapeIndo} berwarna ${c.name}` : `Pilih warna ${c.name}`,
      decoBg: level >= 2 ? deco : '#FFFFFF',
    });
  };

  useEffect(() => {
    nextPrompt();
  }, [level, variationIndex]);

  const handlePick = (colorId: string, shape: 'circle' | 'square' | 'triangle') => {
    const colorMatch = colorId === prompt.targetColorId;
    const shapeMatch = prompt.targetShape === null || shape === prompt.targetShape;

    if (colorMatch && shapeMatch) {
      soundEngine.playCorrect();
      const nextStep = step + 1;
      setStep(nextStep);
      if (nextStep >= totalPrompts) {
        onBilaSpeak('Mata dan koordinasi Duta lulus ujian Color Switch!', 'proud');
        onComplete({
          won: true,
          score: nextStep * 30 + hearts * 25,
          correctCount: nextStep,
          incorrectCount: mistakes,
          remainingHearts: hearts,
        });
      } else {
        nextPrompt();
      }
    } else {
      soundEngine.playWrong();
      const nextMistakes = mistakes + 1;
      const nextHearts = Math.max(0, hearts - 1);
      setMistakes(nextMistakes);
      setHearts(nextHearts);
      onHeartsChange(nextHearts, true);
      onBilaSpeak('Ups! Fokus ke instruksinya ya, jangan terkecoh warna latar.', 'teasing');
      if (nextHearts <= 0) {
        onComplete({
          won: false,
          score: step * 25,
          correctCount: step,
          incorrectCount: nextMistakes,
          remainingHearts: 0,
        });
      }
    }
  };

  // Build interactive grid of color+shape buttons
  const choices = useMemo(() => {
    if (level < 3) {
      return COLOR_OPTIONS.map((c) => ({ color: c, shape: 'square' as const }));
    }
    const items: { color: (typeof COLOR_OPTIONS)[number]; shape: 'circle' | 'square' | 'triangle' }[] = [];
    COLOR_OPTIONS.forEach((c) => {
      SHAPE_OPTIONS.forEach((s) => {
        items.push({ color: c, shape: s });
      });
    });
    return items;
  }, [level]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 flex items-center justify-between gap-4">
        <span className="text-sm font-bold text-[#202A44] tabular-nums">
          Instruksi: {step}/{totalPrompts}
        </span>
        <ProgressBar value={step} max={totalPrompts} accentColor="#4C9C98" />
      </div>

      <div className="bg-white border border-[#202A44]/12 rounded-3xl p-6 text-center space-y-6">
        <div
          className="inline-block px-5 py-3 rounded-2xl border-2 border-[#202A44] text-base sm:text-lg font-extrabold text-[#202A44] transition-colors"
          style={{ backgroundColor: level >= 2 ? `${prompt.decoBg}35` : '#F7F5F2' }}
        >
          {prompt.instructionText}
        </div>

        <div className={`grid ${level < 3 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3 sm:grid-cols-4'} gap-3`}>
          {choices.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handlePick(item.color.id, item.shape)}
              className="p-4 rounded-2xl bg-[#F7F5F2] border border-[#202A44]/15 hover:border-[#202A44] hover:bg-white transition-all flex flex-col items-center justify-center gap-2 cursor-pointer"
            >
              {item.shape === 'triangle' ? (
                <svg width="44" height="40" viewBox="0 0 44 40">
                  <polygon points="22,4 40,36 4,36" fill={item.color.hex} stroke="#202A44" strokeWidth="2.5" />
                </svg>
              ) : (
                <div
                  style={{ backgroundColor: item.color.hex }}
                  className={`w-10 h-10 border-2 border-[#202A44] ${
                    item.shape === 'circle' ? 'rounded-full' : 'rounded-lg'
                  }`}
                />
              )}
              {level < 3 && (
                <span className="text-xs font-bold text-[#202A44]">{item.color.name}</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
