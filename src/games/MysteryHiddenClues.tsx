import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import { HIDDEN_CLUES_SCENES, HiddenClueTarget } from '../data/questionsMystery';
import { pickSessionVariations } from '../systems/randomizer';
import { soundEngine } from '../systems/audio';
import { useGameplayPausedRef } from '../systems/pauseContext';
import { TimerDisplay } from '../components/SharedUI';

interface HiddenCluesProps {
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

const renderItemGlyph = (shape: HiddenClueTarget['shape'], color: string) => {
  switch (shape) {
    case 'mug':
      return (
        <g>
          <rect x="-10" y="-8" width="16" height="18" rx="3" fill={color} stroke="#151D32" strokeWidth="2" />
          <path d="M6 -4 H11 C13 -4 13 6 11 6 H6" fill="none" stroke="#151D32" strokeWidth="2" />
        </g>
      );
    case 'key':
      return (
        <g>
          <circle cx="-6" cy="0" r="6" fill={color} stroke="#151D32" strokeWidth="2" />
          <path d="M0 0 H14 M10 0 V5 M14 0 V4" stroke="#151D32" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'glasses':
      return (
        <g>
          <circle cx="-8" cy="0" r="6" fill="#FFFFFF" fillOpacity="0.6" stroke={color} strokeWidth="2.4" />
          <circle cx="8" cy="0" r="6" fill="#FFFFFF" fillOpacity="0.6" stroke={color} strokeWidth="2.4" />
          <path d="M-2 0 H2" stroke={color} strokeWidth="2.4" />
        </g>
      );
    case 'briefcase':
      return (
        <g>
          <rect x="-13" y="-8" width="26" height="18" rx="3" fill={color} stroke="#151D32" strokeWidth="2" />
          <path d="M-5 -8 V-12 H5 V-8" fill="none" stroke="#151D32" strokeWidth="2" />
          <rect x="-2" y="-2" width="4" height="4" fill="#F2CF7A" />
        </g>
      );
    case 'notebook':
      return (
        <g>
          <rect x="-10" y="-12" width="20" height="24" rx="2" fill={color} stroke="#151D32" strokeWidth="2" />
          <line x1="-5" y1="-12" x2="-5" y2="12" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      );
    case 'usb':
      return (
        <g>
          <rect x="-10" y="-6" width="14" height="12" rx="2" fill={color} stroke="#151D32" strokeWidth="2" />
          <rect x="4" y="-4" width="7" height="8" fill="#E2E8F0" stroke="#151D32" strokeWidth="1.5" />
        </g>
      );
    case 'card':
      return (
        <g>
          <rect x="-12" y="-8" width="24" height="16" rx="2" fill={color} stroke="#151D32" strokeWidth="2" />
          <rect x="-8" y="-3" width="6" height="4" fill="#F2CF7A" />
        </g>
      );
    case 'watch':
      return (
        <g>
          <rect x="-4" y="-14" width="8" height="28" rx="2" fill="#292B35" />
          <circle cx="0" cy="0" r="8" fill={color} stroke="#151D32" strokeWidth="2" />
          <path d="M0 -4 V0 L3 2" stroke="#151D32" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case 'envelope':
      return (
        <g>
          <rect x="-12" y="-8" width="24" height="16" rx="2" fill={color} stroke="#151D32" strokeWidth="2" />
          <path d="M-12 -8 L0 2 L12 -8" fill="none" stroke="#151D32" strokeWidth="2" />
        </g>
      );
    case 'camera':
      return (
        <g>
          <rect x="-12" y="-8" width="24" height="17" rx="3" fill={color} stroke="#151D32" strokeWidth="2" />
          <circle cx="0" cy="1" r="5" fill="#C6E8E8" stroke="#151D32" strokeWidth="1.8" />
        </g>
      );
    case 'plant':
      return (
        <g>
          <polygon points="-7,2 7,2 5,13 -5,13" fill="#EF927E" stroke="#151D32" strokeWidth="1.8" />
          <circle cx="0" cy="-4" r="7" fill={color} stroke="#151D32" strokeWidth="1.8" />
        </g>
      );
    case 'lamp':
      return (
        <g>
          <polygon points="-10,-2 10,-2 6,-13 -6,-13" fill={color} stroke="#151D32" strokeWidth="2" />
          <line x1="0" y1="-2" x2="0" y2="10" stroke="#151D32" strokeWidth="2.4" />
          <line x1="-6" y1="10" x2="6" y2="10" stroke="#151D32" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'ticket':
      return (
        <g>
          <rect x="-13" y="-7" width="26" height="14" rx="2" fill={color} stroke="#151D32" strokeWidth="2" />
          <line x1="3" y1="-7" x2="3" y2="7" stroke="#151D32" strokeWidth="1.5" strokeDasharray="2 2" />
        </g>
      );
    case 'stamp':
      return (
        <g>
          <rect x="-10" y="2" width="20" height="7" rx="1" fill={color} stroke="#151D32" strokeWidth="2" />
          <path d="M-4 2 V-6 C-4 -10 4 -10 4 -6 V2" fill="#202A44" stroke="#151D32" strokeWidth="1.8" />
        </g>
      );
    case 'compass':
      return (
        <g>
          <circle cx="0" cy="0" r="10" fill={color} stroke="#151D32" strokeWidth="2" />
          <polygon points="0,-6 3,0 0,6 -3,0" fill="#FFFFFF" stroke="#151D32" strokeWidth="1.2" />
        </g>
      );
  }
};

export const MysteryHiddenClues: React.FC<HiddenCluesProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const scene = useMemo(() => {
    const pool = HIDDEN_CLUES_SCENES.filter((s) => s.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(scene.timeLimitSeconds);
  const [ended, setEnded] = useState(false);

  const foundCountRef = useRef(0);
  foundCountRef.current = foundIds.length;
  const mistakesRef = useRef(0);
  mistakesRef.current = mistakes;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onHeartsChangeRef = useRef(onHeartsChange);
  onHeartsChangeRef.current = onHeartsChange;

  useEffect(() => {
    onVariationUsed(scene.id);
    onBilaSpeak(scene.storyLead, 'happy');
  }, [scene, onBilaSpeak, onVariationUsed]);

  useEffect(() => {
    if (ended) return;
    const t = window.setInterval(() => {
      if (pausedRef.current) return;
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [ended, pausedRef]);

  useEffect(() => {
    if (timeLeft > 0 || ended) return;
    setEnded(true);
    soundEngine.playGameOver();
    onHeartsChangeRef.current(0, true);
    onCompleteRef.current({
      won: false,
      score: foundCountRef.current * 30,
      correctCount: foundCountRef.current,
      incorrectCount: mistakesRef.current + 1,
      remainingHearts: 0,
    });
  }, [timeLeft, ended]);

  const handleTargetClick = (target: HiddenClueTarget, e: React.MouseEvent) => {
    e.stopPropagation();
    if (ended || foundIds.includes(target.id)) return;

    soundEngine.playCorrect();
    const nextFound = [...foundIds, target.id];
    setFoundIds(nextFound);
    onBilaSpeak(`Ketemu! "${target.label}" berhasil diamankan.`, 'proud');

    if (nextFound.length === scene.targets.length) {
      setEnded(true);
      window.setTimeout(() => {
        onComplete({
          won: true,
          score: nextFound.length * 40 + timeLeft * 4,
          correctCount: nextFound.length,
          incorrectCount: mistakes,
          remainingHearts: hearts,
        });
      }, 450);
    }
  };

  const handleMissClick = () => {
    if (ended) return;
    soundEngine.playWrong();
    const nextMistakes = mistakes + 1;
    setMistakes(nextMistakes);
    // Allow 2 warning misclicks per Heart (3 misclicks -> 1 heart lost? Let's make every 2 misclicks = -1 heart)
    if (nextMistakes % 2 === 0) {
      const nextHearts = Math.max(0, hearts - 1);
      setHearts(nextHearts);
      onHeartsChange(nextHearts, true);
      onBilaSpeak('Bukan benda bukti tuh, Duta! Hati-hati ngeklik sembarangan.', 'teasing');
      if (nextHearts <= 0) {
        setEnded(true);
        onComplete({
          won: false,
          score: foundIds.length * 30,
          correctCount: foundIds.length,
          incorrectCount: nextMistakes,
          remainingHearts: 0,
        });
      }
    } else {
      onBilaSpeak('Zonk! Coba arahkan lebih teliti ke objek di daftar.', 'surprised');
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#8B78C6]">
            Lokasi: {scene.settingName}
          </div>
          <div className="text-sm font-bold text-[#202A44] tabular-nums">
            Ditemukan: {foundIds.length}/{scene.targets.length} benda
          </div>
        </div>
        <TimerDisplay secondsLeft={timeLeft} />
      </div>

      {/* Interactive SVG Scene */}
      <div className="bg-white border border-[#202A44]/15 rounded-3xl p-3 sm:p-4">
        <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-[#202A44]/15 cursor-crosshair">
          <svg
            viewBox="0 0 800 500"
            className="w-full h-full block"
            onClick={handleMissClick}
          >
            {/* Room Wall & Floor */}
            <rect x="0" y="0" width="800" height="320" fill={scene.palette.wall} />
            <rect x="0" y="320" width="800" height="180" fill={scene.palette.floor} />
            <line x1="0" y1="320" x2="800" y2="320" stroke="#202A44" strokeOpacity="0.2" strokeWidth="2" />

            {/* Architectural room furniture silhouettes */}
            <rect x="40" y="70" width="150" height="110" rx="6" fill="#FFFFFF" fillOpacity="0.55" stroke="#202A44" strokeOpacity="0.2" strokeWidth="2" />
            <line x1="115" y1="70" x2="115" y2="180" stroke="#202A44" strokeOpacity="0.18" strokeWidth="2" />
            <rect x="260" y="65" width="180" height="90" rx="4" fill="#FFFFFF" fillOpacity="0.4" stroke="#202A44" strokeOpacity="0.18" strokeWidth="2" />
            <rect x="520" y="80" width="220" height="170" rx="6" fill={scene.palette.furniture} fillOpacity="0.16" stroke="#202A44" strokeOpacity="0.2" strokeWidth="2" />
            {/* Desk / Counter */}
            <rect x="90" y="250" width="620" height="24" rx="5" fill={scene.palette.furniture} stroke="#151D32" strokeWidth="2" />
            <rect x="130" y="274" width="22" height="120" fill={scene.palette.furniture} stroke="#151D32" strokeWidth="2" />
            <rect x="648" y="274" width="22" height="120" fill={scene.palette.furniture} stroke="#151D32" strokeWidth="2" />
            {/* Side rug */}
            <ellipse cx="400" cy="410" rx="240" ry="48" fill={scene.palette.accent} fillOpacity="0.18" stroke="#202A44" strokeOpacity="0.15" strokeWidth="2" />

            {/* Interactive Hidden Clue Targets with generous clickable areas */}
            {scene.targets.map((target) => {
              const cx = (target.x / 100) * 800;
              const cy = (target.y / 100) * 500;
              const found = foundIds.includes(target.id);
              const hitR = (target.radius / 100) * 800;

              return (
                <g
                  key={target.id}
                  transform={`translate(${cx}, ${cy})`}
                  onClick={(e) => handleTargetClick(target, e)}
                  className="cursor-pointer group"
                >
                  {/* Generous transparent hitbox */}
                  <circle cx="0" cy="0" r={hitR} fill="transparent" />
                  <g className={found ? 'opacity-30' : 'group-hover:scale-110 transition-transform'}>
                    {renderItemGlyph(target.shape, target.color)}
                  </g>
                  {found && (
                    <circle cx="0" cy="0" r="18" fill="none" stroke="#65A887" strokeWidth="3" />
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Evidence Checklist */}
        <div className="mt-4">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#777986] mb-2">
            <Search className="w-3.5 h-3.5" />
            <span>Daftar Bukti yang Harus Dicari:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {scene.targets.map((t) => {
              const found = foundIds.includes(t.id);
              return (
                <div
                  key={t.id}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    found
                      ? 'bg-[#65A887]/18 border-[#65A887] text-[#2E6B4F] line-through'
                      : 'bg-[#F7F5F2] border-[#202A44]/12 text-[#202A44]'
                  }`}
                >
                  {found && <CheckCircle2 className="w-3.5 h-3.5 text-[#65A887]" />}
                  <span>{t.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
