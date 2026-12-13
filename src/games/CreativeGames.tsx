import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eraser,
  Eye,
  Highlighter,
  PaintBucket,
  Pencil,
  Redo2,
  RotateCw,
  Shuffle,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  COLOR_MATCH_BRIEFS,
  DRAWING_PROMPTS,
  DrawingRoastPool,
  STORY_BUILDER_PROMPTS,
} from '../data/configsReflexArcadeCreative';
import { pickSessionVariations } from '../systems/randomizer';
import { soundEngine } from '../systems/audio';
import { useGameplayPausedRef } from '../systems/pauseContext';
import { ProgressBar, TimerDisplay } from '../components/SharedUI';
import { BilaAvatar } from '../components/Illustrations';

interface CreativeCommonProps {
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

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function calcColorAccuracy(rgb: [number, number, number], targetHex: string): number {
  const [tr, tg, tb] = hexToRgb(targetHex);
  const dist = Math.sqrt((rgb[0] - tr) ** 2 + (rgb[1] - tg) ** 2 + (rgb[2] - tb) ** 2);
  // Max Euclidean RGB distance is sqrt(255^2 * 3) = 441.67295
  return Math.max(0, Math.min(100, Math.round((1 - dist / 441.67295) * 100)));
}

function buildColorDirectionHint(rgb: [number, number, number], targetHex: string): string {
  const [tr, tg, tb] = hexToRgb(targetHex);
  const diffs = [
    { label: 'Merah', delta: rgb[0] - tr },
    { label: 'Hijau', delta: rgb[1] - tg },
    { label: 'Biru', delta: rgb[2] - tb },
  ].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

  const main = diffs[0];
  const lumDiff = rgb[0] + rgb[1] + rgb[2] - (tr + tg + tb);
  if (Math.abs(lumDiff) > 130) {
    return lumDiff > 0 ? 'Racikanmu masih terlalu terang, turunkan nilai RGB.' : 'Racikanmu masih terlalu gelap, naikkan nilai RGB.';
  }
  if (main.delta > 16) return `Pigmen ${main.label} masih kebanyakan! Turunkan sedikit.`;
  if (main.delta < -16) return `Pigmen ${main.label} masih kurang! Tambahkan lagi.`;
  return 'Sudah nyaris pas! Haluskan sedikit keseimbangan warnanya.';
}

// 1. COLOR MATCH: RGB PIGMENT MIXING LAB
const PIGMENT_PRESETS: { label: string; rgb: [number, number, number]; dot: string }[] = [
  { label: 'Merah', rgb: [220, 60, 60], dot: '#DC3C3C' },
  { label: 'Hijau', rgb: [60, 185, 100], dot: '#3CB964' },
  { label: 'Biru', rgb: [55, 105, 220], dot: '#3769DC' },
  { label: 'Kuning', rgb: [240, 200, 70], dot: '#F0C846' },
  { label: 'Putih', rgb: [240, 240, 240], dot: '#F0F0F0' },
  { label: 'Gelap', rgb: [35, 42, 62], dot: '#232A3E' },
];

export const ColorMatchGame: React.FC<CreativeCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const brief = useMemo(() => {
    const pool = COLOR_MATCH_BRIEFS.filter((b) => b.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const [targetIdx, setTargetIdx] = useState(0);
  const [rgb, setRgb] = useState<[number, number, number]>([128, 128, 128]);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(brief.timeLimitSeconds);
  const [targetVisible, setTargetVisible] = useState(true);
  const [lastFeedback, setLastFeedback] = useState<{ accuracy: number; hint: string } | null>(null);
  const [ended, setEnded] = useState(false);

  const mistakesRef = useRef(0);
  mistakesRef.current = mistakes;
  const targetIdxRef = useRef(0);
  targetIdxRef.current = targetIdx;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onHeartsChangeRef = useRef(onHeartsChange);
  onHeartsChangeRef.current = onHeartsChange;
  const onBilaSpeakRef = useRef(onBilaSpeak);
  onBilaSpeakRef.current = onBilaSpeak;

  useEffect(() => {
    setTargetIdx(0);
    setRgb([128, 128, 128]);
    setHearts(3);
    setMistakes(0);
    setTimeLeft(brief.timeLimitSeconds);
    setTargetVisible(true);
    setLastFeedback(null);
    setEnded(false);
    onVariationUsed(brief.id);
    onBilaSpeak(brief.brief, 'happy');
  }, [brief, onBilaSpeak, onVariationUsed]);

  // Countdown tick (pause-aware)
  useEffect(() => {
    if (ended) return;
    const t = window.setInterval(() => {
      if (pausedRef.current) return;
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [ended, pausedRef]);

  // Timeout outcome (runs cleanly after render)
  useEffect(() => {
    if (timeLeft > 0 || ended) return;
    setEnded(true);
    soundEngine.playGameOver();
    onHeartsChangeRef.current(0, true);
    onBilaSpeakRef.current('Waktu racik warna habis! Kurang cepat sedikit nih Duta.', 'teasing');
    onCompleteRef.current({
      won: false,
      score: targetIdxRef.current * 25,
      correctCount: targetIdxRef.current,
      incorrectCount: mistakesRef.current + 1,
      remainingHearts: 0,
    });
  }, [timeLeft, ended]);

  // Memory flash mode auto-hide (for L3 and L5)
  useEffect(() => {
    if (!brief.memoryFlashSeconds || ended) {
      setTargetVisible(true);
      return;
    }
    setTargetVisible(true);
    let elapsedMs = 0;
    const limitMs = brief.memoryFlashSeconds * 1000;
    const watcher = window.setInterval(() => {
      if (pausedRef.current) return;
      elapsedMs += 100;
      if (elapsedMs >= limitMs) {
        window.clearInterval(watcher);
        setTargetVisible(false);
      }
    }, 100);
    return () => window.clearInterval(watcher);
  }, [brief.memoryFlashSeconds, targetIdx, ended, pausedRef]);

  const currentTarget = brief.targets[targetIdx] ?? brief.targets[0];
  const liveAccuracy = calcColorAccuracy(rgb, currentTarget.hex);
  const playerHex = rgbToHex(rgb[0], rgb[1], rgb[2]);

  const updateChannel = (index: 0 | 1 | 2, val: number) => {
    const clamped = Math.max(0, Math.min(255, Math.round(val)));
    setRgb((prev) => {
      const next: [number, number, number] = [...prev] as [number, number, number];
      next[index] = clamped;
      return next;
    });
  };

  const handlePeek = () => {
    if (ended || targetVisible || timeLeft <= 4) return;
    soundEngine.playReveal();
    setTimeLeft((t) => Math.max(1, t - 3));
    setTargetVisible(true);
    onBilaSpeak('Intip cepat (-3 detik)! Hafalkan warnanya sebelum tertutup lagi.', 'surprised');
    window.setTimeout(() => {
      setTargetVisible(false);
    }, (brief.memoryFlashSeconds ?? 3.5) * 1000);
  };

  const handleCheckMix = () => {
    if (ended) return;
    if (liveAccuracy >= brief.minAccuracyPct) {
      soundEngine.playCorrect();
      setLastFeedback(null);
      const nextIdx = targetIdx + 1;
      if (nextIdx >= brief.targets.length) {
        setEnded(true);
        onBilaSpeak(`Gokil Duta! Semua ${brief.targets.length} warna teracik presisi (akhir: ${liveAccuracy}%).`, 'proud');
        onComplete({
          won: true,
          score: brief.targets.length * 40 + timeLeft * 3 + hearts * 25,
          correctCount: brief.targets.length,
          incorrectCount: mistakes,
          remainingHearts: hearts,
        });
      } else {
        onBilaSpeak(
          `Klop (${liveAccuracy}%)! Lanjut racik warna ke-${nextIdx + 1}: ${brief.targets[nextIdx].name}.`,
          'proud'
        );
        setTargetIdx(nextIdx);
        setRgb([128, 128, 128]);
      }
    } else {
      soundEngine.playWrong();
      const hint = buildColorDirectionHint(rgb, currentTarget.hex);
      const nm = mistakes + 1;
      const nh = Math.max(0, hearts - 1);
      setMistakes(nm);
      setHearts(nh);
      setLastFeedback({ accuracy: liveAccuracy, hint });
      onHeartsChange(nh, true);
      onBilaSpeak(`Akurasi baru ${liveAccuracy}% (butuh min. ${brief.minAccuracyPct}%). ${hint}`, 'teasing');
      if (nh <= 0) {
        setEnded(true);
        soundEngine.playGameOver();
        onComplete({
          won: false,
          score: targetIdx * 25,
          correctCount: targetIdx,
          incorrectCount: nm,
          remainingHearts: 0,
        });
      }
    }
  };

  return (
    <div className="space-y-4 animate-enter-up">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#8B78C6]">
              {brief.title} • Warna {targetIdx + 1}/{brief.targets.length}
            </div>
            <p className="text-sm font-bold text-[#202A44] mt-0.5">{brief.brief}</p>
          </div>
          <TimerDisplay secondsLeft={timeLeft} />
        </div>
        <ProgressBar
          value={targetIdx}
          max={brief.targets.length}
          accentColor="#8B78C6"
          label={`Target Aktif: ${currentTarget.name} (Min. ${brief.minAccuracyPct}% cocok)`}
        />
      </div>

      <div className="bg-white border border-[#202A44]/12 rounded-3xl p-4 sm:p-6 space-y-5">
        {/* Swatch Comparison Stage */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-[#202A44]/12 bg-[#F7F5F2] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#777986]">Warna Target</span>
              <span className="text-xs font-bold text-[#202A44]">{currentTarget.name}</span>
            </div>
            {targetVisible ? (
              <div
                className="w-full h-24 sm:h-28 rounded-xl border-2 border-[#202A44]/20 shadow-inner transition-colors duration-200"
                style={{ backgroundColor: currentTarget.hex }}
              />
            ) : (
              <div className="w-full h-24 sm:h-28 rounded-xl border-2 border-dashed border-[#8B78C6]/50 bg-[#202A44] text-white flex flex-col items-center justify-center p-3 text-center gap-2">
                <span className="text-xs font-bold text-[#DCD6F7]">Mode Ingatan — Target Tertutup!</span>
                <button
                  type="button"
                  onClick={handlePeek}
                  disabled={timeLeft <= 4}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold disabled:opacity-40 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Intip Lagi (-3s)</span>
                </button>
              </div>
            )}
            <p className="text-xs text-[#777986] mt-2.5 leading-snug">
              Petunjuk: <span className="font-semibold text-[#202A44]">{currentTarget.clue}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-[#202A44]/12 bg-[#F7F5F2] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#777986]">Racikan Duta</span>
              <span className="text-xs font-bold tabular-nums text-[#202A44]">{playerHex}</span>
            </div>
            <div
              className="w-full h-24 sm:h-28 rounded-xl border-2 border-[#202A44]/25 shadow-inner transition-colors duration-75"
              style={{ backgroundColor: playerHex }}
            />
            <div className="mt-2.5">
              {!brief.hideLiveMeter ? (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#777986]">Kecocokan langsung:</span>
                    <span
                      className={`font-bold tabular-nums ${
                        liveAccuracy >= brief.minAccuracyPct ? 'text-[#2E6B4F]' : 'text-[#202A44]'
                      }`}
                    >
                      {liveAccuracy}% / {brief.minAccuracyPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#202A44]/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-150"
                      style={{
                        width: `${liveAccuracy}%`,
                        backgroundColor: liveAccuracy >= brief.minAccuracyPct ? '#65A887' : '#8B78C6',
                      }}
                    />
                  </div>
                </div>
              ) : (
                <p className="text-xs font-semibold text-[#8B78C6]">
                  Blind Mode aktif — meteran disembunyikan sampai kamu tekan Cek Racikan!
                </p>
              )}
            </div>
          </div>
        </div>

        {lastFeedback && (
          <div className="rounded-xl border border-[#DE737A]/35 bg-[#FCF4F6] px-4 py-2.5 text-xs font-semibold text-[#9B2C35] animate-pop-in">
            Hasil cek terakhir: <span className="font-bold tabular-nums">{lastFeedback.accuracy}%</span> — {lastFeedback.hint}
          </div>
        )}

        {/* RGB Pigment Sliders */}
        <div className="space-y-3.5 pt-2 border-t border-[#202A44]/10">
          {(
            [
              { idx: 0 as const, label: 'Merah (R)', color: '#DE737A', accent: 'accent-[#DE737A]' },
              { idx: 1 as const, label: 'Hijau (G)', color: '#65A887', accent: 'accent-[#65A887]' },
              { idx: 2 as const, label: 'Biru (B)', color: '#4C9C98', accent: 'accent-[#4C9C98]' },
            ] as const
          ).map((ch) => (
            <div key={ch.label} className="flex items-center gap-3">
              <div className="w-20 sm:w-24 shrink-0 flex items-center gap-1.5 text-xs font-bold text-[#202A44]">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ch.color }} />
                <span>{ch.label}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playToggle();
                  updateChannel(ch.idx, rgb[ch.idx] - 5);
                }}
                className="w-7 h-7 rounded-lg border border-[#202A44]/15 bg-[#F7F5F2] text-xs font-bold text-[#202A44] hover:bg-[#202A44]/10 cursor-pointer shrink-0"
              >
                -
              </button>
              <input
                type="range"
                min={0}
                max={255}
                value={rgb[ch.idx]}
                onChange={(e) => updateChannel(ch.idx, Number(e.target.value))}
                className={`flex-1 h-2.5 rounded-lg cursor-pointer ${ch.accent}`}
                aria-label={ch.label}
              />
              <button
                type="button"
                onClick={() => {
                  soundEngine.playToggle();
                  updateChannel(ch.idx, rgb[ch.idx] + 5);
                }}
                className="w-7 h-7 rounded-lg border border-[#202A44]/15 bg-[#F7F5F2] text-xs font-bold text-[#202A44] hover:bg-[#202A44]/10 cursor-pointer shrink-0"
              >
                +
              </button>
              <span className="w-9 text-right text-xs font-bold tabular-nums text-[#202A44] shrink-0">
                {rgb[ch.idx]}
              </span>
            </div>
          ))}
        </div>

        {/* Quick Base Pigment Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#777986] mr-1">Basis Cepat:</span>
          {PIGMENT_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                soundEngine.playToggle();
                setRgb(p.rgb);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[#202A44]/15 bg-[#F7F5F2] hover:bg-white text-xs font-bold text-[#202A44] cursor-pointer"
            >
              <span className="w-3 h-3 rounded-full border border-[#202A44]/20" style={{ backgroundColor: p.dot }} />
              <span>{p.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              soundEngine.playReset();
              setRgb([
                Math.floor(Math.random() * 230) + 15,
                Math.floor(Math.random() * 230) + 15,
                Math.floor(Math.random() * 230) + 15,
              ]);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#202A44]/15 bg-white text-xs font-bold text-[#202A44] hover:bg-[#F7F5F2] cursor-pointer"
          >
            <Shuffle className="w-3 h-3" />
            <span>Acak</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleCheckMix}
          className="w-full py-3.5 rounded-xl bg-[#202A44] text-white font-bold text-sm hover:bg-[#151D32] transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Cek Racikan Warna ({targetIdx + 1}/{brief.targets.length})</span>
        </button>
      </div>
    </div>
  );
};

// 2. DRAWING CHALLENGE (Zero-Lag Smooth Canvas Studio + Timer + Bila Friendly Roast)
const DRAW_COLORS = [
  '#202A44',
  '#DE737A',
  '#EF927E',
  '#F2CF7A',
  '#65A887',
  '#4C9C98',
  '#8B78C6',
  '#A16244',
  '#64748B',
  '#FFFFFF',
];

type DrawTool = 'pencil' | 'marker' | 'fill' | 'eraser';

function hexToRgbaTuple(hex: string): [number, number, number, number] {
  const [r, g, b] = hexToRgb(hex);
  return [r, g, b, 255];
}

function scanlineFloodFill(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  fillRgba: [number, number, number, number]
) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  if (startX < 0 || startX >= width || startY < 0 || startY >= height) return;

  const img = ctx.getImageData(0, 0, width, height);
  const data = img.data;
  const idx0 = (startY * width + startX) * 4;
  const sr = data[idx0];
  const sg = data[idx0 + 1];
  const sb = data[idx0 + 2];
  const sa = data[idx0 + 3];

  const [fr, fg, fb, fa] = fillRgba;
  if (Math.abs(sr - fr) < 6 && Math.abs(sg - fg) < 6 && Math.abs(sb - fb) < 6 && Math.abs(sa - fa) < 6) {
    return;
  }

  const tolerance = 46;
  const matchesStart = (pixelOffset: number) =>
    Math.abs(data[pixelOffset] - sr) +
      Math.abs(data[pixelOffset + 1] - sg) +
      Math.abs(data[pixelOffset + 2] - sb) <=
    tolerance;

  const visited = new Uint8Array(width * height);
  const stack: number[] = [startX, startY];

  while (stack.length > 0) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    let lx = x;
    while (lx >= 0 && !visited[y * width + lx] && matchesStart((y * width + lx) * 4)) {
      lx--;
    }
    lx++;

    let spanAbove = false;
    let spanBelow = false;
    while (lx < width && !visited[y * width + lx] && matchesStart((y * width + lx) * 4)) {
      const pIdx = y * width + lx;
      visited[pIdx] = 1;
      const off = pIdx * 4;
      data[off] = fr;
      data[off + 1] = fg;
      data[off + 2] = fb;
      data[off + 3] = fa;

      if (y > 0) {
        const upIdx = (y - 1) * width + lx;
        const upMatch = !visited[upIdx] && matchesStart(upIdx * 4);
        if (!spanAbove && upMatch) {
          stack.push(lx, y - 1);
          spanAbove = true;
        } else if (spanAbove && !upMatch) {
          spanAbove = false;
        }
      }
      if (y < height - 1) {
        const dnIdx = (y + 1) * width + lx;
        const dnMatch = !visited[dnIdx] && matchesStart(dnIdx * 4);
        if (!spanBelow && dnMatch) {
          stack.push(lx, y + 1);
          spanBelow = true;
        } else if (spanBelow && !dnMatch) {
          spanBelow = false;
        }
      }
      lx++;
    }
  }

  ctx.putImageData(img, 0, 0);
}

interface DrawingRoastResult {
  previewUrl: string;
  roastText: string;
  categoryLabel: string;
  inkPct: number;
  strokes: number;
  colorsCount: number;
  score: number;
  timedOut: boolean;
}

export const DrawingChallengeGame: React.FC<CreativeCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const prompt = useMemo(() => {
    const pool = DRAWING_PROMPTS.filter((d) => d.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<DrawTool>('pencil');
  const [color, setColor] = useState('#202A44');
  const [brushSize, setBrushSize] = useState(6);
  const [strokeCount, setStrokeCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(prompt.timeLimitSeconds);
  const [roastResult, setRoastResult] = useState<DrawingRoastResult | null>(null);
  const [ended, setEnded] = useState(false);

  // Instant in-memory ImageData undo/redo stacks (zero base64 lag on draw!)
  const undoStackRef = useRef<ImageData[]>([]);
  const redoStackRef = useRef<ImageData[]>([]);
  const [undoCount, setUndoCount] = useState(1);
  const [redoCount, setRedoCount] = useState(0);

  const activePointerIdRef = useRef<number | null>(null);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const midPtRef = useRef<{ x: number; y: number } | null>(null);
  const colorsUsedRef = useRef<Set<string>>(new Set());
  const strokeCountRef = useRef(0);
  strokeCountRef.current = strokeCount;

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onHeartsChangeRef = useRef(onHeartsChange);
  onHeartsChangeRef.current = onHeartsChange;
  const onBilaSpeakRef = useRef(onBilaSpeak);
  onBilaSpeakRef.current = onBilaSpeak;

  const initCanvasBlank = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoStackRef.current = [snap];
    redoStackRef.current = [];
    setUndoCount(1);
    setRedoCount(0);
  }, []);

  useEffect(() => {
    setStrokeCount(0);
    setTimeLeft(prompt.timeLimitSeconds);
    setRoastResult(null);
    setEnded(false);
    colorsUsedRef.current = new Set();
    initCanvasBlank();
    onVariationUsed(prompt.id);
    onBilaSpeak(`Tantangan baru: ${prompt.prompt}`, 'happy');
  }, [prompt, initCanvasBlank, onBilaSpeak, onVariationUsed]);

  const pushSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const nextUndo = [...undoStackRef.current.slice(-24), snap];
    undoStackRef.current = nextUndo;
    redoStackRef.current = [];
    setUndoCount(nextUndo.length);
    setRedoCount(0);
  }, []);

  const evaluateAndRoast = useCallback(
    (timedOut: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const currentStrokes = strokeCountRef.current;
      if (timedOut && currentStrokes === 0) {
        setEnded(true);
        soundEngine.playGameOver();
        onHeartsChangeRef.current(0, true);
        onBilaSpeakRef.current(
          'Yah waktu habis dan kanvasnya masih putih bersih! Ayo ulang dan coret-coret lebih cepat, Duta!',
          'teasing'
        );
        onCompleteRef.current({
          won: false,
          score: 0,
          correctCount: 0,
          incorrectCount: 1,
          remainingHearts: 0,
        });
        return;
      }

      // Fast canvas ink density sample (stride by 4 pixels)
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let sampled = 0;
      let inked = 0;
      for (let i = 0; i < data.length; i += 16) {
        sampled++;
        if (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245) {
          inked++;
        }
      }
      const inkPct = Math.round((inked / Math.max(1, sampled)) * 1000) / 10;
      const colorsCount = Math.max(1, colorsUsedRef.current.size);

      let category: keyof DrawingRoastPool = 'solid';
      let categoryLabel = 'Sketsa Niat Tapi Kocak';
      if (inkPct < 1.2 || currentStrokes < Math.max(2, prompt.minStrokes)) {
        category = 'minimal';
        categoryLabel = 'Minimalis Ekstrem';
      } else if (!prompt.singleStrokeOnly && (currentStrokes >= 28 || inkPct > 28)) {
        category = 'messy';
        categoryLabel = 'Abstrak Chaos Energi Tinggi';
      } else if (colorsCount >= 4) {
        category = 'colorful';
        categoryLabel = 'Meriah Warna-Warni';
      }

      const pool = prompt.roasts[category];
      const roastText = pool[Math.floor(Math.random() * pool.length)];
      const previewUrl = canvas.toDataURL('image/png');
      const score = 100 + Math.min(80, currentStrokes * 8) + colorsCount * 10 + Math.round(timeLeft * 1.5);

      soundEngine.playRoast();
      onBilaSpeakRef.current(roastText, 'teasing');
      setRoastResult({
        previewUrl,
        roastText,
        categoryLabel,
        inkPct,
        strokes: currentStrokes,
        colorsCount,
        score,
        timedOut,
      });
    },
    [prompt, timeLeft]
  );

  // Countdown tick (pause-aware, halts during roast screen)
  useEffect(() => {
    if (ended || roastResult !== null) return;
    const t = window.setInterval(() => {
      if (pausedRef.current) return;
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [ended, roastResult, pausedRef]);

  // Timeout evaluation (runs cleanly after render)
  useEffect(() => {
    if (timeLeft > 0 || ended || roastResult !== null) return;
    evaluateAndRoast(true);
  }, [timeLeft, ended, roastResult, evaluateAndRoast]);

  const handleUndo = () => {
    if (undoStackRef.current.length <= 1) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;
    soundEngine.playReset();
    const popped = undoStackRef.current[undoStackRef.current.length - 1];
    const target = undoStackRef.current[undoStackRef.current.length - 2];
    undoStackRef.current = undoStackRef.current.slice(0, -1);
    redoStackRef.current = [...redoStackRef.current, popped];
    ctx.putImageData(target, 0, 0);
    setUndoCount(undoStackRef.current.length);
    setRedoCount(redoStackRef.current.length);
  };

  const handleRedo = () => {
    if (redoStackRef.current.length === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;
    soundEngine.playToggle();
    const nextSnap = redoStackRef.current[redoStackRef.current.length - 1];
    redoStackRef.current = redoStackRef.current.slice(0, -1);
    undoStackRef.current = [...undoStackRef.current, nextSnap];
    ctx.putImageData(nextSnap, 0, 0);
    setUndoCount(undoStackRef.current.length);
    setRedoCount(redoStackRef.current.length);
  };

  const handleClear = () => {
    soundEngine.playReset();
    setStrokeCount(0);
    colorsUsedRef.current = new Set();
    initCanvasBlank();
  };

  const getCoords = (clientX: number, clientY: number, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const setupBrushContext = (ctx: CanvasRenderingContext2D) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalAlpha = 1;
      ctx.lineWidth = brushSize * 1.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.fillStyle = '#FFFFFF';
    } else if (tool === 'marker') {
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = brushSize * 1.9;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
    } else {
      ctx.globalAlpha = 1;
      ctx.lineWidth = brushSize;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
    }
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (roastResult !== null || ended) return;
    if (activePointerIdRef.current !== null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const pt = getCoords(e.clientX, e.clientY, canvas);

    if (tool === 'fill') {
      if (prompt.singleStrokeOnly) {
        soundEngine.playWrong();
        onBilaSpeak('Mode 1-garis kontinu nggak boleh pakai Ember Isi ya, Duta!', 'surprised');
        return;
      }
      ctx.globalAlpha = 1;
      scanlineFloodFill(ctx, Math.round(pt.x), Math.round(pt.y), hexToRgbaTuple(color));
      colorsUsedRef.current.add(color);
      setStrokeCount((s) => s + 1);
      soundEngine.playPop();
      pushSnapshot();
      return;
    }

    if (prompt.singleStrokeOnly && strokeCount >= 1) {
      soundEngine.playWrong();
      onBilaSpeak('Ini tantangan satu garis kontinu! Klik Clear kalau mau ulang garisnya.', 'surprised');
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerIdRef.current = e.pointerId;
    setupBrushContext(ctx);
    if (tool !== 'eraser') {
      colorsUsedRef.current.add(color);
    }

    // Immediate crisp dot at touch point
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();

    lastPtRef.current = pt;
    midPtRef.current = pt;
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx || !lastPtRef.current || !midPtRef.current) return;

    const native = e.nativeEvent as PointerEvent;
    const coalesced = typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : [];
    const events = coalesced.length > 0 ? coalesced : [native];

    setupBrushContext(ctx);
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      const nextPt = getCoords(ev.clientX, ev.clientY, canvas);
      const midPt = {
        x: (lastPtRef.current.x + nextPt.x) / 2,
        y: (lastPtRef.current.y + nextPt.y) / 2,
      };
      ctx.beginPath();
      ctx.moveTo(midPtRef.current.x, midPtRef.current.y);
      ctx.quadraticCurveTo(lastPtRef.current.x, lastPtRef.current.y, midPt.x, midPt.y);
      ctx.stroke();

      lastPtRef.current = nextPt;
      midPtRef.current = midPt;
    }
  };

  const endDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (ctx && lastPtRef.current && midPtRef.current) {
      setupBrushContext(ctx);
      ctx.beginPath();
      ctx.moveTo(midPtRef.current.x, midPtRef.current.y);
      ctx.lineTo(lastPtRef.current.x, lastPtRef.current.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    activePointerIdRef.current = null;
    lastPtRef.current = null;
    midPtRef.current = null;
    setStrokeCount((s) => s + 1);
    pushSnapshot();
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas && !roastResult) return;
    soundEngine.playCoin();
    const link = document.createElement('a');
    link.download = `dotouch-duta-${prompt.id}.png`;
    link.href = roastResult ? roastResult.previewUrl : canvas!.toDataURL('image/png');
    link.click();
  };

  const handleSubmit = () => {
    if (strokeCount < prompt.minStrokes) {
      soundEngine.playWrong();
      onBilaSpeak(`Minimal ${prompt.minStrokes} goresan dulu dong sebelum dikirim, Duta!`, 'teasing');
      return;
    }
    evaluateAndRoast(false);
  };

  const handleClaimScore = () => {
    if (!roastResult || ended) return;
    setEnded(true);
    soundEngine.playStart();
    onComplete({
      won: true,
      score: roastResult.score,
      correctCount: 1,
      incorrectCount: 0,
      remainingHearts: 3,
    });
  };

  return (
    <div className="space-y-4 animate-enter-up">
      {/* Absurd Prompt Banner + Timer */}
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 sm:p-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold uppercase tracking-wider text-[#8B78C6] mb-1">
            {prompt.title}
          </div>
          <p className="text-base sm:text-lg font-extrabold text-[#202A44] leading-snug">{prompt.prompt}</p>
          <p className="text-xs text-[#777986] mt-1">
            {prompt.objectiveNote} • Goresan: <span className="font-bold text-[#202A44] tabular-nums">{strokeCount}</span>
          </p>
        </div>
        <TimerDisplay secondsLeft={timeLeft} />
      </div>

      {/* Roast Verdict Stage OR Live Canvas Studio */}
      {roastResult ? (
        <div className="bg-white border-2 border-[#8B78C6]/35 rounded-3xl p-5 sm:p-6 space-y-5 animate-pop-in">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8B78C6]">
              <Sparkles className="w-4 h-4" />
              <span>Vonis Komentar Bila • {roastResult.categoryLabel}</span>
            </div>
            {roastResult.timedOut && (
              <span className="text-xs font-bold text-[#9B2C35]">Waktu habis — otomatis dinilai!</span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-6">
              <div className="rounded-2xl border-2 border-[#202A44]/15 bg-[#F7F5F2] p-2 shadow-inner">
                <img
                  src={roastResult.previewUrl}
                  alt={`Karya Duta: ${prompt.title}`}
                  className="w-full h-auto rounded-xl bg-white"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#777986] mt-2 px-1">
                <span>{roastResult.strokes} goresan</span>
                <span>{roastResult.colorsCount} warna dipakai</span>
                <span>{roastResult.inkPct}% tinta kanvas</span>
              </div>
            </div>

            <div className="md:col-span-6 space-y-4">
              <div className="bg-[#FCF4F6] border border-[#E9C1CC] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5">
                <div className="shrink-0">
                  <BilaAvatar mood="teasing" size={56} />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#8B78C6]">
                    Bila (Just for fun as a friend!)
                  </div>
                  <p className="text-sm sm:text-[15px] font-semibold text-[#202A44] leading-relaxed font-dialogue">
                    “{roastResult.roastText}”
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleClaimScore}
                  className="flex-1 py-3.5 px-5 rounded-xl bg-[#202A44] text-white font-bold text-sm hover:bg-[#151D32] transition-colors cursor-pointer"
                >
                  Klaim Skor ({roastResult.score}) & Selesai →
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl border border-[#202A44]/15 bg-[#F7F5F2] text-xs font-bold text-[#202A44] hover:bg-white cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Simpan PNG</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#202A44]/12 rounded-3xl p-3.5 sm:p-5 space-y-3.5">
          {/* Responsive Flexible Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#202A44]/10">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'pencil' as const, label: 'Pena', icon: Pencil },
                  { id: 'marker' as const, label: 'Spidol', icon: Highlighter },
                  { id: 'fill' as const, label: 'Isi', icon: PaintBucket },
                  { id: 'eraser' as const, label: 'Hapus', icon: Eraser },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = tool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playToggle();
                      setTool(t.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      active ? 'bg-[#202A44] text-white' : 'bg-[#F7F5F2] text-[#202A44] hover:bg-[#202A44]/8'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoCount <= 1}
                className="p-2 rounded-xl border border-[#202A44]/15 text-[#202A44] hover:bg-[#F7F5F2] disabled:opacity-35 cursor-pointer"
                title="Undo"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoCount === 0}
                className="p-2 rounded-xl border border-[#202A44]/15 text-[#202A44] hover:bg-[#F7F5F2] disabled:opacity-35 cursor-pointer"
                title="Redo"
              >
                <Redo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="p-2 rounded-xl border border-[#202A44]/15 text-[#B91C1C] hover:bg-[#FCF4F6] cursor-pointer"
                title="Bersihkan kanvas"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[#202A44]/15 text-xs font-bold text-[#202A44] hover:bg-[#F7F5F2] cursor-pointer"
                title="Simpan gambar"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Simpan</span>
              </button>
            </div>
          </div>

          {/* Colors & Smooth Brush Size Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {DRAW_COLORS.map((c) => {
                const selected = color === c && tool !== 'eraser';
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      soundEngine.playToggle();
                      setColor(c);
                      if (tool === 'eraser') setTool('pencil');
                    }}
                    style={{ backgroundColor: c }}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                      selected ? 'border-[#202A44] scale-115 shadow-sm' : 'border-[#202A44]/20 hover:scale-105'
                    }`}
                    aria-label={`Pilih warna ${c}`}
                  />
                );
              })}
              <label
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[#202A44]/15 bg-[#F7F5F2] text-[11px] font-bold text-[#202A44] cursor-pointer"
                title="Pilih warna kustom"
              >
                <span>Kustom</span>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => {
                    soundEngine.playToggle();
                    setColor(e.target.value.toUpperCase());
                    if (tool === 'eraser') setTool('pencil');
                  }}
                  className="w-5 h-5 border-0 bg-transparent cursor-pointer"
                />
              </label>
            </div>

            <div className="flex items-center gap-2.5 bg-[#F7F5F2] px-3 py-1.5 rounded-xl border border-[#202A44]/10">
              <span className="text-[11px] font-bold text-[#777986]">Ukuran</span>
              <input
                type="range"
                min={2}
                max={26}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-24 sm:w-28 accent-[#202A44] cursor-pointer"
                aria-label="Ukuran kuas"
              />
              <span className="w-7 text-right text-xs font-bold tabular-nums text-[#202A44]">{brushSize}</span>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={800}
            height={460}
            onPointerDown={startDraw}
            onPointerMove={moveDraw}
            onPointerUp={endDraw}
            onPointerCancel={endDraw}
            className="w-full h-auto rounded-2xl border-2 border-[#202A44]/15 bg-white touch-none select-none cursor-crosshair shadow-inner"
          />

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full py-3.5 rounded-xl bg-[#202A44] text-white font-bold text-sm hover:bg-[#151D32] transition-colors cursor-pointer"
          >
            Kirim Karya & Lihat Roasting Bila!
          </button>
        </div>
      )}
    </div>
  );
};

// 3. SHAPE PUZZLE (Interactive Rotate & Placement Mechanics)
interface ShapePuzzleTask {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  title: string;
  instruction: string;
  timeLimitSeconds: number;
  slots: { id: string; label: string; targetShape: 'circle' | 'triangle' | 'square' | 'diamond' | 'pentagon'; targetRotation: number }[];
}

const SHAPE_TASKS: ShapePuzzleTask[] = [
  {
    id: 'cre-shp-l1-v1', level: 1, title: 'Siluet Lingkaran & Dasar',
    instruction: 'Klik potongan bentuk untuk menempatkannya, lalu klik Putar jika perlu menyesuaikan orientasi!',
    timeLimitSeconds: 60,
    slots: [
      { id: 's1', label: 'Slot A', targetShape: 'circle', targetRotation: 0 },
      { id: 's2', label: 'Slot B', targetShape: 'square', targetRotation: 0 },
    ],
  },
  {
    id: 'cre-shp-l1-v2', level: 1, title: 'Segitiga Terputar',
    instruction: 'Identifikasi dan putar segitiga agar tepat 180° menghadap ke bawah sesuai siluet!',
    timeLimitSeconds: 60,
    slots: [
      { id: 's1', label: 'Slot A', targetShape: 'triangle', targetRotation: 180 },
      { id: 's2', label: 'Slot B', targetShape: 'circle', targetRotation: 0 },
    ],
  },
  {
    id: 'cre-shp-l2-v1', level: 2, title: 'Lima Bentuk Abstrak',
    instruction: 'Tempatkan 4 bentuk ke slot siluetnya dengan orientasi yang tepat.',
    timeLimitSeconds: 75,
    slots: [
      { id: 's1', label: 'Slot 1', targetShape: 'diamond', targetRotation: 0 },
      { id: 's2', label: 'Slot 2', targetShape: 'triangle', targetRotation: 90 },
      { id: 's3', label: 'Slot 3', targetShape: 'square', targetRotation: 0 },
      { id: 's4', label: 'Slot 4', targetShape: 'pentagon', targetRotation: 0 },
    ],
  },
  {
    id: 'cre-shp-l2-v2', level: 2, title: 'Susun Persegi Harmonis',
    instruction: 'Pasangkan 4 keping geometri dengan rotasi tepat untuk membentuk susunan simetris.',
    timeLimitSeconds: 75,
    slots: [
      { id: 's1', label: 'Sudut Kiri', targetShape: 'triangle', targetRotation: 90 },
      { id: 's2', label: 'Sudut Kanan', targetShape: 'triangle', targetRotation: 270 },
      { id: 's3', label: 'Inti', targetShape: 'diamond', targetRotation: 0 },
      { id: 's4', label: 'Dasar', targetShape: 'square', targetRotation: 0 },
    ],
  },
  {
    id: 'cre-shp-l3-v1', level: 3, title: 'Rotasi 90 Derajat',
    instruction: 'Cocokkan setiap bentuk yang diputar kelipatan 90°!',
    timeLimitSeconds: 80,
    slots: [
      { id: 's1', label: 'A', targetShape: 'triangle', targetRotation: 90 },
      { id: 's2', label: 'B', targetShape: 'pentagon', targetRotation: 180 },
      { id: 's3', label: 'C', targetShape: 'triangle', targetRotation: 270 },
      { id: 's4', label: 'D', targetShape: 'diamond', targetRotation: 90 },
    ],
  },
  {
    id: 'cre-shp-l3-v2', level: 3, title: 'Pola Arah Berlawanan',
    instruction: 'Putar dan cocokkan 4 siluet berlawanan arah.',
    timeLimitSeconds: 80,
    slots: [
      { id: 's1', label: 'A', targetShape: 'pentagon', targetRotation: 90 },
      { id: 's2', label: 'B', targetShape: 'triangle', targetRotation: 180 },
      { id: 's3', label: 'C', targetShape: 'square', targetRotation: 0 },
      { id: 's4', label: 'D', targetShape: 'pentagon', targetRotation: 270 },
    ],
  },
  {
    id: 'cre-shp-l4-v1', level: 4, title: 'Susunan 5 Keping Berlapis',
    instruction: 'Susun 5 potongan geometri ke siluet target dengan sudut tepat.',
    timeLimitSeconds: 90,
    slots: [
      { id: 's1', label: '1', targetShape: 'triangle', targetRotation: 0 },
      { id: 's2', label: '2', targetShape: 'triangle', targetRotation: 90 },
      { id: 's3', label: '3', targetShape: 'pentagon', targetRotation: 180 },
      { id: 's4', label: '4', targetShape: 'diamond', targetRotation: 0 },
      { id: 's5', label: '5', targetShape: 'triangle', targetRotation: 270 },
    ],
  },
  {
    id: 'cre-shp-l4-v2', level: 4, title: 'Komposisi Tangram',
    instruction: 'Tempatkan 5 keping tangram sesuai rotasi targetnya.',
    timeLimitSeconds: 90,
    slots: [
      { id: 's1', label: '1', targetShape: 'square', targetRotation: 0 },
      { id: 's2', label: '2', targetShape: 'triangle', targetRotation: 180 },
      { id: 's3', label: '3', targetShape: 'pentagon', targetRotation: 90 },
      { id: 's4', label: '4', targetShape: 'circle', targetRotation: 0 },
      { id: 's5', label: '5', targetShape: 'triangle', targetRotation: 90 },
    ],
  },
  {
    id: 'cre-shp-l5-v1', level: 5, title: 'Rotasi Cepat Terbatas Waktu',
    instruction: 'Rangkai 6 keping berputar secara presisi sebelum waktu habis!',
    timeLimitSeconds: 65,
    slots: [
      { id: 's1', label: '1', targetShape: 'triangle', targetRotation: 90 },
      { id: 's2', label: '2', targetShape: 'pentagon', targetRotation: 180 },
      { id: 's3', label: '3', targetShape: 'diamond', targetRotation: 0 },
      { id: 's4', label: '4', targetShape: 'triangle', targetRotation: 270 },
      { id: 's5', label: '5', targetShape: 'pentagon', targetRotation: 90 },
      { id: 's6', label: '6', targetShape: 'square', targetRotation: 0 },
    ],
  },
  {
    id: 'cre-shp-l5-v2', level: 5, title: 'Pola Tersembunyi Berbatas Waktu',
    instruction: 'Selesaikan susunan 6 siluet kompleks dalam batas waktu 65 detik!',
    timeLimitSeconds: 65,
    slots: [
      { id: 's1', label: '1', targetShape: 'pentagon', targetRotation: 270 },
      { id: 's2', label: '2', targetShape: 'triangle', targetRotation: 180 },
      { id: 's3', label: '3', targetShape: 'circle', targetRotation: 0 },
      { id: 's4', label: '4', targetShape: 'triangle', targetRotation: 90 },
      { id: 's5', label: '5', targetShape: 'diamond', targetRotation: 0 },
      { id: 's6', label: '6', targetShape: 'pentagon', targetRotation: 180 },
    ],
  },
];

const ALL_SHAPES: ('circle' | 'triangle' | 'square' | 'diamond' | 'pentagon')[] = [
  'circle', 'triangle', 'square', 'diamond', 'pentagon',
];

const ShapeSvg: React.FC<{ shape: 'circle' | 'triangle' | 'square' | 'diamond' | 'pentagon'; rotation: number; fill: string }> = ({
  shape,
  rotation,
  fill,
}) => (
  <svg width="52" height="52" viewBox="0 0 60 60" style={{ transform: `rotate(${rotation}deg)` }} className="transition-transform duration-150">
    {shape === 'circle' && <circle cx="30" cy="30" r="20" fill={fill} stroke="#202A44" strokeWidth="2.5" />}
    {shape === 'square' && <rect x="12" y="12" width="36" height="36" rx="4" fill={fill} stroke="#202A44" strokeWidth="2.5" />}
    {shape === 'triangle' && <polygon points="30,8 52,50 8,50" fill={fill} stroke="#202A44" strokeWidth="2.5" strokeLinejoin="round" />}
    {shape === 'diamond' && <polygon points="30,7 51,30 30,53 9,30" fill={fill} stroke="#202A44" strokeWidth="2.5" strokeLinejoin="round" />}
    {shape === 'pentagon' && <polygon points="30,8 52,24 44,50 16,50 8,24" fill={fill} stroke="#202A44" strokeWidth="2.5" strokeLinejoin="round" />}
  </svg>
);

export const ShapePuzzleGame: React.FC<CreativeCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const task = useMemo(() => {
    const pool = SHAPE_TASKS.filter((t) => t.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const [placed, setPlaced] = useState<{ shape: typeof ALL_SHAPES[number]; rotation: number }[]>(() =>
    task.slots.map(() => ({ shape: 'circle', rotation: 0 }))
  );
  const [selectedSlot, setSelectedSlot] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(task.timeLimitSeconds);
  const [ended, setEnded] = useState(false);
  const mistakesRef = useRef(0);
  mistakesRef.current = mistakes;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onHeartsChangeRef = useRef(onHeartsChange);
  onHeartsChangeRef.current = onHeartsChange;

  useEffect(() => {
    onVariationUsed(task.id);
    onBilaSpeak(task.instruction, 'happy');
  }, [task, onBilaSpeak, onVariationUsed]);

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
    onCompleteRef.current({ won: false, score: 0, correctCount: 0, incorrectCount: mistakesRef.current + 1, remainingHearts: 0 });
  }, [timeLeft, ended]);

  const setShapeForSlot = (shape: typeof ALL_SHAPES[number]) => {
    soundEngine.playToggle();
    setPlaced((prev) => prev.map((p, idx) => (idx === selectedSlot ? { ...p, shape } : p)));
  };

  const rotateSlot = (idx: number) => {
    soundEngine.playToggle();
    setPlaced((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
  };

  const isSlotSymmetricMatch = (
    targetShape: typeof ALL_SHAPES[number],
    targetRot: number,
    curShape: typeof ALL_SHAPES[number],
    curRot: number
  ) => {
    if (targetShape !== curShape) return false;
    if (targetShape === 'circle' || targetShape === 'square') return true;
    if (targetShape === 'diamond') return curRot % 180 === targetRot % 180;
    return curRot % 360 === targetRot % 360;
  };

  const checkAll = () => {
    const matched = task.slots.filter((slot, idx) =>
      isSlotSymmetricMatch(slot.targetShape, slot.targetRotation, placed[idx].shape, placed[idx].rotation)
    ).length;

    if (matched === task.slots.length) {
      setEnded(true);
      soundEngine.playCorrect();
      onBilaSpeak('Susunan bentuk dan sudut rotasinya presisi banget, Duta!', 'proud');
      onComplete({
        won: true,
        score: matched * 35 + timeLeft * 3,
        correctCount: matched,
        incorrectCount: mistakes,
        remainingHearts: hearts,
      });
    } else {
      soundEngine.playWrong();
      const nm = mistakes + 1;
      const nh = Math.max(0, hearts - 1);
      setMistakes(nm);
      setHearts(nh);
      onHeartsChange(nh, true);
      onBilaSpeak(`Baru ${matched}/${task.slots.length} slot yang cocok! Cek bentuk & arah rotasinya.`, 'teasing');
      if (nh <= 0) {
        setEnded(true);
        soundEngine.playGameOver();
        onComplete({ won: false, score: matched * 20, correctCount: matched, incorrectCount: nm, remainingHearts: 0 });
      }
    }
  };

  return (
    <div className="space-y-4 animate-enter-up">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#8B78C6]">{task.title}</div>
          <div className="text-sm font-bold text-[#202A44]">{task.instruction}</div>
        </div>
        <TimerDisplay secondsLeft={timeLeft} />
      </div>

      <div className="bg-white border border-[#202A44]/12 rounded-3xl p-4 sm:p-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {task.slots.map((slot, idx) => {
            const active = selectedSlot === idx;
            const ok = isSlotSymmetricMatch(slot.targetShape, slot.targetRotation, placed[idx].shape, placed[idx].rotation);
            return (
              <div
                key={slot.id}
                onClick={() => {
                  soundEngine.playToggle();
                  setSelectedSlot(idx);
                }}
                className={`p-3.5 sm:p-4 rounded-2xl border-2 cursor-pointer flex flex-col items-center gap-2 transition-all ${
                  active ? 'border-[#202A44] bg-[#FCF4F6]' : 'border-[#202A44]/12 bg-[#F7F5F2]'
                }`}
              >
                <span className="text-xs font-bold text-[#777986]">{slot.label}</span>
                <div className="flex items-center gap-2">
                  <div title="Siluet Target">
                    <ShapeSvg shape={slot.targetShape} rotation={slot.targetRotation} fill="#E2E8F0" />
                  </div>
                  <span className="text-xs text-[#777986]">→</span>
                  <div title="Bentuk Pilihanmu">
                    <ShapeSvg
                      shape={placed[idx].shape}
                      rotation={placed[idx].rotation}
                      fill={ok ? '#65A887' : '#8B78C6'}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSlot(idx);
                    rotateSlot(idx);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#202A44]/15 text-[11px] font-bold text-[#202A44] hover:bg-[#DCD6F7]/40 cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>Putar 90°</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Shape Selector */}
        <div className="pt-4 border-t border-[#202A44]/10">
          <div className="text-xs font-bold uppercase tracking-wider text-[#777986] mb-2.5">
            Pilih Bentuk untuk {task.slots[selectedSlot]?.label}:
          </div>
          <div className="flex flex-wrap gap-2.5">
            {ALL_SHAPES.map((shp) => (
              <button
                key={shp}
                onClick={() => setShapeForSlot(shp)}
                className="p-2.5 rounded-xl bg-[#F7F5F2] border border-[#202A44]/15 hover:border-[#202A44] cursor-pointer"
                title={shp}
              >
                <ShapeSvg shape={shp} rotation={0} fill="#F4D7DF" />
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={checkAll}
          className="w-full py-3.5 rounded-xl bg-[#202A44] text-white font-bold text-sm hover:bg-[#151D32] cursor-pointer"
        >
          Periksa Susunan Bentuk
        </button>
      </div>
    </div>
  );
};

// 4. STORY BUILDER
export const StoryBuilderGame: React.FC<CreativeCommonProps> = ({
  level,
  recentIds,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const prompt = useMemo(() => {
    const pool = STORY_BUILDER_PROMPTS.filter((p) => p.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const [charIdx, setCharIdx] = useState(0);
  const [objIdx, setObjIdx] = useState(0);
  const [locIdx, setLocIdx] = useState(0);
  const [storyText, setStoryText] = useState(prompt.starterText ? `${prompt.starterText} ` : '');

  useEffect(() => {
    onVariationUsed(prompt.id);
    onBilaSpeak(prompt.promptText, 'happy');
    setStoryText(prompt.starterText ? `${prompt.starterText} ` : '');
  }, [prompt, onBilaSpeak, onVariationUsed]);

  const words = storyText.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const missingRequired = (prompt.requiredWords ?? []).filter(
    (w) => !storyText.toLowerCase().includes(w.toLowerCase())
  );

  const handleSubmit = () => {
    if (wordCount < prompt.minWordCount) {
      soundEngine.playWrong();
      onBilaSpeak(`Ceritanya minimal ${prompt.minWordCount} kata ya Duta! Sekarang baru ${wordCount} kata.`, 'teasing');
      return;
    }
    if (missingRequired.length > 0) {
      soundEngine.playWrong();
      onBilaSpeak(`Kata wajib belum masuk semua: ${missingRequired.join(', ')}!`, 'surprised');
      return;
    }

    soundEngine.playCorrect();
    onBilaSpeak('HAHAHA ceritanya absurd tapi niat banget! Bila suka!', 'proud');
    onComplete({
      won: true,
      score: 100 + wordCount * 5,
      correctCount: 1,
      incorrectCount: 0,
      remainingHearts: 3,
    });
  };

  return (
    <div className="space-y-4 animate-enter-up">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-5">
        <div className="text-xs font-bold uppercase tracking-wider text-[#8B78C6] mb-1">
          {prompt.title}
        </div>
        <p className="text-sm font-bold text-[#202A44]">{prompt.promptText}</p>
        {prompt.requiredWords && prompt.requiredWords.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {prompt.requiredWords.map((w) => {
              const included = storyText.toLowerCase().includes(w.toLowerCase());
              return (
                <span
                  key={w}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                    included
                      ? 'bg-[#65A887]/20 border-[#65A887] text-[#2E6B4F]'
                      : 'bg-[#F7F5F2] border-[#202A44]/15 text-[#202A44]'
                  }`}
                >
                  {w} {included ? '✓' : ''}
                </span>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-white border border-[#202A44]/12 rounded-3xl p-5 sm:p-6 space-y-4">
        {prompt.mode === 'combo-select' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {prompt.characters && (
              <div>
                <label className="block text-xs font-bold text-[#777986] mb-1">Karakter</label>
                <select
                  value={charIdx}
                  onChange={(e) => {
                    soundEngine.playToggle();
                    setCharIdx(Number(e.target.value));
                  }}
                  className="w-full p-2.5 rounded-xl border border-[#202A44]/15 bg-[#F7F5F2] text-xs font-bold text-[#202A44]"
                >
                  {prompt.characters.map((c, idx) => (
                    <option key={c} value={idx}>{c}</option>
                  ))}
                </select>
              </div>
            )}
            {prompt.objects && (
              <div>
                <label className="block text-xs font-bold text-[#777986] mb-1">Objek</label>
                <select
                  value={objIdx}
                  onChange={(e) => {
                    soundEngine.playToggle();
                    setObjIdx(Number(e.target.value));
                  }}
                  className="w-full p-2.5 rounded-xl border border-[#202A44]/15 bg-[#F7F5F2] text-xs font-bold text-[#202A44]"
                >
                  {prompt.objects.map((o, idx) => (
                    <option key={o} value={idx}>{o}</option>
                  ))}
                </select>
              </div>
            )}
            {prompt.locations && (
              <div>
                <label className="block text-xs font-bold text-[#777986] mb-1">Lokasi</label>
                <select
                  value={locIdx}
                  onChange={(e) => {
                    soundEngine.playToggle();
                    setLocIdx(Number(e.target.value));
                  }}
                  className="w-full p-2.5 rounded-xl border border-[#202A44]/15 bg-[#F7F5F2] text-xs font-bold text-[#202A44]"
                >
                  {prompt.locations.map((l, idx) => (
                    <option key={l} value={idx}>{l}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {prompt.mode === 'combo-select' && (
          <div className="bg-[#FCF4F6] border border-[#E9C1CC] rounded-xl p-3.5 text-sm font-semibold text-[#202A44]">
            Premis Pilihanmu:{' '}
            <span className="italic">
              {prompt.characters?.[charIdx]}{' '}
              {prompt.objects ? prompt.objects[objIdx] + ' ' : ''}
              {prompt.locations?.[locIdx]}...
            </span>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between text-xs text-[#777986] mb-1.5">
            <span>Lanjutkan atau tulis ceritamu:</span>
            <span className="font-bold tabular-nums text-[#202A44]">
              {wordCount} / min. {prompt.minWordCount} kata
            </span>
          </div>
          <textarea
            rows={4}
            value={storyText}
            onChange={(e) => setStoryText(e.target.value)}
            placeholder="Tulis kelanjutan cerita pendekmu di sini..."
            className="w-full p-4 rounded-2xl border border-[#202A44]/20 bg-[#F7F5F2] text-sm text-[#202A44] focus:outline-none focus:border-[#202A44]"
          />
        </div>

        <button
          onClick={handleSubmit}
          className="w-full py-3.5 rounded-xl bg-[#202A44] text-white font-bold text-sm hover:bg-[#151D32] cursor-pointer"
        >
          Publikasikan Cerita
        </button>
      </div>
    </div>
  );
};
