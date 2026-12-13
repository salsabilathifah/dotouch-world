import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Eye, RotateCcw, XCircle } from 'lucide-react';
import { GUESS_UNITED_PLAYERS } from '../data/questionsUnited';
import { pickSessionVariations, shuffleArray } from '../systems/randomizer';
import { soundEngine } from '../systems/audio';
import { useGameplayPausedRef } from '../systems/pauseContext';

interface UnitedCommonProps {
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

// 2. GUESS THE UNITED PLAYER
export const GuessUnitedPlayerGame: React.FC<UnitedCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const player = useMemo(() => {
    const pool = GUESS_UNITED_PLAYERS.filter((p) => p.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const shuffledOptions = useMemo(() => shuffleArray(player.options), [player]);
  const [revealedClues, setRevealedClues] = useState(1);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [answered, setAnswered] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  useEffect(() => {
    onVariationUsed(player.id);
    onBilaSpeak('Tebak legenda Manchester United dari siluet dan petunjuk karier!', 'happy');
  }, [player, onBilaSpeak, onVariationUsed]);

  const revealMore = () => {
    if (revealedClues < player.clues.length) {
      soundEngine.playClick();
      setRevealedClues((c) => c + 1);
    }
  };

  const submitGuess = (opt: string) => {
    if (status === 'correct') return;
    setAnswered(opt);

    if (opt === player.name) {
      soundEngine.playGoal();
      setStatus('correct');
      setRevealedClues(player.clues.length);
      onBilaSpeak(player.bilaCorrect, 'proud');
    } else {
      soundEngine.playWrong();
      setStatus('wrong');
      const nm = mistakes + 1;
      const nh = Math.max(0, hearts - 1);
      setMistakes(nm);
      setHearts(nh);
      onHeartsChange(nh, true);
      onBilaSpeak(player.bilaWrong, 'teasing');
      if (nh <= 0) {
        window.setTimeout(() => {
          onComplete({ won: false, score: 0, correctCount: 0, incorrectCount: nm, remainingHearts: 0 });
        }, 1100);
      }
    }
  };

  // Progressive silhouette clarity based on revealed clues
  const revealPct = Math.round((revealedClues / player.clues.length) * 100);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#B91C1C]/25 rounded-3xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Progressive Player Jersey Silhouette */}
        <div className="md:col-span-4 flex flex-col items-center justify-center bg-[#FBF3F3] border border-[#B91C1C]/20 rounded-2xl p-6">
          <svg width="140" height="150" viewBox="0 0 140 150" fill="none">
            {/* Shirt silhouette */}
            <path
              d="M34 32L14 50L28 68L40 58V132H100V58L112 68L126 50L106 32L86 24C82 32 58 32 54 24L34 32Z"
              fill={status === 'correct' || revealPct >= 60 ? '#B91C1C' : '#151D32'}
              stroke="#151D32"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Collar */}
            <path d="M54 24C58 34 82 34 86 24" stroke="#FFFFFF" strokeWidth="3" fill="none" />
            {/* Progressive Shirt Number Reveal */}
            <text
              x="70"
              y="92"
              textAnchor="middle"
              fill={status === 'correct' || revealedClues >= 2 ? '#FFFFFF' : '#FFFFFF33'}
              fontSize="28"
              fontWeight="800"
            >
              {status === 'correct' || revealedClues >= 2 ? player.shirtNumber : '?'}
            </text>
          </svg>
          <div className="mt-2 text-xs font-bold text-[#777986] text-center">
            {status === 'correct'
              ? `${player.position} · ${player.era}`
              : `Siluet Terbuka: ${revealPct}%`}
          </div>
        </div>

        {/* Progressive Clue Cards */}
        <div className="md:col-span-8 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B91C1C]">
              Petunjuk Karier ({revealedClues}/{player.clues.length})
            </span>
            {revealedClues < player.clues.length && status !== 'correct' && (
              <button
                onClick={revealMore}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF3F3] border border-[#B91C1C]/30 text-xs font-bold text-[#B91C1C] hover:bg-[#F8DFDF] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Buka Petunjuk Berikutnya</span>
              </button>
            )}
          </div>

          <div className="space-y-2">
            {player.clues.slice(0, revealedClues).map((clue, idx) => (
              <div
                key={idx}
                className="bg-[#F7F5F2] border border-[#202A44]/10 rounded-xl px-4 py-2.5 text-sm text-[#202A44]"
              >
                <span className="font-bold text-[#B91C1C] mr-2">#{idx + 1}</span>
                {clue}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {shuffledOptions.map((opt) => {
          const isPicked = answered === opt;
          const isRight = status === 'correct' && opt === player.name;
          return (
            <button
              key={opt}
              disabled={status === 'correct'}
              onClick={() => submitGuess(opt)}
              className={`p-4 rounded-2xl border-2 text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                isRight
                  ? 'bg-[#65A887]/20 border-[#65A887] text-[#2E6B4F]'
                  : isPicked && status === 'wrong'
                    ? 'bg-[#DE737A]/20 border-[#DE737A] text-[#9B2C35]'
                    : 'bg-white border-[#202A44]/15 hover:border-[#B91C1C] text-[#202A44]'
              }`}
            >
              <span>{opt}</span>
              {isRight && <CheckCircle2 className="w-5 h-5 text-[#2E6B4F]" />}
              {isPicked && status === 'wrong' && <XCircle className="w-5 h-5 text-[#B91C1C]" />}
            </button>
          );
        })}
      </div>

      {status === 'correct' && (
        <div className="bg-[#65A887]/15 border border-[#65A887]/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#202A44] leading-relaxed">{player.explanation}</p>
          <button
            onClick={() =>
              onComplete({
                won: true,
                score: 120 + (player.clues.length - revealedClues) * 20 + hearts * 25,
                correctCount: 1,
                incorrectCount: mistakes,
                remainingHearts: hearts,
              })
            }
            className="px-5 py-2.5 rounded-xl bg-[#202A44] text-white text-xs font-bold hover:bg-[#151D32] shrink-0 cursor-pointer"
          >
            Selesaikan Level →
          </button>
        </div>
      )}
    </div>
  );
};

// 4. PENALTY MASTER (Interactive Pitch Canvas Shootout)
type AimZone = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-right';

const AIM_ZONES: { id: AimZone; label: string; x: number; y: number }[] = [
  { id: 'top-left', label: 'Atas Kiri', x: 145, y: 82 },
  { id: 'top-center', label: 'Atas Tengah', x: 250, y: 78 },
  { id: 'top-right', label: 'Atas Kanan', x: 355, y: 82 },
  { id: 'bottom-left', label: 'Bawah Kiri', x: 145, y: 142 },
  { id: 'bottom-right', label: 'Bawah Kanan', x: 355, y: 142 },
];

export const PenaltyMasterGame: React.FC<UnitedCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const config = useMemo(() => {
    const varIdx = recentIds[recentIds.length - 1]?.endsWith('v1') ? 2 : 1;
    const totalShots = level === 1 ? 3 : level === 2 ? 4 : 5;
    const targetGoals = level === 1 ? 2 : level === 2 ? 3 : level === 3 ? 4 : level === 4 ? 4 : 5;
    const consecutiveRequired = level === 5;
    return {
      id: `utd-pen-l${level}-v${varIdx}`,
      totalShots,
      targetGoals,
      consecutiveRequired,
      keeperSkill: level === 1 ? 0.2 : level === 2 ? 0.28 : level === 3 ? 0.35 : level === 4 ? 0.44 : 0.5,
      meterSpeed: 2.2 + level * 0.45,
    };
  }, [level, recentIds]);

  const [selectedZone, setSelectedZone] = useState<AimZone>('top-right');
  const [power, setPower] = useState(50);
  const [shotsTaken, setShotsTaken] = useState(0);
  const [goals, setGoals] = useState(0);
  const [consecutiveGoals, setConsecutiveGoals] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [misses, setMisses] = useState(0);
  const [phase, setPhase] = useState<'aiming' | 'animating' | 'ended'>('aiming');
  const [banner, setBanner] = useState('Pilih sudut gawang dan tekan TENDANG saat Power di zona hijau!');
  const [shotAnim, setShotAnim] = useState<{
    ballX: number;
    ballY: number;
    keeperX: number;
    keeperY: number;
  }>({ ballX: 250, ballY: 252, keeperX: 250, keeperY: 122 });

  const powerDirRef = useRef(1);
  const powerValRef = useRef(50);

  useEffect(() => {
    onVariationUsed(config.id);
    onBilaSpeak(
      config.consecutiveRequired
        ? 'Final Penalti! Cetak 5 gol BERUNTUN melawan kiper terkuat!'
        : `Adu penalti Old Trafford! Cetak ${config.targetGoals} gol dari ${config.totalShots} tendangan.`,
      'happy'
    );
  }, [config, onBilaSpeak, onVariationUsed]);

  // Animated power meter loop during aiming
  useEffect(() => {
    if (phase !== 'aiming') return;
    const id = window.setInterval(() => {
      if (pausedRef.current) return;
      powerValRef.current += powerDirRef.current * config.meterSpeed;
      if (powerValRef.current >= 100) {
        powerValRef.current = 100;
        powerDirRef.current = -1;
      } else if (powerValRef.current <= 5) {
        powerValRef.current = 5;
        powerDirRef.current = 1;
      }
      setPower(Math.round(powerValRef.current));
    }, 24);
    return () => window.clearInterval(id);
  }, [phase, config.meterSpeed]);

  const shootPenalty = () => {
    if (phase !== 'aiming') return;
    soundEngine.playKick();
    setPhase('animating');

    const zone = AIM_ZONES.find((z) => z.id === selectedZone)!;
    const curPower = powerValRef.current;

    // Power > 92 misses high over crossbar; Power < 25 weak shot easily saved
    const tooHigh = curPower > 92;
    const tooWeak = curPower < 24;

    // Keeper chooses a dive zone (smarter on higher levels)
    const keeperDivesToChosen = Math.random() < (tooWeak ? 0.85 : config.keeperSkill);
    const keeperZone = keeperDivesToChosen
      ? zone
      : AIM_ZONES.filter((z) => z.id !== zone.id)[Math.floor(Math.random() * (AIM_ZONES.length - 1))];

    const targetBallY = tooHigh ? 28 : zone.y;
    setShotAnim({
      ballX: zone.x,
      ballY: targetBallY,
      keeperX: keeperZone.x,
      keeperY: keeperZone.y,
    });

    const isGoal = !tooHigh && !tooWeak && keeperZone.id !== zone.id;

    window.setTimeout(() => {
      const nextShots = shotsTaken + 1;
      setShotsTaken(nextShots);

      if (isGoal) {
        soundEngine.playGoal();
        const ng = goals + 1;
        const nc = consecutiveGoals + 1;
        setGoals(ng);
        setConsecutiveGoals(nc);
        setBanner('GOOOAL! Bola menghujam gawang dengan sempurna!');
        onBilaSpeak('GOOOAL! Selebrasi dulu Duta!', 'proud');

        const winMet = config.consecutiveRequired ? nc >= 5 : ng >= config.targetGoals;
        if (winMet) {
          setPhase('ended');
          window.setTimeout(() => {
            onComplete({
              won: true,
              score: ng * 60 + hearts * 30,
              correctCount: ng,
              incorrectCount: misses,
              remainingHearts: hearts,
            });
          }, 700);
          return;
        }
      } else {
        soundEngine.playWrong();
        const nm = misses + 1;
        const nh = Math.max(0, hearts - 1);
        setMisses(nm);
        setConsecutiveGoals(0);
        setHearts(nh);
        onHeartsChange(nh, true);
        const reason = tooHigh
          ? 'Melambung di atas mistar!'
          : tooWeak
            ? 'Tendangan terlalu lemah, mudah ditangkap kiper!'
            : 'Kiper berhasil membaca arah bola!';
        setBanner(`GAGAL! ${reason}`);
        onBilaSpeak(reason + ' Fokus lagi!', 'teasing');

        if (nh <= 0) {
          setPhase('ended');
          window.setTimeout(() => {
            onComplete({
              won: false,
              score: goals * 40,
              correctCount: goals,
              incorrectCount: nm,
              remainingHearts: 0,
            });
          }, 800);
          return;
        }
      }

      if (!config.consecutiveRequired && nextShots >= config.totalShots) {
        setPhase('ended');
        const won = isGoal ? goals + 1 >= config.targetGoals : goals >= config.targetGoals;
        window.setTimeout(() => {
          onComplete({
            won,
            score: goals * 50,
            correctCount: goals,
            incorrectCount: misses,
            remainingHearts: hearts,
          });
        }, 700);
        return;
      }

      // Reset ball & keeper for next kick
      window.setTimeout(() => {
        setShotAnim({ ballX: 250, ballY: 252, keeperX: 250, keeperY: 122 });
        setBanner('Pilih sudut gawang dan atur power tendangan berikutnya!');
        setPhase('aiming');
      }, 650);
    }, 450);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        shootPenalty();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="space-y-4">
      {/* Scoreboard */}
      <div className="bg-[#151D32] text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#F2CF7A]">
            Old Trafford Penalty Scoreboard
          </div>
          <div className="text-base font-extrabold tabular-nums">
            {config.consecutiveRequired
              ? `Gol Beruntun: ${consecutiveGoals}/5`
              : `Gol: ${goals}/${config.targetGoals} · Tendangan: ${shotsTaken}/${config.totalShots}`}
          </div>
        </div>
        <button
          onClick={() => {
            soundEngine.playClick();
            setShotsTaken(0);
            setGoals(0);
            setConsecutiveGoals(0);
            setMisses(0);
            setHearts(3);
            onHeartsChange(3, false);
            setShotAnim({ ballX: 250, ballY: 252, keeperX: 250, keeperY: 122 });
            setPhase('aiming');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Ulang Sesi</span>
        </button>
      </div>

      {/* Pitch & Goal SVG Interactive Area */}
      <div className="bg-white border border-[#B91C1C]/20 rounded-3xl p-4 space-y-4">
        <div className="text-center text-xs font-bold text-[#202A44]">{banner}</div>

        <div className="relative w-full max-w-[540px] mx-auto">
          <svg viewBox="0 0 500 280" className="w-full h-auto rounded-2xl border border-[#202A44]/15 block">
            {/* Stadium backdrop & grass */}
            <rect x="0" y="0" width="500" height="165" fill="#151D32" />
            <rect x="0" y="165" width="500" height="115" fill="#2E7D52" />
            <rect x="0" y="185" width="500" height="30" fill="#286E48" />
            {/* Penalty box lines */}
            <rect x="75" y="165" width="350" height="90" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="2" />
            <circle cx="250" cy="252" r="3" fill="#FFFFFF" />

            {/* Goal frame & net */}
            <rect x="115" y="55" width="270" height="110" fill="#FFFFFF" fillOpacity="0.08" stroke="#FFFFFF" strokeWidth="4" />
            <line x1="115" y1="90" x2="385" y2="90" stroke="#FFFFFF" strokeOpacity="0.2" />
            <line x1="115" y1="125" x2="385" y2="125" stroke="#FFFFFF" strokeOpacity="0.2" />
            <line x1="182" y1="55" x2="182" y2="165" stroke="#FFFFFF" strokeOpacity="0.2" />
            <line x1="250" y1="55" x2="250" y2="165" stroke="#FFFFFF" strokeOpacity="0.2" />
            <line x1="318" y1="55" x2="318" y2="165" stroke="#FFFFFF" strokeOpacity="0.2" />

            {/* Clickable aim targets inside goal */}
            {AIM_ZONES.map((z) => {
              const active = selectedZone === z.id;
              return (
                <g
                  key={z.id}
                  onClick={() => {
                    if (phase === 'aiming') {
                      soundEngine.playClick();
                      setSelectedZone(z.id);
                    }
                  }}
                  className="cursor-pointer"
                >
                  <circle cx={z.x} cy={z.y} r="28" fill="transparent" />
                  <circle
                    cx={z.x}
                    cy={z.y}
                    r="18"
                    fill={active ? '#F2CF7A' : '#FFFFFF'}
                    fillOpacity={active ? 0.38 : 0.14}
                    stroke={active ? '#F2CF7A' : '#FFFFFF'}
                    strokeWidth={active ? 2.5 : 1.5}
                    strokeDasharray={active ? undefined : '4 3'}
                  />
                  {active && <circle cx={z.x} cy={z.y} r="4" fill="#F2CF7A" />}
                </g>
              );
            })}

            {/* Goalkeeper */}
            <g
              style={{
                transform: `translate(${shotAnim.keeperX}px, ${shotAnim.keeperY}px)`,
                transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <rect x="-14" y="-14" width="28" height="36" rx="8" fill="#F2CF7A" stroke="#151D32" strokeWidth="2.5" />
              <circle cx="0" cy="-22" r="9" fill="#FDE6D8" stroke="#151D32" strokeWidth="2" />
              <line x1="-22" y1="-4" x2="22" y2="-4" stroke="#151D32" strokeWidth="4" strokeLinecap="round" />
            </g>

            {/* Football */}
            <g
              style={{
                transform: `translate(${shotAnim.ballX}px, ${shotAnim.ballY}px)`,
                transition: 'transform 400ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <circle cx="0" cy="0" r="11" fill="#FFFFFF" stroke="#151D32" strokeWidth="2.2" />
              <polygon points="0,-5 5,-1 3,5 -3,5 -5,-1" fill="#151D32" />
            </g>
          </svg>
        </div>

        {/* Power Meter & Shoot Button */}
        <div className="max-w-[540px] mx-auto space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-[#202A44] mb-1">
              <span>Kekuatan Tendangan (Zona Optimal: 35% – 85%)</span>
              <span className="tabular-nums">{power}%</span>
            </div>
            <div className="relative h-4 bg-[#F7F5F2] border border-[#202A44]/15 rounded-full overflow-hidden">
              {/* Optimal green band */}
              <div className="absolute inset-y-0 left-[35%] right-[15%] bg-[#65A887]/35" />
              {/* Current indicator */}
              <div
                className="absolute inset-y-0 w-2.5 bg-[#B91C1C] rounded-full"
                style={{ left: `calc(${power}% - 5px)` }}
              />
            </div>
          </div>

          <button
            onClick={shootPenalty}
            disabled={phase !== 'aiming'}
            className="w-full py-3.5 rounded-xl bg-[#B91C1C] text-white font-extrabold text-sm hover:bg-[#991B1B] disabled:opacity-50 cursor-pointer"
          >
            TENDANG PENALTI! (Klik / Spasi)
          </button>
        </div>
      </div>
    </div>
  );
};
