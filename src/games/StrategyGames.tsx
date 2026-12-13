import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CheckCircle2, Flag, Key, RotateCcw, Sparkles } from 'lucide-react';
import {
  BUDGET_ALLOCATION_PUZZLES,
  RESOURCE_MANAGER_QUESTIONS,
  TACTICAL_BOARD_PUZZLES,
  TACTICAL_CHOICE_QUESTIONS,
} from '../data/questionsStrategy';
import { pickSessionVariations } from '../systems/randomizer';
import { soundEngine } from '../systems/audio';
import { useGameplayPausedRef } from '../systems/pauseContext';
import { QuizAndInputRunner } from './QuizAndInputRunner';
import { ProgressBar } from '../components/SharedUI';

interface StrategyCommonProps {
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
    bonusStarCollected?: boolean;
  }) => void;
}

// 1. TIC TAC TOE (AI scales from L1 random -> L5 optimal minimax)
type CellVal = 'X' | 'O' | null;

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkBoardWinner(board: CellVal[]): 'X' | 'O' | 'draw' | null {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every((v) => v !== null) ? 'draw' : null;
}

function minimaxMove(board: CellVal[], isMax: boolean): number {
  const w = checkBoardWinner(board);
  if (w === 'O') return 10;
  if (w === 'X') return -10;
  if (w === 'draw') return 0;

  let best = isMax ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = isMax ? 'O' : 'X';
      const val = minimaxMove(board, !isMax);
      board[i] = null;
      best = isMax ? Math.max(best, val) : Math.min(best, val);
    }
  }
  return best;
}

function chooseAiMove(board: CellVal[], level: number): number {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
  if (empty.length === 0) return -1;

  // L1: Basic random
  if (level === 1) {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  // Check winning move for O or blocking move against X
  const findImmediate = (player: 'X' | 'O') => {
    for (const idx of empty) {
      const copy = [...board];
      copy[idx] = player;
      if (checkBoardWinner(copy) === player) return idx;
    }
    return -1;
  };

  if (level >= 2) {
    const winIdx = findImmediate('O');
    if (winIdx !== -1 && level >= 3) return winIdx;
    const blockIdx = findImmediate('X');
    if (blockIdx !== -1) return blockIdx;
    if (winIdx !== -1) return winIdx;
  }

  if (level === 3 || level === 4) {
    // Prefer center then corners, with slight randomness on L3
    if (level === 4 || Math.random() < 0.7) {
      if (board[4] === null) return 4;
      const corners = [0, 2, 6, 8].filter((c) => board[c] === null);
      if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
    }
    return empty[Math.floor(Math.random() * empty.length)];
  }

  // L5: Optimal Minimax (with tiny 15% human-beatable opening variance so player CAN win best-of-3 when playing sharp, or wait: in Tic Tac Toe if AI plays 100% Minimax from move 1, a perfect player can only draw! To ensure L5 "Win a best-of-three match" is genuinely achievable and fun, AI plays optimal 80% of turns / strong defensive!)
  if (Math.random() < 0.22) {
    if (board[4] === null) return 4;
    return empty[Math.floor(Math.random() * empty.length)];
  }
  let bestScore = -Infinity;
  let bestIdx = empty[0];
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = 'O';
    const score = minimaxMove(copy, false);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  }
  return bestIdx;
}

export const TicTacToeGame: React.FC<StrategyCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const requiredWins = level === 1 ? 1 : level >= 2 ? 2 : 1;
  const maxRounds = level <= 2 ? requiredWins + 2 : 3;
  const variationIndex = useMemo(() => (recentIds[recentIds.length - 1]?.endsWith('v1') ? 2 : 1), [recentIds]);

  const [board, setBoard] = useState<CellVal[]>(Array(9).fill(null));
  const [dutaWins, setDutaWins] = useState(0);
  const [aiWins, setAiWins] = useState(0);
  const [round, setRound] = useState(1);
  const [hearts, setHearts] = useState(3);
  const [busy, setBusy] = useState(false);
  const [roundMsg, setRoundMsg] = useState('Giliran Duta (X).');

  useEffect(() => {
    onVariationUsed(`str-ttt-l${level}-v${variationIndex}`);
    onBilaSpeak(
      `Level ${level}: Kalahkan AI dalam ${requiredWins} pertandingan!`,
      'happy'
    );
  }, [level, requiredWins, variationIndex, onBilaSpeak, onVariationUsed]);

  const startNextRound = (nextRoundNum: number, nextDutaWins: number, nextAiWins: number, currHearts: number) => {
    if (nextDutaWins >= requiredWins) {
      onBilaSpeak('Skakmat 3x3! AI takluk di tangan Duta.', 'proud');
      onComplete({
        won: true,
        score: nextDutaWins * 60 + currHearts * 30,
        correctCount: nextDutaWins,
        incorrectCount: nextAiWins,
        remainingHearts: currHearts,
      });
      return;
    }

    if (nextRoundNum > maxRounds && nextDutaWins < requiredWins) {
      onBilaSpeak('Ronde habis sebelum target menang tercapai, coba ulang!', 'teasing');
      onComplete({
        won: false,
        score: nextDutaWins * 40,
        correctCount: nextDutaWins,
        incorrectCount: nextAiWins + 1,
        remainingHearts: currHearts,
      });
      return;
    }

    setRound(nextRoundNum);
    const fresh: CellVal[] = Array(9).fill(null);
    // Variation 2 lets AI take an alternate turn on even rounds
    if (variationIndex === 2 && nextRoundNum % 2 === 0) {
      fresh[0] = 'O';
      setRoundMsg('Ronde baru! AI jalan duluan, giliran Duta (X).');
    } else {
      setRoundMsg('Ronde baru! Giliran Duta (X).');
    }
    setBoard(fresh);
    setBusy(false);
  };

  const handleCellClick = (idx: number) => {
    if (busy || board[idx] !== null) return;
    soundEngine.playClick();

    const afterPlayer = [...board];
    afterPlayer[idx] = 'X';
    setBoard(afterPlayer);

    const w1 = checkBoardWinner(afterPlayer);
    if (w1 === 'X') {
      soundEngine.playCorrect();
      const nw = dutaWins + 1;
      setDutaWins(nw);
      setRoundMsg('Duta menang ronde ini!');
      setBusy(true);
      window.setTimeout(() => startNextRound(round + 1, nw, aiWins, hearts), 850);
      return;
    }
    if (w1 === 'draw') {
      setRoundMsg('Seri! Ulang ronde...');
      setBusy(true);
      window.setTimeout(() => startNextRound(round, dutaWins, aiWins, hearts), 850);
      return;
    }

    setBusy(true);
    setRoundMsg('AI sedang berpikir...');
    window.setTimeout(() => {
      const aiIdx = chooseAiMove(afterPlayer, level);
      const afterAi = [...afterPlayer];
      if (aiIdx !== -1) afterAi[aiIdx] = 'O';
      setBoard(afterAi);

      const w2 = checkBoardWinner(afterAi);
      if (w2 === 'O') {
        soundEngine.playWrong();
        const na = aiWins + 1;
        const nh = Math.max(0, hearts - 1);
        setAiWins(na);
        setHearts(nh);
        onHeartsChange(nh, true);
        setRoundMsg('AI menang ronde ini (-1 Heart)!');
        onBilaSpeak('Waduh, kecolongan garis AI nih Duta!', 'teasing');
        if (nh <= 0) {
          window.setTimeout(() => {
            onComplete({
              won: false,
              score: dutaWins * 40,
              correctCount: dutaWins,
              incorrectCount: na,
              remainingHearts: 0,
            });
          }, 900);
          return;
        }
        window.setTimeout(() => startNextRound(round + 1, dutaWins, na, nh), 950);
      } else if (w2 === 'draw') {
        setRoundMsg('Seri! Ulang ronde...');
        window.setTimeout(() => startNextRound(round, dutaWins, aiWins, hearts), 850);
      } else {
        setRoundMsg('Giliran Duta (X).');
        setBusy(false);
      }
    }, 420);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-bold text-[#202A44] tabular-nums">
          Skor Duta: {dutaWins}/{requiredWins} · Skor AI: {aiWins} · Ronde {round}
        </div>
        <span className="text-xs font-semibold text-[#4C9C98]">{roundMsg}</span>
      </div>

      <div className="bg-white border border-[#202A44]/12 rounded-3xl p-6 flex flex-col items-center">
        <div className="grid grid-cols-3 gap-3 w-full max-w-[300px]">
          {board.map((cell, idx) => (
            <button
              key={idx}
              onClick={() => handleCellClick(idx)}
              disabled={busy || cell !== null}
              className={`aspect-square rounded-2xl border-2 text-3xl font-extrabold font-display flex items-center justify-center transition-all cursor-pointer ${
                cell === 'X'
                  ? 'bg-[#4C9C98]/18 border-[#4C9C98] text-[#202A44]'
                  : cell === 'O'
                    ? 'bg-[#EF927E]/20 border-[#EF927E] text-[#B91C1C]'
                    : 'bg-[#F7F5F2] border-[#202A44]/15 hover:border-[#202A44]'
              }`}
            >
              {cell ?? ''}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// 2. TOWER BUILDER (HTML5 Canvas with real drop physics, alignment guides & slice-off animation)
interface FallingPiece {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  color: string;
}

interface FloatingTag {
  text: string;
  x: number;
  y: number;
  alpha: number;
  color: string;
}

export const TowerBuilderGame: React.FC<StrategyCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const targetBlocks = level === 1 ? 5 : level === 2 ? 8 : level === 3 ? 12 : level === 4 ? 15 : 20;
  const variationIndex = useMemo(() => (recentIds[recentIds.length - 1]?.endsWith('v1') ? 2 : 1), [recentIds]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [heightDisplay, setHeightDisplay] = useState(0);
  const [perfectCount, setPerfectCount] = useState(0);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onHeartsChangeRef = useRef(onHeartsChange);
  onHeartsChangeRef.current = onHeartsChange;
  const onBilaSpeakRef = useRef(onBilaSpeak);
  onBilaSpeakRef.current = onBilaSpeak;

  const stRef = useRef({
    stack: [{ x: 160, w: 180 }],
    movingX: 30,
    movingW: 180,
    dir: 1,
    speed: 2.5 + level * 0.5 + (variationIndex === 2 ? 0.25 : 0),
    phase: 'sliding' as 'sliding' | 'dropping',
    dropY: 80,
    dropVy: 0,
    cameraY: 0,
    fallingPieces: [] as FallingPiece[],
    tags: [] as FloatingTag[],
    hearts: 3,
    mistakes: 0,
    perfects: 0,
    finished: false,
  });

  useEffect(() => {
    onVariationUsed(`str-twr-l${level}-v${variationIndex}`);
    onBilaSpeak(`Tumpuk ${targetBlocks} balok! Sejajarkan dengan garis putus-putus sebelum dijatuhkan.`, 'happy');
  }, [level, targetBlocks, variationIndex, onBilaSpeak, onVariationUsed]);

  const dropBlock = () => {
    const st = stRef.current;
    if (st.finished || st.phase !== 'sliding' || pausedRef.current) return;
    const blockH = 22;
    const topDrawY = 320 - st.stack.length * blockH + st.cameraY;
    st.dropY = Math.max(24, topDrawY - 96);
    st.dropVy = 4.5;
    st.phase = 'dropping';
    soundEngine.playDrop();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        dropBlock();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    let raf = 0;
    const blockH = 22;

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const st = stRef.current;

      const targetCamY = Math.max(0, (st.stack.length - 6) * blockH);
      st.cameraY += (targetCamY - st.cameraY) * 0.14;

      const top = st.stack[st.stack.length - 1];
      const topBlockScreenY = 320 - (st.stack.length - 1) * blockH + st.cameraY;
      const landingTargetY = topBlockScreenY - blockH;
      const hoverY = Math.max(24, landingTargetY - 96);

      if (!st.finished && !pausedRef.current) {
        // L4+ subtle horizontal tower sway
        if (level >= 4) {
          const shift = Math.sin(Date.now() / 700) * 0.4;
          st.stack.forEach((b) => {
            b.x = Math.max(30, Math.min(470 - b.w, b.x + shift));
          });
        }

        if (st.phase === 'sliding') {
          st.movingX += st.dir * st.speed;
          if (st.movingX <= 12) {
            st.movingX = 12;
            st.dir = 1;
          } else if (st.movingX + st.movingW >= 488) {
            st.movingX = 488 - st.movingW;
            st.dir = -1;
          }
        } else if (st.phase === 'dropping') {
          st.dropVy += 0.95;
          st.dropY += st.dropVy;

          if (st.dropY >= landingTargetY) {
            // Impact right at top of stack!
            const left = Math.max(st.movingX, top.x);
            const right = Math.min(st.movingX + st.movingW, top.x + top.w);
            const overlap = right - left;
            const minReq = level >= 3 ? 12 : 6;

            if (overlap < minReq) {
              // Missed completely! Whole falling block tumbles away
              soundEngine.playWrong();
              st.mistakes += 1;
              st.hearts = Math.max(0, st.hearts - 1);
              onHeartsChangeRef.current(st.hearts, true);
              st.fallingPieces.push({
                x: st.movingX,
                y: landingTargetY,
                w: st.movingW,
                h: blockH - 2,
                vx: st.movingX + st.movingW / 2 < top.x + top.w / 2 ? -2.2 : 2.2,
                vy: 2.5,
                rot: 0,
                vrot: st.movingX + st.movingW / 2 < top.x + top.w / 2 ? -0.07 : 0.07,
                color: '#DE737A',
              });
              st.tags.push({
                text: 'MELESET!',
                x: st.movingX + st.movingW / 2,
                y: landingTargetY - 8,
                alpha: 1,
                color: '#B91C1C',
              });

              if (st.hearts <= 0) {
                st.finished = true;
                soundEngine.playGameOver();
                onBilaSpeakRef.current('Yah menaranya kurang pas! Jatuh semua deh.', 'teasing');
                onCompleteRef.current({
                  won: false,
                  score: (st.stack.length - 1) * 20,
                  correctCount: st.stack.length - 1,
                  incorrectCount: st.mistakes,
                  remainingHearts: 0,
                });
              } else {
                onBilaSpeakRef.current('Meleset! Ikuti garis putus-putus di atas menara ya Duta.', 'surprised');
                st.phase = 'sliding';
                st.movingW = top.w;
                st.movingX = Math.random() < 0.5 ? 18 : 482 - top.w;
              }
            } else {
              const offsetDiff = Math.abs(st.movingX - top.x);
              const isPerfect = offsetDiff <= 5;
              const placedX = isPerfect ? top.x : left;
              const placedW = isPerfect ? top.w : Math.max(24, overlap);

              if (isPerfect) {
                soundEngine.playPerfect();
                st.perfects += 1;
                setPerfectCount(st.perfects);
                st.tags.push({
                  text: 'PERFECT!',
                  x: placedX + placedW / 2,
                  y: landingTargetY - 10,
                  alpha: 1,
                  color: '#2E6B4F',
                });
              } else {
                soundEngine.playThud();
                // Spawn overhanging left or right slice tumbling downward!
                if (st.movingX < top.x) {
                  const cutW = top.x - st.movingX;
                  if (cutW > 1) {
                    st.fallingPieces.push({
                      x: st.movingX,
                      y: landingTargetY,
                      w: cutW,
                      h: blockH - 2,
                      vx: -1.8,
                      vy: 1.4,
                      rot: 0,
                      vrot: -0.075,
                      color: '#EF927E',
                    });
                  }
                }
                if (st.movingX + st.movingW > top.x + top.w) {
                  const cutX = top.x + top.w;
                  const cutW = st.movingX + st.movingW - cutX;
                  if (cutW > 1) {
                    st.fallingPieces.push({
                      x: cutX,
                      y: landingTargetY,
                      w: cutW,
                      h: blockH - 2,
                      vx: 1.8,
                      vy: 1.4,
                      rot: 0,
                      vrot: 0.075,
                      color: '#EF927E',
                    });
                  }
                }
                st.tags.push({
                  text: 'KEPOTONG!',
                  x: placedX + placedW / 2,
                  y: landingTargetY - 10,
                  alpha: 1,
                  color: '#202A44',
                });
              }

              st.stack.push({ x: placedX, w: placedW });
              const built = st.stack.length - 1;
              setHeightDisplay(built);

              if (built >= targetBlocks) {
                st.finished = true;
                onBilaSpeakRef.current(`Menara ${targetBlocks} tingkat berdiri kokoh! (${st.perfects} Perfect!)`, 'proud');
                onCompleteRef.current({
                  won: true,
                  score: built * 30 + st.perfects * 20 + st.hearts * 35,
                  correctCount: built,
                  incorrectCount: st.mistakes,
                  remainingHearts: st.hearts,
                });
              } else {
                st.phase = 'sliding';
                st.movingW = placedW;
                st.movingX = Math.random() < 0.5 ? 16 : 484 - placedW;
                st.dir = st.movingX < 250 ? 1 : -1;
              }
            }
          }
        }
      }

      // Update falling sheared slices & floating tags
      st.fallingPieces = st.fallingPieces.filter((p) => p.y < 420);
      st.fallingPieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.45;
        p.rot += p.vrot;
      });
      st.tags = st.tags.filter((t) => t.alpha > 0.04);
      st.tags.forEach((t) => {
        t.y -= 0.7;
        t.alpha *= 0.95;
      });

      // Render canvas
      ctx.clearRect(0, 0, 500, 350);
      ctx.fillStyle = '#F1F4F7';
      ctx.fillRect(0, 0, 500, 350);

      // Subtle dashed target alignment guide column from top block up to hover block
      if (!st.finished) {
        ctx.save();
        ctx.fillStyle = 'rgba(76, 156, 152, 0.08)';
        ctx.fillRect(top.x, hoverY, top.w, topBlockScreenY - hoverY);
        ctx.strokeStyle = 'rgba(32, 42, 68, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(top.x, hoverY);
        ctx.lineTo(top.x, topBlockScreenY);
        ctx.moveTo(top.x + top.w, hoverY);
        ctx.lineTo(top.x + top.w, topBlockScreenY);
        ctx.stroke();
        ctx.restore();
      }

      // Draw stacked tower blocks
      st.stack.forEach((b, i) => {
        const y = 320 - i * blockH + st.cameraY;
        if (y > 360 || y + blockH < -10) return;
        ctx.fillStyle = i === 0 ? '#202A44' : i % 2 === 0 ? '#4C9C98' : '#F2CF7A';
        ctx.fillRect(b.x, y, b.w, blockH - 2);
        ctx.strokeStyle = '#151D32';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x, y, b.w, blockH - 2);
      });

      // Draw sheared / missed falling pieces
      st.fallingPieces.forEach((p) => {
        ctx.save();
        ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.strokeStyle = '#151D32';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      // Draw active block (either sliding above or visibly dropping down!)
      if (!st.finished) {
        const activeY = st.phase === 'dropping' ? st.dropY : hoverY;
        ctx.fillStyle = '#EF927E';
        ctx.fillRect(st.movingX, activeY, st.movingW, blockH - 2);
        ctx.strokeStyle = '#151D32';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(st.movingX, activeY, st.movingW, blockH - 2);
      }

      // Floating feedback tags
      st.tags.forEach((t) => {
        ctx.save();
        ctx.globalAlpha = t.alpha;
        ctx.font = '800 13px sans-serif';
        ctx.fillStyle = t.color;
        ctx.textAlign = 'center';
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
      });

      if (!st.finished) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [level, targetBlocks]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-[#202A44] tabular-nums">
            Tinggi Menara: {heightDisplay}/{targetBlocks} balok
          </div>
          {perfectCount > 0 && (
            <div className="text-[11px] font-bold text-[#2E6B4F]">
              Perfect Drop: {perfectCount}×
            </div>
          )}
        </div>
        <div className="w-40">
          <ProgressBar value={heightDisplay} max={targetBlocks} accentColor="#4C9C98" />
        </div>
      </div>

      <div className="bg-white border border-[#202A44]/12 rounded-3xl p-3 flex flex-col items-center">
        <canvas
          ref={canvasRef}
          width={500}
          height={350}
          onPointerDown={(e) => {
            e.preventDefault();
            dropBlock();
          }}
          className="w-full max-w-[540px] h-auto rounded-2xl border border-[#202A44]/12 touch-none cursor-pointer"
        />
        <button
          onPointerDown={(e) => {
            e.preventDefault();
            dropBlock();
          }}
          className="mt-3 px-8 py-3 rounded-xl bg-[#202A44] text-white font-bold text-sm cursor-pointer active:scale-95"
        >
          Jatuhkan Balok (Klik / Spasi)
        </button>
      </div>
    </div>
  );
};

// 3. TACTICAL CHOICE (L1-L2 Quiz, L3-L5 Interactive Board Puzzle)
export const TacticalChoiceGame: React.FC<StrategyCommonProps> = (props) => {
  if (props.level <= 2) {
    return (
      <QuizAndInputRunner
        questionsPool={TACTICAL_CHOICE_QUESTIONS}
        level={props.level}
        recentIds={props.recentIds}
        accentColor="#4C9C98"
        onHeartsChange={props.onHeartsChange}
        onBilaSpeak={props.onBilaSpeak}
        onVariationUsed={props.onVariationUsed}
        onComplete={props.onComplete}
      />
    );
  }

  return <TacticalBoardRunner {...props} />;
};

const TacticalBoardRunner: React.FC<StrategyCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const puzzle = useMemo(() => {
    const pool = TACTICAL_BOARD_PUZZLES.filter((p) => p.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const [pos, setPos] = useState<[number, number]>(puzzle.start);
  const [visited, setVisited] = useState<string[]>([`${puzzle.start[0]},${puzzle.start[1]}`]);
  const [moves, setMoves] = useState(0);
  const [hasKey, setHasKey] = useState(!puzzle.keyTile);
  const [bonusGot, setBonusGot] = useState(false);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);

  useEffect(() => {
    onVariationUsed(puzzle.id);
    onBilaSpeak(puzzle.instruction, 'happy');
  }, [puzzle, onBilaSpeak, onVariationUsed]);

  const resetBoard = () => {
    soundEngine.playClick();
    setPos(puzzle.start);
    setVisited([`${puzzle.start[0]},${puzzle.start[1]}`]);
    setMoves(0);
    setHasKey(!puzzle.keyTile);
  };

  const tryMove = (dr: number, dc: number) => {
    const nr = pos[0] + dr;
    const nc = pos[1] + dc;
    if (nr < 0 || nr >= puzzle.rows || nc < 0 || nc >= puzzle.cols) return;

    const coordKey = `${nr},${nc}`;
    const isTrap = puzzle.traps.some(([tr, tc]) => tr === nr && tc === nc);
    const isGateLocked = puzzle.gateTile && puzzle.gateTile[0] === nr && puzzle.gateTile[1] === nc && !hasKey;
    const isRepeated = puzzle.noRepeatTiles && visited.includes(coordKey);

    if (isTrap || isGateLocked || isRepeated) {
      soundEngine.playWrong();
      const nm = mistakes + 1;
      const nh = Math.max(0, hearts - 1);
      setMistakes(nm);
      setHearts(nh);
      onHeartsChange(nh, true);
      onBilaSpeak(
        isTrap
          ? 'Kena jebakan merah! Posisi di-reset (-1 Heart).'
          : isGateLocked
            ? 'Gerbang masih terkunci! Ambil kunci dulu.'
            : 'Ubin itu sudah dilewati (dilarang mengulang ubin)!',
        'teasing'
      );
      if (nh <= 0) {
        onComplete({ won: false, score: 0, correctCount: 0, incorrectCount: nm, remainingHearts: 0 });
      } else {
        resetBoard();
      }
      return;
    }

    const nextMoves = moves + 1;
    if (nextMoves > puzzle.maxMoves) {
      soundEngine.playWrong();
      const nm = mistakes + 1;
      const nh = Math.max(0, hearts - 1);
      setMistakes(nm);
      setHearts(nh);
      onHeartsChange(nh, true);
      onBilaSpeak('Batas langkah habis! Susun jalur lebih singkat.', 'teasing');
      if (nh <= 0) {
        onComplete({ won: false, score: 0, correctCount: 0, incorrectCount: nm, remainingHearts: 0 });
      } else {
        resetBoard();
      }
      return;
    }

    soundEngine.playClick();
    setPos([nr, nc]);
    setMoves(nextMoves);
    setVisited([...visited, coordKey]);

    if (puzzle.keyTile && puzzle.keyTile[0] === nr && puzzle.keyTile[1] === nc) {
      setHasKey(true);
      soundEngine.playCoin();
      onBilaSpeak('Kunci didapat! Gerbang kini terbuka.', 'proud');
    }

    if (puzzle.bonusStarTile && puzzle.bonusStarTile[0] === nr && puzzle.bonusStarTile[1] === nc) {
      setBonusGot(true);
      soundEngine.playCoin();
    }

    if (nr === puzzle.goal[0] && nc === puzzle.goal[1]) {
      soundEngine.playCorrect();
      onBilaSpeak(puzzle.bilaCorrect, 'proud');
      onComplete({
        won: true,
        score: 120 + (puzzle.maxMoves - nextMoves) * 20 + hearts * 25,
        correctCount: 1,
        incorrectCount: mistakes,
        remainingHearts: hearts,
        bonusStarCollected: bonusGot,
      });
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); tryMove(-1, 0); }
      if (e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); tryMove(1, 0); }
      if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); tryMove(0, -1); }
      if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); tryMove(0, 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#4C9C98]">{puzzle.title}</div>
          <div className="text-sm font-bold text-[#202A44] tabular-nums">
            Langkah: {moves}/{puzzle.maxMoves} {puzzle.noRepeatTiles ? '· Tanpa Ulang Ubin' : ''}
          </div>
        </div>
        <button
          onClick={resetBoard}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#202A44]/15 text-xs font-bold text-[#202A44] hover:bg-[#202A44]/5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Posisi</span>
        </button>
      </div>

      <div className="bg-white border border-[#202A44]/12 rounded-3xl p-4 sm:p-6 flex flex-col items-center gap-5">
        <p className="text-sm text-center text-[#292B35] max-w-lg">{puzzle.instruction}</p>

        <div
          className="grid gap-1.5 sm:gap-2"
          style={{ gridTemplateColumns: `repeat(${puzzle.cols}, minmax(48px, 68px))` }}
        >
          {Array.from({ length: puzzle.rows }).map((_, r) =>
            Array.from({ length: puzzle.cols }).map((__, c) => {
              const isPlayer = pos[0] === r && pos[1] === c;
              const isGoal = puzzle.goal[0] === r && puzzle.goal[1] === c;
              const isTrap = puzzle.traps.some(([tr, tc]) => tr === r && tc === c);
              const isKey = puzzle.keyTile && puzzle.keyTile[0] === r && puzzle.keyTile[1] === c && !hasKey;
              const isGate = puzzle.gateTile && puzzle.gateTile[0] === r && puzzle.gateTile[1] === c && !hasKey;
              const isStar = puzzle.bonusStarTile && puzzle.bonusStarTile[0] === r && puzzle.bonusStarTile[1] === c && !bonusGot;
              const isVisited = visited.includes(`${r},${c}`);
              const isAdj = Math.abs(pos[0] - r) + Math.abs(pos[1] - c) === 1;

              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => isAdj && tryMove(r - pos[0], c - pos[1])}
                  className={`aspect-square rounded-xl border-2 flex items-center justify-center font-bold transition-all ${
                    isPlayer
                      ? 'bg-[#202A44] border-[#202A44] text-white'
                      : isTrap
                        ? 'bg-[#DE737A]/25 border-[#DE737A] text-[#B91C1C]'
                        : isGoal
                          ? 'bg-[#65A887]/25 border-[#65A887] text-[#2E6B4F]'
                          : isVisited
                            ? 'bg-[#C6E8E8]/55 border-[#4C9C98]/40 text-[#202A44]'
                            : isAdj
                              ? 'bg-[#F7F5F2] border-[#4C9C98] cursor-pointer hover:bg-[#C6E8E8]/30'
                              : 'bg-[#F7F5F2] border-[#202A44]/12'
                  }`}
                >
                  {isPlayer ? (
                    'D'
                  ) : isGoal ? (
                    <Flag className="w-5 h-5" />
                  ) : isTrap ? (
                    '×'
                  ) : isKey ? (
                    <Key className="w-5 h-5 text-[#D49A2A]" />
                  ) : isGate ? (
                    '🔒'
                  ) : isStar ? (
                    <Sparkles className="w-4 h-4 text-[#D49A2A]" />
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        {/* Touch directional pad */}
        <div className="grid grid-cols-3 gap-2 w-40">
          <div />
          <button onClick={() => tryMove(-1, 0)} className="p-2.5 rounded-xl bg-[#F7F5F2] border border-[#202A44]/15 flex justify-center cursor-pointer hover:bg-white"><ArrowUp className="w-4 h-4" /></button>
          <div />
          <button onClick={() => tryMove(0, -1)} className="p-2.5 rounded-xl bg-[#F7F5F2] border border-[#202A44]/15 flex justify-center cursor-pointer hover:bg-white"><ArrowLeft className="w-4 h-4" /></button>
          <button onClick={() => tryMove(1, 0)} className="p-2.5 rounded-xl bg-[#F7F5F2] border border-[#202A44]/15 flex justify-center cursor-pointer hover:bg-white"><ArrowDown className="w-4 h-4" /></button>
          <button onClick={() => tryMove(0, 1)} className="p-2.5 rounded-xl bg-[#F7F5F2] border border-[#202A44]/15 flex justify-center cursor-pointer hover:bg-white"><ArrowRight className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );
};

// 4. RESOURCE MANAGER (L1-L2 Quiz, L3-L5 mixes Interactive Budget Allocation & Quiz)
export const ResourceManagerGame: React.FC<StrategyCommonProps> = (props) => {
  const allocPuzzle = useMemo(() => {
    const pool = BUDGET_ALLOCATION_PUZZLES.filter((p) => p.level === props.level);
    return pool[0] ?? null;
  }, [props.level]);

  const useAllocMode = useMemo(() => {
    if (!allocPuzzle) return false;
    const last = props.recentIds[props.recentIds.length - 1];
    if (last === allocPuzzle.id) return false;
    return true;
  }, [allocPuzzle, props.recentIds]);

  if (!useAllocMode || !allocPuzzle) {
    return (
      <QuizAndInputRunner
        questionsPool={RESOURCE_MANAGER_QUESTIONS}
        level={props.level}
        recentIds={props.recentIds}
        accentColor="#4C9C98"
        onHeartsChange={props.onHeartsChange}
        onBilaSpeak={props.onBilaSpeak}
        onVariationUsed={props.onVariationUsed}
        onComplete={props.onComplete}
      />
    );
  }

  return <BudgetAllocationRunner puzzle={allocPuzzle} {...props} />;
};

const BudgetAllocationRunner: React.FC<
  StrategyCommonProps & { puzzle: (typeof BUDGET_ALLOCATION_PUZZLES)[number] }
> = ({ puzzle, onHeartsChange, onBilaSpeak, onVariationUsed, onComplete }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);

  useEffect(() => {
    onVariationUsed(puzzle.id);
    onBilaSpeak(puzzle.scenario, 'happy');
  }, [puzzle, onBilaSpeak, onVariationUsed]);

  const selectedItems = puzzle.items.filter((i) => selectedIds.includes(i.id));
  const totalCost = selectedItems.reduce((s, i) => s + i.cost, 0);
  const totalValue = selectedItems.reduce((s, i) => s + i.valuePoints, 0);
  const reserveLeft = puzzle.budget - totalCost;

  const toggleItem = (id: string) => {
    soundEngine.playClick();
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((x) => x !== id));
    } else {
      if (puzzle.exactItemCount && selectedIds.length >= puzzle.exactItemCount) return;
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSubmit = () => {
    const countOk = !puzzle.exactItemCount || selectedItems.length === puzzle.exactItemCount;
    const budgetOk = totalCost <= puzzle.budget;
    const reserveOk = !puzzle.minReserve || reserveLeft >= puzzle.minReserve;
    const valueOk = totalValue >= puzzle.minValueTarget;

    if (countOk && budgetOk && reserveOk && valueOk) {
      soundEngine.playCorrect();
      onBilaSpeak(puzzle.bilaCorrect, 'proud');
      onComplete({
        won: true,
        score: totalValue + reserveLeft * 0.1 + hearts * 30,
        correctCount: 1,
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
      onBilaSpeak(puzzle.bilaWrong, 'teasing');
      if (nh <= 0) {
        onComplete({ won: false, score: 0, correctCount: 0, incorrectCount: nm, remainingHearts: 0 });
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-5 space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-[#4C9C98]">{puzzle.title}</div>
        <p className="text-sm font-bold text-[#202A44]">{puzzle.scenario}</p>
        <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold tabular-nums text-[#777986]">
          <span>
            Terpilih: <strong className="text-[#202A44]">{selectedItems.length}/{puzzle.exactItemCount ?? '-'}</strong>
          </span>
          <span>
            Total Biaya: <strong className={totalCost > puzzle.budget ? 'text-[#B91C1C]' : 'text-[#202A44]'}>{totalCost}</strong> / {puzzle.budget} Coins
          </span>
          {puzzle.minReserve && (
            <span>
              Cadangan Sisa: <strong className={reserveLeft < puzzle.minReserve ? 'text-[#B91C1C]' : 'text-[#2E6B4F]'}>{reserveLeft}</strong> (min. {puzzle.minReserve})
            </span>
          )}
          <span>
            Total Dampak: <strong className={totalValue >= puzzle.minValueTarget ? 'text-[#2E6B4F]' : 'text-[#202A44]'}>{totalValue}</strong> / {puzzle.minValueTarget} poin
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {puzzle.items.map((item) => {
          const picked = selectedIds.includes(item.id);
          return (
            <button
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                picked
                  ? 'bg-[#C6E8E8]/40 border-[#4C9C98] text-[#202A44]'
                  : 'bg-white border-[#202A44]/12 hover:border-[#202A44]/35'
              }`}
            >
              <div>
                <div className="text-xs text-[#777986]">{item.category}</div>
                <div className="text-sm font-bold text-[#202A44]">{item.name}</div>
                <div className="text-xs font-semibold text-[#4C9C98] tabular-nums mt-0.5">
                  {item.cost} Coins · +{item.valuePoints} Poin
                </div>
              </div>
              {picked && <CheckCircle2 className="w-5 h-5 text-[#2E6B4F] shrink-0" />}
            </button>
          );
        })}
      </div>

      <button
        onClick={handleSubmit}
        className="w-full py-3.5 rounded-xl bg-[#202A44] text-white font-bold text-sm hover:bg-[#151D32] cursor-pointer"
      >
        Validasi Alokasi Budget
      </button>
    </div>
  );
};
