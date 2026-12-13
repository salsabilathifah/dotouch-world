import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BRICK_BREAKER_CONFIGS,
  BUBBLE_POP_CONFIGS,
  ENDLESS_RUNNER_CONFIGS,
  FLAPPY_CONFIGS,
} from '../data/configsReflexArcadeCreative';
import { pickSessionVariations } from '../systems/randomizer';
import { soundEngine } from '../systems/audio';
import { useGameplayPausedRef } from '../systems/pauseContext';
import { ProgressBar } from '../components/SharedUI';

interface ArcadeCommonProps {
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

// 1. BUBBLE POP
const BUBBLE_COLORS = ['#EF927E', '#F2CF7A', '#4C9C98', '#8B78C6'];

export const BubblePopGame: React.FC<ArcadeCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const cfg = useMemo(() => {
    const pool = BUBBLE_POP_CONFIGS.filter((c) => c.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [poppedDisplay, setPoppedDisplay] = useState(0);
  const [shotsLeftDisplay, setShotsLeftDisplay] = useState(level === 3 ? 18 : 30);

  const stRef = useRef({
    aimAngle: -Math.PI / 2,
    bullet: null as { x: number; y: number; vx: number; vy: number; color: string; isRainbow: boolean } | null,
    nextColor: BUBBLE_COLORS[0],
    nextRainbow: false,
    bubbles: [] as { x: number; y: number; r: number; color: string; alive: boolean; blocker?: boolean }[],
    popped: 0,
    shotsLeft: level === 3 ? 18 : 30,
    hearts: 3,
    finished: false,
  });

  useEffect(() => {
    onVariationUsed(cfg.id);
    onBilaSpeak(cfg.bilaIntro, 'happy');
  }, [cfg, onBilaSpeak, onVariationUsed]);

  useEffect(() => {
    const st = stRef.current;
    const rows = level <= 2 ? 4 : level <= 4 ? 5 : 6;
    const cols = 10;
    const list: typeof st.bubbles = [];
    const hasBlockers = cfg.specialMechanics.includes('blockers');

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (cfg.variationIndex === 2 && r === rows - 1 && (c < 2 || c > 7)) continue;
        const bx = 42 + c * 46 + (r % 2 === 1 ? 12 : 0);
        const by = 40 + r * 38;
        const isBlocker = hasBlockers && r === rows - 1 && (c === 2 || c === 7);
        list.push({
          x: bx,
          y: by,
          r: 17,
          color: isBlocker ? '#202A44' : BUBBLE_COLORS[(r + c + cfg.variationIndex) % BUBBLE_COLORS.length],
          alive: true,
          blocker: isBlocker,
        });
      }
    }
    st.bubbles = list;
    st.nextColor = BUBBLE_COLORS[0];
    st.nextRainbow = cfg.specialMechanics.includes('rainbow-special');
  }, [cfg, level]);

  const fireShot = () => {
    const st = stRef.current;
    if (st.bullet || st.finished) return;
    if (st.shotsLeft <= 0) return;

    soundEngine.playPop();
    const speed = 9.5;
    st.bullet = {
      x: 250,
      y: 330,
      vx: Math.cos(st.aimAngle) * speed,
      vy: Math.sin(st.aimAngle) * speed,
      color: st.nextColor,
      isRainbow: st.nextRainbow,
    };
    st.shotsLeft -= 1;
    setShotsLeftDisplay(st.shotsLeft);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        stRef.current.aimAngle = Math.max(-Math.PI + 0.25, stRef.current.aimAngle - 0.08);
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        stRef.current.aimAngle = Math.min(-0.25, stRef.current.aimAngle + 0.08);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        fireShot();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    let raf = 0;
    const anyColor = cfg.specialMechanics.includes('any-color');

    const popCluster = (hitIdx: number, color: string, isRainbow: boolean) => {
      const st = stRef.current;
      const target = st.bubbles[hitIdx];
      if (!target || !target.alive) return;

      if (target.blocker) {
        soundEngine.playWrong();
        st.hearts = Math.max(0, st.hearts - 1);
        onHeartsChange(st.hearts, true);
        onBilaSpeak('Awas kena blok besi! Pantulkan lewat celah samping.', 'teasing');
        if (st.hearts <= 0) {
          st.finished = true;
          onComplete({ won: false, score: st.popped * 20, correctCount: st.popped, incorrectCount: 3, remainingHearts: 0 });
        }
        return;
      }

      // BFS connected same-color (or any color in L1 / rainbow in L5)
      const visited = new Set<number>();
      const queue = [hitIdx];
      visited.add(hitIdx);

      while (queue.length > 0) {
        const idx = queue.shift()!;
        const curr = st.bubbles[idx];
        st.bubbles.forEach((other, oIdx) => {
          if (!other.alive || other.blocker || visited.has(oIdx)) return;
          const dist = Math.hypot(other.x - curr.x, other.y - curr.y);
          const colorMatch = isRainbow ? dist < 95 : anyColor ? dist < 60 : other.color === color && dist < 62;
          if (colorMatch) {
            visited.add(oIdx);
            queue.push(oIdx);
          }
        });
      }

      // In match-color mode, if only 1 bubble of same color hit or wrong color, pop if matching or attach/bounce
      if (!anyColor && !isRainbow && target.color !== color) {
        // Missed color match: gentle penalty only if direct color mismatch
        soundEngine.playBounce();
        onBilaSpeak('Warnanya nggak sama! Bidik warna yang cocok dengan pelurumu.', 'surprised');
        return;
      }

      let newlyPopped = 0;
      visited.forEach((idx) => {
        if (st.bubbles[idx].alive && !st.bubbles[idx].blocker) {
          st.bubbles[idx].alive = false;
          newlyPopped++;
        }
      });

      if (newlyPopped > 0) {
        soundEngine.playCoin();
        st.popped += newlyPopped;
        setPoppedDisplay(st.popped);

        const aliveNonBlockers = st.bubbles.filter((b) => b.alive && !b.blocker);
        if (st.popped >= cfg.targetScore || aliveNonBlockers.length === 0) {
          st.finished = true;
          onBilaSpeak(cfg.bilaWin, 'proud');
          onComplete({
            won: true,
            score: st.popped * 25 + st.shotsLeft * 15,
            correctCount: st.popped,
            incorrectCount: 3 - st.hearts,
            remainingHearts: st.hearts,
          });
          return;
        }
      }

      if (st.shotsLeft <= 0 && !st.finished) {
        st.finished = true;
        onHeartsChange(0, true);
        onBilaSpeak(cfg.bilaLose, 'teasing');
        onComplete({
          won: false,
          score: st.popped * 20,
          correctCount: st.popped,
          incorrectCount: 1,
          remainingHearts: 0,
        });
      }
    };

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const st = stRef.current;

      ctx.clearRect(0, 0, 500, 360);
      ctx.fillStyle = '#FDF5F2';
      ctx.fillRect(0, 0, 500, 360);

      // Update bullet
      if (st.bullet && !st.finished && !pausedRef.current) {
        st.bullet.x += st.bullet.vx;
        st.bullet.y += st.bullet.vy;
        if (st.bullet.x <= 14 || st.bullet.x >= 486) {
          st.bullet.vx *= -1;
          soundEngine.playBounce();
        }
        if (st.bullet.y <= 14) {
          st.bullet = null;
          const aliveCols = Array.from(new Set(st.bubbles.filter((b) => b.alive && !b.blocker).map((b) => b.color)));
          st.nextColor = aliveCols[Math.floor(Math.random() * aliveCols.length)] ?? BUBBLE_COLORS[0];
          st.nextRainbow = false;
        } else {
          // Check collision with bubbles
          for (let i = 0; i < st.bubbles.length; i++) {
            const b = st.bubbles[i];
            if (!b.alive) continue;
            if (Math.hypot(b.x - st.bullet.x, b.y - st.bullet.y) <= b.r + 11) {
              const bColor = st.bullet.color;
              const isR = st.bullet.isRainbow;
              st.bullet = null;
              popCluster(i, bColor, isR);
              const aliveCols = Array.from(new Set(st.bubbles.filter((bb) => bb.alive && !bb.blocker).map((bb) => bb.color)));
              st.nextColor = aliveCols[Math.floor(Math.random() * aliveCols.length)] ?? BUBBLE_COLORS[0];
              st.nextRainbow = cfg.specialMechanics.includes('rainbow-special') && Math.random() < 0.2;
              break;
            }
          }
        }
      }

      // Draw bubbles
      st.bubbles.forEach((b) => {
        if (!b.alive) return;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#202A44';
        ctx.stroke();
        if (b.blocker) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('×', b.x, b.y + 1);
        }
      });

      // Draw aim line
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#202A44';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(250, 330);
      ctx.lineTo(250 + Math.cos(st.aimAngle) * 85, 330 + Math.sin(st.aimAngle) * 85);
      ctx.stroke();
      ctx.restore();

      // Draw launcher ball
      ctx.beginPath();
      ctx.arc(250, 330, 13, 0, Math.PI * 2);
      ctx.fillStyle = st.nextRainbow ? '#F2CF7A' : st.nextColor;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#202A44';
      ctx.stroke();
      if (st.nextRainbow) {
        ctx.fillStyle = '#202A44';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', 250, 331);
      }

      // Draw active flying bullet
      if (st.bullet) {
        ctx.beginPath();
        ctx.arc(st.bullet.x, st.bullet.y, 11, 0, Math.PI * 2);
        ctx.fillStyle = st.bullet.isRainbow ? '#F2CF7A' : st.bullet.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#202A44';
        ctx.stroke();
      }

      if (!st.finished) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [cfg, onBilaSpeak, onComplete, onHeartsChange]);

  const handleAimPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 500;
    const py = ((e.clientY - rect.top) / rect.height) * 360;
    const angle = Math.atan2(py - 330, px - 250);
    stRef.current.aimAngle = Math.max(-Math.PI + 0.2, Math.min(-0.2, angle));
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#EF927E]">{cfg.title}</div>
          <div className="text-sm font-bold text-[#202A44] tabular-nums">
            Pecah: {poppedDisplay}/{cfg.targetScore} · Sisa Tembakan: {shotsLeftDisplay}
          </div>
        </div>
        <div className="w-40">
          <ProgressBar value={poppedDisplay} max={cfg.targetScore} accentColor="#EF927E" />
        </div>
      </div>

      <div className="bg-white border border-[#202A44]/12 rounded-3xl p-3 flex flex-col items-center">
        <canvas
          ref={canvasRef}
          width={500}
          height={360}
          onPointerMove={handleAimPointer}
          onPointerDown={(e) => {
            handleAimPointer(e);
            fireShot();
          }}
          className="w-full max-w-[540px] h-auto rounded-2xl border border-[#202A44]/12 touch-none cursor-crosshair"
        />
        <p className="text-xs text-[#777986] mt-2">
          Arahkan dengan mouse/sentuhan (klik untuk menembak), atau Panah Kiri/Kanan + Spasi.
        </p>
      </div>
    </div>
  );
};

// 2. BRICK BREAKER
export const BrickBreakerGame: React.FC<ArcadeCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const cfg = useMemo(() => {
    const pool = BRICK_BREAKER_CONFIGS.filter((c) => c.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [brokenDisplay, setBrokenDisplay] = useState(0);

  const stRef = useRef({
    paddleX: 250,
    paddleW: cfg.specialMechanics.includes('narrow-paddle') ? 76 : 96,
    ballX: 250,
    ballY: 260,
    vx: cfg.speed * 0.65,
    vy: -cfg.speed,
    bricks: [] as { x: number; y: number; w: number; h: number; hp: number; color: string }[],
    broken: 0,
    hearts: 3,
    finished: false,
    keys: { left: false, right: false },
  });

  useEffect(() => {
    onVariationUsed(cfg.id);
    onBilaSpeak(cfg.bilaIntro, 'happy');
  }, [cfg, onBilaSpeak, onVariationUsed]);

  useEffect(() => {
    const st = stRef.current;
    const rows = level <= 2 ? 4 : 5;
    const cols = 9;
    const bricks: typeof st.bricks = [];
    const hasArmored = cfg.specialMechanics.includes('armored');

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (cfg.variationIndex === 2 && (r + c) % 2 === 1 && level === 2) {
          // checkerboard still has plenty of bricks
        }
        const hp = hasArmored && r === 0 ? 2 : 1;
        bricks.push({
          x: 16 + c * 52,
          y: 28 + r * 24,
          w: 46,
          h: 18,
          hp,
          color: hp === 2 ? '#F2CF7A' : r % 2 === 0 ? '#EF927E' : '#4C9C98',
        });
      }
    }
    st.bricks = bricks;
  }, [cfg, level]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') stRef.current.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') stRef.current.keys.right = true;
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') stRef.current.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') stRef.current.keys.right = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const st = stRef.current;

      if (!st.finished && !pausedRef.current) {
        if (st.keys.left) st.paddleX = Math.max(st.paddleW / 2 + 8, st.paddleX - 7.5);
        if (st.keys.right) st.paddleX = Math.min(492 - st.paddleW / 2, st.paddleX + 7.5);

        st.ballX += st.vx;
        st.ballY += st.vy;

        if (st.ballX <= 8 || st.ballX >= 492) {
          st.vx *= -1;
          st.ballX = Math.max(8, Math.min(492, st.ballX));
          soundEngine.playBounce();
        }
        if (st.ballY <= 8) {
          st.vy = Math.abs(st.vy);
          soundEngine.playBounce();
        }

        // Paddle bounce
        if (
          st.vy > 0 &&
          st.ballY >= 304 &&
          st.ballY <= 322 &&
          Math.abs(st.ballX - st.paddleX) <= st.paddleW / 2 + 8
        ) {
          const offset = (st.ballX - st.paddleX) / (st.paddleW / 2);
          st.vx = offset * cfg.speed * 0.95;
          st.vy = -Math.abs(st.vy);
          soundEngine.playBounce();
        }

        // Brick collision
        for (const b of st.bricks) {
          if (b.hp <= 0) continue;
          if (
            st.ballX + 7 >= b.x &&
            st.ballX - 7 <= b.x + b.w &&
            st.ballY + 7 >= b.y &&
            st.ballY - 7 <= b.y + b.h
          ) {
            b.hp -= 1;
            st.vy *= -1;
            if (b.hp <= 0) {
              st.broken += 1;
              setBrokenDisplay(st.broken);
              soundEngine.playPop();
              const remaining = st.bricks.filter((br) => br.hp > 0).length;
              if (st.broken >= cfg.targetScore || remaining === 0) {
                st.finished = true;
                onBilaSpeak(cfg.bilaWin, 'proud');
                onComplete({
                  won: true,
                  score: st.broken * 25 + st.hearts * 30,
                  correctCount: st.broken,
                  incorrectCount: 3 - st.hearts,
                  remainingHearts: st.hearts,
                });
                return;
              }
            } else {
              soundEngine.playBounce();
            }
            break;
          }
        }

        // Ball fell below paddle
        if (st.ballY > 356) {
          soundEngine.playWrong();
          st.hearts = Math.max(0, st.hearts - 1);
          onHeartsChange(st.hearts, true);
          if (st.hearts <= 0) {
            st.finished = true;
            onBilaSpeak(cfg.bilaLose, 'teasing');
            onComplete({
              won: false,
              score: st.broken * 20,
              correctCount: st.broken,
              incorrectCount: 3,
              remainingHearts: 0,
            });
            return;
          } else {
            onBilaSpeak('Bola lolos! Sisa Hearts: ' + st.hearts, 'surprised');
            st.ballX = st.paddleX;
            st.ballY = 260;
            st.vy = -cfg.speed;
          }
        }
      }

      // Render
      ctx.clearRect(0, 0, 500, 350);
      ctx.fillStyle = '#F7F5F2';
      ctx.fillRect(0, 0, 500, 350);

      st.bricks.forEach((b) => {
        if (b.hp <= 0) return;
        ctx.fillStyle = b.hp === 2 ? '#F2CF7A' : b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 4);
        ctx.fill();
        ctx.strokeStyle = '#202A44';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Paddle
      ctx.fillStyle = '#202A44';
      ctx.beginPath();
      ctx.roundRect(st.paddleX - st.paddleW / 2, 312, st.paddleW, 12, 6);
      ctx.fill();

      // Ball
      ctx.beginPath();
      ctx.arc(st.ballX, st.ballY, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = '#EF927E';
      ctx.fill();
      ctx.strokeStyle = '#202A44';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!st.finished) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [cfg, onBilaSpeak, onComplete, onHeartsChange]);

  const movePaddle = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 500;
    const hw = stRef.current.paddleW / 2 + 8;
    stRef.current.paddleX = Math.max(hw, Math.min(500 - hw, px));
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#EF927E]">{cfg.title}</div>
          <div className="text-sm font-bold text-[#202A44] tabular-nums">
            Balok Hancur: {brokenDisplay}/{cfg.targetScore}
          </div>
        </div>
        <div className="w-40">
          <ProgressBar value={brokenDisplay} max={cfg.targetScore} accentColor="#EF927E" />
        </div>
      </div>

      <div className="bg-white border border-[#202A44]/12 rounded-3xl p-3 flex flex-col items-center">
        <canvas
          ref={canvasRef}
          width={500}
          height={350}
          onPointerMove={movePaddle}
          onPointerDown={movePaddle}
          className="w-full max-w-[540px] h-auto rounded-2xl border border-[#202A44]/12 touch-none cursor-ew-resize"
        />
        <p className="text-xs text-[#777986] mt-2">
          Geser paddle dengan mouse, sentuhan layar, atau tombol A/D & Panah Kiri/Kanan.
        </p>
      </div>
    </div>
  );
};

// 3. ENDLESS RUNNER
export const EndlessRunnerGame: React.FC<ArcadeCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const cfg = useMemo(() => {
    const pool = ENDLESS_RUNNER_CONFIGS.filter((c) => c.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [distDisplay, setDistDisplay] = useState(0);
  const [coinDisplay, setCoinDisplay] = useState(0);
  const needCoins = cfg.specialMechanics.includes('coins-required') ? 8 : 0;

  const stRef = useRef({
    playerY: 220,
    vy: 0,
    ducking: false,
    dist: 0,
    coins: 0,
    hearts: 3,
    invulnTimer: 0,
    finished: false,
    obstacles: [] as { x: number; y: number; w: number; h: number; kind: 'box' | 'drone' | 'coin'; hit?: boolean }[],
  });

  useEffect(() => {
    onVariationUsed(cfg.id);
    onBilaSpeak(cfg.bilaIntro, 'happy');
  }, [cfg, onBilaSpeak, onVariationUsed]);

  const triggerJump = () => {
    const st = stRef.current;
    if (st.playerY >= 218 && !st.finished) {
      st.vy = -11.5;
      st.ducking = false;
      soundEngine.playPop();
    }
  };

  const setDuck = (val: boolean) => {
    stRef.current.ducking = val;
  };

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault();
        triggerJump();
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        setDuck(true);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 's') setDuck(false);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useEffect(() => {
    const allowAerial = cfg.specialMechanics.includes('aerial-obstacles');

    const spawner = window.setInterval(() => {
      const st = stRef.current;
      if (st.finished || pausedRef.current) return;
      const isCoin = (needCoins > 0 || Math.random() < 0.25) && Math.random() < 0.4;
      if (isCoin) {
        st.obstacles.push({
          x: 520,
          y: Math.random() < 0.5 ? 215 : 155,
          w: 20,
          h: 20,
          kind: 'coin',
        });
      } else if (allowAerial && Math.random() < 0.35) {
        st.obstacles.push({ x: 520, y: 175, w: 34, h: 24, kind: 'drone' });
      } else {
        st.obstacles.push({ x: 520, y: 222, w: 26, h: 34, kind: 'box' });
      }
    }, cfg.spawnRateMs);

    let raf = 0;
    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const st = stRef.current;

      if (!st.finished && !pausedRef.current) {
        const speedBoost = cfg.specialMechanics.includes('accelerating') ? Math.min(2.5, st.dist / 250) : 0;
        const moveSpeed = cfg.speed + speedBoost;

        st.dist += moveSpeed * 0.22;
        const intDist = Math.floor(st.dist);
        setDistDisplay(intDist);

        // Physics
        st.vy += 0.62;
        st.playerY += st.vy;
        if (st.playerY > 220) {
          st.playerY = 220;
          st.vy = 0;
        }
        if (st.invulnTimer > 0) st.invulnTimer -= 1;

        const pH = st.ducking ? 20 : 36;
        const pY = st.playerY + (36 - pH);
        const pX = 72;
        const pW = 28;

        st.obstacles = st.obstacles.filter((o) => o.x > -50);
        for (const o of st.obstacles) {
          o.x -= moveSpeed;
          if (o.hit) continue;

          const overlap =
            pX < o.x + o.w && pX + pW > o.x && pY < o.y + o.h && pY + pH > o.y;

          if (overlap) {
            o.hit = true;
            if (o.kind === 'coin') {
              st.coins += 1;
              setCoinDisplay(st.coins);
              soundEngine.playCoin();
            } else if (st.invulnTimer <= 0) {
              soundEngine.playWrong();
              st.invulnTimer = 40;
              st.hearts = Math.max(0, st.hearts - 1);
              onHeartsChange(st.hearts, true);
              if (st.hearts <= 0) {
                st.finished = true;
                onBilaSpeak(cfg.bilaLose, 'teasing');
                onComplete({
                  won: false,
                  score: intDist + st.coins * 20,
                  correctCount: Math.floor(intDist / 50),
                  incorrectCount: 3,
                  remainingHearts: 0,
                });
                return;
              } else {
                onBilaSpeak('Kesandung rintangan! Hati-hati sisa Hearts: ' + st.hearts, 'surprised');
              }
            }
          }
        }

        if (intDist >= cfg.targetScore && st.coins >= needCoins) {
          st.finished = true;
          onBilaSpeak(cfg.bilaWin, 'proud');
          onComplete({
            won: true,
            score: intDist + st.coins * 30 + st.hearts * 40,
            correctCount: Math.max(1, Math.floor(intDist / 100) + st.coins),
            incorrectCount: 3 - st.hearts,
            remainingHearts: st.hearts,
          });
          return;
        }
      }

      // Draw
      ctx.clearRect(0, 0, 500, 300);
      ctx.fillStyle = '#FDF5F2';
      ctx.fillRect(0, 0, 500, 300);
      // Ground
      ctx.fillStyle = '#202A44';
      ctx.fillRect(0, 256, 500, 44);

      // Runner
      const pH = st.ducking ? 20 : 36;
      const pY = st.playerY + (36 - pH);
      ctx.fillStyle = st.invulnTimer % 6 > 2 ? '#EF927E' : '#4C9C98';
      ctx.beginPath();
      ctx.roundRect(72, pY, 28, pH, 6);
      ctx.fill();
      ctx.strokeStyle = '#202A44';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Obstacles & coins
      st.obstacles.forEach((o) => {
        if (o.hit && o.kind === 'coin') return;
        if (o.kind === 'coin') {
          ctx.beginPath();
          ctx.arc(o.x + 10, o.y + 10, 9, 0, Math.PI * 2);
          ctx.fillStyle = '#F2CF7A';
          ctx.fill();
          ctx.strokeStyle = '#202A44';
          ctx.stroke();
        } else {
          ctx.fillStyle = o.kind === 'drone' ? '#8B78C6' : '#DE737A';
          ctx.beginPath();
          ctx.roundRect(o.x, o.y, o.w, o.h, 4);
          ctx.fill();
          ctx.strokeStyle = '#202A44';
          ctx.stroke();
        }
      });

      if (!st.finished) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.clearInterval(spawner);
      window.cancelAnimationFrame(raf);
    };
  }, [cfg, needCoins, onBilaSpeak, onComplete, onHeartsChange]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#EF927E]">{cfg.title}</div>
          <div className="text-sm font-bold text-[#202A44] tabular-nums">
            Jarak: {distDisplay}m / {cfg.targetScore}m
            {needCoins > 0 && ` · Koin: ${coinDisplay}/${needCoins}`}
          </div>
        </div>
        <div className="w-40">
          <ProgressBar value={distDisplay} max={cfg.targetScore} accentColor="#EF927E" />
        </div>
      </div>

      <div className="bg-white border border-[#202A44]/12 rounded-3xl p-3 flex flex-col items-center">
        <canvas
          ref={canvasRef}
          width={500}
          height={300}
          onPointerDown={(e) => {
            e.preventDefault();
            triggerJump();
          }}
          className="w-full max-w-[540px] h-auto rounded-2xl border border-[#202A44]/12 touch-none cursor-pointer"
        />
        <div className="flex items-center gap-3 mt-3 w-full max-w-[380px]">
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              triggerJump();
            }}
            className="flex-1 py-3 rounded-xl bg-[#202A44] text-white font-bold text-sm cursor-pointer active:scale-95"
          >
            Lompat (Spasi / ↑)
          </button>
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              setDuck(true);
            }}
            onPointerUp={() => setDuck(false)}
            onPointerLeave={() => setDuck(false)}
            className="flex-1 py-3 rounded-xl bg-[#F7F5F2] border border-[#202A44]/20 text-[#202A44] font-bold text-sm cursor-pointer active:scale-95"
          >
            Tunduk (↓)
          </button>
        </div>
      </div>
    </div>
  );
};

// 4. FLAPPY CHALLENGE
export const FlappyChallengeGame: React.FC<ArcadeCommonProps> = ({
  level,
  recentIds,
  onHeartsChange,
  onBilaSpeak,
  onVariationUsed,
  onComplete,
}) => {
  const pausedRef = useGameplayPausedRef();
  const cfg = useMemo(() => {
    const pool = FLAPPY_CONFIGS.filter((c) => c.level === level);
    return pickSessionVariations(pool, 1, recentIds)[0] ?? pool[0];
  }, [level, recentIds]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [passedDisplay, setPassedDisplay] = useState(0);
  const [coinsDisplay, setCoinsDisplay] = useState(0);
  const needCoins = cfg.specialMechanics.includes('collect-10-coins') ? 10 : 0;

  const stRef = useRef({
    birdY: 150,
    vy: 0,
    passed: 0,
    coins: 0,
    hearts: 3,
    invuln: 0,
    finished: false,
    pipes: [] as { x: number; gapY: number; gapH: number; vy: number; scored: boolean; hasCoin: boolean; coinTaken: boolean }[],
  });

  useEffect(() => {
    onVariationUsed(cfg.id);
    onBilaSpeak(cfg.bilaIntro, 'happy');
  }, [cfg, onBilaSpeak, onVariationUsed]);

  const flap = () => {
    if (stRef.current.finished) return;
    stRef.current.vy = -6.4;
    soundEngine.playPop();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
        flap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const narrow = cfg.specialMechanics.includes('narrow-gap');
    const moving = cfg.specialMechanics.includes('moving-pipes');

    const spawner = window.setInterval(() => {
      const st = stRef.current;
      if (st.finished || pausedRef.current) return;
      const gapH = narrow ? 96 : 118;
      st.pipes.push({
        x: 520,
        gapY: 65 + Math.random() * (240 - gapH - 50),
        gapH,
        vy: moving ? (Math.random() < 0.5 ? 0.9 : -0.9) : 0,
        scored: false,
        hasCoin: needCoins > 0 || Math.random() < 0.35,
        coinTaken: false,
      });
    }, cfg.spawnRateMs);

    let raf = 0;
    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const st = stRef.current;

      if (!st.finished && !pausedRef.current) {
        st.vy += 0.34;
        st.birdY += st.vy;
        if (st.birdY < 14) {
          st.birdY = 14;
          st.vy = 0;
        }
        if (st.birdY > 306) {
          st.birdY = 150;
          st.vy = -3;
          if (st.invuln <= 0) {
            soundEngine.playWrong();
            st.invuln = 45;
            st.hearts = Math.max(0, st.hearts - 1);
            onHeartsChange(st.hearts, true);
            if (st.hearts <= 0) {
              st.finished = true;
              onBilaSpeak(cfg.bilaLose, 'teasing');
              onComplete({ won: false, score: st.passed * 20, correctCount: st.passed, incorrectCount: 3, remainingHearts: 0 });
              return;
            }
          }
        }

        if (st.invuln > 0) st.invuln -= 1;

        st.pipes = st.pipes.filter((p) => p.x > -60);
        for (const p of st.pipes) {
          p.x -= cfg.speed;
          p.gapY += p.vy;
          if (p.gapY < 35 || p.gapY + p.gapH > 285) p.vy *= -1;

          // Coin check
          if (p.hasCoin && !p.coinTaken) {
            const coinX = p.x + 22;
            const coinY = p.gapY + p.gapH / 2;
            if (Math.hypot(96 - coinX, st.birdY - coinY) < 22) {
              p.coinTaken = true;
              st.coins += 1;
              setCoinsDisplay(st.coins);
              soundEngine.playCoin();
            }
          }

          // Pipe collision
          const inX = 96 + 12 > p.x && 96 - 12 < p.x + 44;
          const hitTop = st.birdY - 11 < p.gapY;
          const hitBot = st.birdY + 11 > p.gapY + p.gapH;
          if (inX && (hitTop || hitBot) && st.invuln <= 0) {
            soundEngine.playWrong();
            st.invuln = 45;
            st.hearts = Math.max(0, st.hearts - 1);
            onHeartsChange(st.hearts, true);
            if (st.hearts <= 0) {
              st.finished = true;
              onBilaSpeak(cfg.bilaLose, 'teasing');
              onComplete({ won: false, score: st.passed * 20, correctCount: st.passed, incorrectCount: 3, remainingHearts: 0 });
              return;
            }
          }

          if (!p.scored && p.x + 44 < 96) {
            p.scored = true;
            st.passed += 1;
            setPassedDisplay(st.passed);
            soundEngine.playClick();
          }
        }

        if (st.passed >= cfg.targetScore && st.coins >= needCoins) {
          st.finished = true;
          onBilaSpeak(cfg.bilaWin, 'proud');
          onComplete({
            won: true,
            score: st.passed * 30 + st.coins * 20 + st.hearts * 30,
            correctCount: st.passed,
            incorrectCount: 3 - st.hearts,
            remainingHearts: st.hearts,
          });
          return;
        }
      }

      ctx.clearRect(0, 0, 500, 320);
      ctx.fillStyle = '#EEF8F8';
      ctx.fillRect(0, 0, 500, 320);

      // Pipes
      st.pipes.forEach((p) => {
        ctx.fillStyle = '#4C9C98';
        ctx.strokeStyle = '#202A44';
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, 0, 44, p.gapY);
        ctx.strokeRect(p.x, 0, 44, p.gapY);
        ctx.fillRect(p.x, p.gapY + p.gapH, 44, 320 - (p.gapY + p.gapH));
        ctx.strokeRect(p.x, p.gapY + p.gapH, 44, 320 - (p.gapY + p.gapH));

        if (p.hasCoin && !p.coinTaken) {
          ctx.beginPath();
          ctx.arc(p.x + 22, p.gapY + p.gapH / 2, 9, 0, Math.PI * 2);
          ctx.fillStyle = '#F2CF7A';
          ctx.fill();
          ctx.stroke();
        }
      });

      // Bird
      ctx.beginPath();
      ctx.arc(96, st.birdY, 13, 0, Math.PI * 2);
      ctx.fillStyle = st.invuln % 6 > 2 ? '#DE737A' : '#EF927E';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#202A44';
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(101, st.birdY - 3, 3.5, 0, Math.PI * 2);
      ctx.fill();

      if (!st.finished) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.clearInterval(spawner);
      window.cancelAnimationFrame(raf);
    };
  }, [cfg, needCoins, onBilaSpeak, onComplete, onHeartsChange]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#202A44]/12 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#EF927E]">{cfg.title}</div>
          <div className="text-sm font-bold text-[#202A44] tabular-nums">
            Rintangan: {passedDisplay}/{cfg.targetScore}
            {needCoins > 0 && ` · Koin: ${coinsDisplay}/${needCoins}`}
          </div>
        </div>
        <div className="w-40">
          <ProgressBar value={passedDisplay} max={cfg.targetScore} accentColor="#EF927E" />
        </div>
      </div>

      <div className="bg-white border border-[#202A44]/12 rounded-3xl p-3 flex flex-col items-center">
        <canvas
          ref={canvasRef}
          width={500}
          height={320}
          onPointerDown={(e) => {
            e.preventDefault();
            flap();
          }}
          className="w-full max-w-[540px] h-auto rounded-2xl border border-[#202A44]/12 touch-none cursor-pointer"
        />
        <button
          onPointerDown={(e) => {
            e.preventDefault();
            flap();
          }}
          className="mt-3 px-8 py-3 rounded-xl bg-[#202A44] text-white font-bold text-sm cursor-pointer active:scale-95"
        >
          Kepak / Terbang (Klik atau Spasi)
        </button>
      </div>
    </div>
  );
};
