import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Cake,
  Compass,
  Coffee,
  Flame,
  Gift,
  PartyPopper,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { BIRTHDAY_CONFIG, BirthdayGalleryCard } from '../data/birthday';
import { soundEngine } from '../systems/audio';
import { SavedGameState } from '../types/game';
import { BilaAvatar } from './Illustrations';
import { DialogueBubble } from './SharedUI';

export const BirthdayUnlockSequence: React.FC<{
  reducedMotion: boolean;
  onFinish: () => void;
}> = ({ reducedMotion, onFinish }) => {
  const [step, setStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    soundEngine.playBirthdayCelebration();
    if (reducedMotion) {
      return;
    }
    const t1 = window.setTimeout(() => setStep(1), 2600);
    const t2 = window.setTimeout(() => setStep(2), 6800);
    const t3 = window.setTimeout(() => {
      soundEngine.playAchievement();
      onFinish();
    }, 9600);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onFinish, reducedMotion]);

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center px-6 py-12 transition-colors duration-700 ${
        step === 2 ? 'bg-[#151D32] text-white' : 'bg-[#F7F5F2] text-[#202A44]'
      }`}
    >
      <div className="max-w-xl w-full text-center space-y-6">
        {step === 0 && (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F2CF7A]/35 border border-[#F2CF7A] flex items-center justify-center">
              <Trophy className="w-8 h-8 text-[#D49A2A]" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#8B78C6]">
              7 / 7 Arenas Completed
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight">
              CONGRATULATIONS, DUTA!
            </h1>
            <p className="text-lg text-[#777986] font-dialogue">
              You have conquered all seven arenas!
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="bg-white border border-[#202A44]/12 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5 text-left">
            <div className="flex items-center gap-4">
              <BilaAvatar mood="surprised" size={68} />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#8B78C6]">
                  Bila
                </div>
                <p className="text-lg font-bold text-[#202A44] font-display">
                  “Duta... tunggu dulu.”
                </p>
              </div>
            </div>
            <p className="text-base text-[#292B35] font-dialogue leading-relaxed">
              “Kayaknya masih ada satu tempat yang belum kita kunjungi.”
            </p>
            <p className="text-base text-[#292B35] font-dialogue leading-relaxed font-semibold">
              “Dan kali ini, Duta nggak perlu menyelesaikan teka-teki apa pun.”
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <Sparkles className="w-10 h-10 text-[#F2CF7A] mx-auto" />
            <h2 className="text-2xl sm:text-4xl font-extrabold font-display tracking-[0.14em] text-[#F2CF7A]">
              A SECRET WORLD HAS BEEN UNLOCKED.
            </h2>
            <p className="text-sm text-white/75">Membuka pintu menuju ruang terakhir...</p>
          </div>
        )}

        <div className="pt-4">
          <button
            onClick={() => {
              soundEngine.playClick();
              onFinish();
            }}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              step === 2
                ? 'bg-[#F2CF7A] text-[#151D32] hover:bg-[#e6be5d]'
                : 'bg-[#202A44] text-white hover:bg-[#151D32]'
            }`}
          >
            {step === 2 || reducedMotion ? 'Masuk ke Ruang Rahasia →' : 'Lanjut Langsung →'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotSpeed: number;
}

const renderGalleryMotif = (motif: BirthdayGalleryCard['motif'], color: string) => {
  switch (motif) {
    case 'stars':
      return <Star className="w-6 h-6" style={{ color, fill: `${color}33` }} />;
    case 'coffee':
      return <Coffee className="w-6 h-6" style={{ color }} />;
    case 'trophy':
      return <Trophy className="w-6 h-6" style={{ color }} />;
    case 'compass':
      return <Compass className="w-6 h-6" style={{ color }} />;
  }
};

export const BirthdayRoomView: React.FC<{
  state: SavedGameState;
  onToggleCandle: (lit: boolean) => void;
  onSliceCake: () => void;
  onOpenGift: (giftId: string) => void;
  onBackToDashboard: () => void;
}> = ({ state, onToggleCandle, onSliceCake, onOpenGift, onBackToDashboard }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const [bilaBubble, setBilaBubble] = useState(
    'Selamat datang di ruangan rahasia, Duta! Klik lilin kue atau buka tiga kado spesial di bawah ya.'
  );

  const launchConfetti = () => {
    if (state.settings.reducedMotion) return;
    const colors = ['#F2CF7A', '#EF927E', '#8B78C6', '#4C9C98', '#F4D7DF'];
    const width = window.innerWidth;
    const next: ConfettiParticle[] = [];
    for (let i = 0; i < 85; i++) {
      next.push({
        x: Math.random() * width,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 3.2,
        vy: 2 + Math.random() * 3.5,
        size: 6 + Math.random() * 6,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.14,
      });
    }
    particlesRef.current = [...particlesRef.current, ...next].slice(-180);
  };

  useEffect(() => {
    launchConfetti();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state.settings.reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const active: ConfettiParticle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        if (p.y < canvas.height + 30) {
          active.push(p);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, (p.size * 2) / 3);
          ctx.restore();
        }
      }
      particlesRef.current = active;
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [state.settings.reducedMotion]);

  const handleBlowOrLight = () => {
    if (state.birthdayCandleLit) {
      soundEngine.playPop();
      onToggleCandle(false);
      launchConfetti();
      setBilaBubble('Horeee! Lilinnya berhasil ditiup! Semoga semua doa baik Duta terkabul tahun ini!');
    } else {
      soundEngine.playClick();
      onToggleCandle(true);
      setBilaBubble('Lilinnya nyala lagi! Siap buat tiup lilin putaran kedua, Duta?');
    }
  };

  const handleCutCake = () => {
    soundEngine.playBirthdayCelebration();
    onSliceCake();
    launchConfetti();
    setBilaBubble('Satu potong kue spesial untuk Duta! Manisnya pas, nggak kebanyakan gula.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4D7DF]/55 via-[#F7F5F2] to-[#DCD6F7]/50 relative overflow-hidden pb-16">
      {/* Confetti overlay */}
      {!state.settings.reducedMotion && (
        <canvas
          ref={canvasRef}
          className="fixed inset-0 pointer-events-none z-20"
          aria-hidden="true"
        />
      )}

      {/* Celebratory warm string lights SVG header */}
      <div className="w-full overflow-hidden pointer-events-none">
        <svg viewBox="0 0 1200 64" className="w-full h-14" preserveAspectRatio="none">
          <path
            d="M0 10 Q 150 48 300 12 Q 450 48 600 12 Q 750 48 900 12 Q 1050 48 1200 10"
            fill="none"
            stroke="#202A44"
            strokeOpacity="0.25"
            strokeWidth="2"
          />
          {[80, 180, 290, 410, 530, 650, 770, 890, 1010, 1120].map((cx, i) => {
            const colors = ['#F2CF7A', '#EF927E', '#8B78C6', '#4C9C98'];
            return (
              <g key={cx}>
                <circle cx={cx} cy={26 + (i % 2) * 8} r="7" fill={colors[i % colors.length]} />
                <circle
                  cx={cx}
                  cy={26 + (i % 2) * 8}
                  r="13"
                  fill={colors[i % colors.length]}
                  fillOpacity="0.22"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Top return & confetti controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              soundEngine.playClick();
              onBackToDashboard();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#202A44]/15 text-xs font-bold text-[#202A44] hover:bg-[#202A44]/5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Dashboard</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playBirthdayCelebration();
              launchConfetti();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F2CF7A] text-[#151D32] text-xs font-bold hover:opacity-90 cursor-pointer shadow-xs"
          >
            <PartyPopper className="w-4 h-4" />
            <span>Tebar Confetti Lagi</span>
          </button>
        </div>

        {/* Welcome Birthday Hero */}
        <section className="bg-white/95 border border-[#EF927E]/40 rounded-3xl p-6 sm:p-10 text-center shadow-[0_14px_40px_rgba(32,42,68,0.08)]">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8B78C6] mb-2">
            Secret Final World · Unlocked
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#202A44] font-display mb-3">
            {BIRTHDAY_CONFIG.headline}
          </h1>
          <p className="text-base text-[#777986] max-w-2xl mx-auto font-dialogue">
            {BIRTHDAY_CONFIG.subheadline}
          </p>
        </section>

        {/* Interactive Birthday Cake + Main Birthday Letter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Cake */}
          <section className="lg:col-span-5 bg-white border border-[#202A44]/12 rounded-3xl p-6 flex flex-col items-center justify-between text-center">
            <div>
              <h2 className="text-lg font-bold text-[#202A44] font-display">
                Interactive Birthday Cake
              </h2>
              <p className="text-xs text-[#777986] mt-0.5">
                Klik kue atau tombol di bawah untuk meniup lilin dan memotong kue.
              </p>
            </div>

            <button
              onClick={handleBlowOrLight}
              className="my-5 cursor-pointer focus:outline-none group"
              aria-label="Interactive birthday cake"
            >
              <svg width="240" height="210" viewBox="0 0 240 210" fill="none">
                {/* Plate */}
                <ellipse cx="120" cy="182" rx="92" ry="16" fill="#E2E8F0" stroke="#202A44" strokeWidth="2.2" />
                {/* Bottom Cake Layer */}
                <rect x="48" y="126" width="144" height="52" rx="12" fill="#F4D7DF" stroke="#202A44" strokeWidth="2.4" />
                <path d="M48 142 Q 72 154 96 142 Q 120 154 144 142 Q 168 154 192 142" fill="none" stroke="#EF927E" strokeWidth="5" strokeLinecap="round" />
                {/* Top Cake Layer */}
                <rect x="68" y="84" width="104" height="44" rx="10" fill="#DCD6F7" stroke="#202A44" strokeWidth="2.4" />
                <path d="M68 97 Q 94 108 120 97 Q 146 108 172 97" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />

                {/* Sliced piece visual if sliced */}
                {state.birthdayCakeSliced && (
                  <g transform="translate(172, 148)">
                    <path d="M0 24 L38 24 L30 0 L0 12 Z" fill="#F2CF7A" stroke="#202A44" strokeWidth="2" />
                    <circle cx="18" cy="8" r="3.5" fill="#EF927E" />
                  </g>
                )}

                {/* 3 Candles */}
                {[92, 120, 148].map((cx) => (
                  <g key={cx}>
                    <rect x={cx - 4} y="56" width="8" height="28" rx="3" fill="#F2CF7A" stroke="#202A44" strokeWidth="1.8" />
                    <line x1={cx} y1="50" x2={cx} y2="56" stroke="#202A44" strokeWidth="2" />
                    {state.birthdayCandleLit && (
                      <g className="animate-float-gentle">
                        <path
                          d={`M ${cx} 33 C ${cx + 6} 41 ${cx + 5} 49 ${cx} 50 C ${cx - 5} 49 ${cx - 6} 41 ${cx} 33 Z`}
                          fill="#F59E0B"
                        />
                        <circle cx={cx} cy="44" r="2.2" fill="#FEF3C7" />
                      </g>
                    )}
                  </g>
                ))}
              </svg>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
              <button
                onClick={handleBlowOrLight}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#202A44] text-white text-xs font-bold hover:bg-[#151D32] cursor-pointer whitespace-nowrap"
              >
                <Flame className="w-4 h-4 text-[#F2CF7A]" />
                <span>{state.birthdayCandleLit ? 'Tiup Lilin!' : 'Nyalakan Lilin'}</span>
              </button>
              <button
                onClick={handleCutCake}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EF927E] text-[#151D32] text-xs font-bold hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                <Cake className="w-4 h-4" />
                <span>{state.birthdayCakeSliced ? 'Kue Sudah Dipotong' : 'Potong Kue'}</span>
              </button>
            </div>
          </section>

          {/* Editable Birthday Letter */}
          <section className="lg:col-span-7 bg-white border border-[#202A44]/12 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#8B78C6] mb-2">
                Pesan Spesial Untuk Duta
              </div>
              <h2 className="text-2xl font-extrabold text-[#202A44] font-display mb-4">
                {BIRTHDAY_CONFIG.mainLetterTitle}
              </h2>
              <div className="space-y-3.5 text-sm sm:text-[15px] text-[#292B35] leading-relaxed font-dialogue">
                {BIRTHDAY_CONFIG.mainLetterParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#202A44]/10 text-sm font-bold text-[#202A44]">
              — {BIRTHDAY_CONFIG.signature}
            </div>
          </section>
        </div>

        {/* Interactive Gift Boxes */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#202A44] font-display">
              Kado Kejutan Untuk Duta
            </h2>
            <p className="text-xs text-[#777986]">
              Klik setiap kotak kado untuk membukanya.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BIRTHDAY_CONFIG.gifts.map((gift) => {
              const opened = state.openedBirthdayGifts.includes(gift.id);
              return (
                <div
                  key={gift.id}
                  className="bg-white border border-[#202A44]/12 rounded-2xl p-5 flex flex-col justify-between"
                >
                  {!opened ? (
                    <button
                      onClick={() => {
                        soundEngine.playAchievement();
                        onOpenGift(gift.id);
                        launchConfetti();
                        setBilaBubble(`Yeay! Duta membuka ${gift.label}: "${gift.title}"!`);
                      }}
                      className="w-full py-6 flex flex-col items-center justify-center gap-3 cursor-pointer group"
                    >
                      <div
                        className="w-20 h-20 rounded-2xl border-2 border-[#202A44] flex items-center justify-center relative transition-transform group-hover:-translate-y-1 shadow-sm"
                        style={{ backgroundColor: gift.boxColor }}
                      >
                        <div
                          className="absolute inset-y-0 w-3"
                          style={{ backgroundColor: gift.ribbonColor }}
                        />
                        <div
                          className="absolute inset-x-0 h-3"
                          style={{ backgroundColor: gift.ribbonColor }}
                        />
                        <Gift className="w-7 h-7 text-[#202A44] relative z-10 bg-white/80 rounded-lg p-1" />
                      </div>
                      <div className="text-sm font-extrabold text-[#202A44] font-display">
                        Buka {gift.label}
                      </div>
                      <span className="text-xs text-[#777986]">Klik untuk membuka</span>
                    </button>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#8B78C6]">
                          {gift.label} · Terbuka
                        </span>
                        <Sparkles className="w-4 h-4 text-[#F2CF7A]" />
                      </div>
                      <h3 className="text-lg font-extrabold text-[#202A44] font-display">
                        {gift.title}
                      </h3>
                      <p className="text-xs text-[#292B35] leading-relaxed font-dialogue">
                        “{gift.message}”
                      </p>
                      <div className="pt-2 border-t border-[#202A44]/10 text-[11px] font-bold text-[#2E6B4F]">
                        Kenang-kenangan: {gift.collectibleLabel}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Surprise Gallery / Memory Cards */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#202A44] font-display">
            Galeri Kenangan Petualangan
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {BIRTHDAY_CONFIG.galleryCards.map((card) => (
              <div
                key={card.id}
                className="bg-white border border-[#202A44]/12 rounded-2xl p-5 space-y-3"
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${card.accentColor}20` }}
                >
                  {renderGalleryMotif(card.motif, card.accentColor)}
                </div>
                <h3 className="text-sm font-extrabold text-[#202A44] font-display">
                  {card.title}
                </h3>
                <p className="text-xs text-[#777986] leading-relaxed">{card.caption}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bila Live Bubble + Final Note */}
        <div className="space-y-4">
          <DialogueBubble text={bilaBubble} mood="party" />

          <div className="bg-[#202A44] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-5">
            <div className="shrink-0">
              <BilaAvatar mood="party" size={72} />
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <div className="text-xs font-bold uppercase tracking-wider text-[#F2CF7A]">
                Pesan Terakhir Dari Bila
              </div>
              <p className="text-sm sm:text-base text-white/90 font-dialogue leading-relaxed">
                “{BIRTHDAY_CONFIG.finalBilaMessage}”
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
