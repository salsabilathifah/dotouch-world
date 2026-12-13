import React from 'react';
import { Heart, Clock, Award, RotateCcw, ArrowRight, CheckCircle2, XCircle, Sparkles, Coins, Star } from 'lucide-react';
import { BilaAvatar, BilaMood } from './Illustrations';
import { LevelSessionResult } from '../types/game';
import { SessionOutcomeSummary } from '../systems/progression';
import { ACHIEVEMENTS } from '../data/achievements';
import { soundEngine } from '../systems/audio';

export const HeartsIndicator: React.FC<{
  hearts: number;
  maxHearts?: number;
  justLost?: boolean;
}> = ({ hearts, maxHearts = 3, justLost = false }) => {
  return (
    <div className="flex items-center gap-1.5" aria-label={`Hearts: ${hearts} dari ${maxHearts}`}>
      {Array.from({ length: maxHearts }).map((_, idx) => {
        const active = idx < hearts;
        const losingThis = justLost && idx === hearts;
        return (
          <Heart
            key={idx}
            className={`w-5 h-5 transition-transform duration-200 ${
              active
                ? 'fill-[#DE737A] text-[#DE737A]'
                : losingThis
                  ? 'fill-[#DE737A]/30 text-[#DE737A]/50 animate-heart-loss'
                  : 'fill-transparent text-[#202A44]/25'
            }`}
          />
        );
      })}
      <span className="ml-1 text-xs font-bold tabular-nums text-[#202A44]">
        {hearts}/{maxHearts}
      </span>
    </div>
  );
};

export const ProgressBar: React.FC<{
  value: number;
  max: number;
  accentColor?: string;
  heightClass?: string;
  label?: string;
}> = ({ value, max, accentColor = '#202A44', heightClass = 'h-2.5', label }) => {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="w-full">
      {label && (
        <div className="flex items-center justify-between text-xs text-[#777986] mb-1.5">
          <span>{label}</span>
          <span className="font-semibold tabular-nums text-[#202A44]">{pct}%</span>
        </div>
      )}
      <div className={`w-full ${heightClass} bg-[#202A44]/10 rounded-full overflow-hidden`}>
        <div
          className="h-full rounded-full transition-all duration-300 ease-out"
          style={{ width: `${pct}%`, backgroundColor: accentColor }}
        />
      </div>
    </div>
  );
};

export const DialogueBubble: React.FC<{
  text: string;
  mood?: BilaMood;
  speaker?: string;
  className?: string;
}> = ({ text, mood = 'happy', speaker = 'Bila', className = '' }) => {
  return (
    <div
      className={`flex items-start gap-3.5 bg-white border border-[#202A44]/12 rounded-2xl p-4 shadow-[0_4px_16px_rgba(32,42,68,0.05)] ${className}`}
    >
      <div className="shrink-0">
        <BilaAvatar mood={mood} size={48} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold uppercase tracking-wider text-[#8B78C6] mb-0.5 font-display">
          {speaker}
        </div>
        <p className="text-[15px] leading-relaxed text-[#292B35] font-dialogue">
          “{text}”
        </p>
      </div>
    </div>
  );
};

export const TimerDisplay: React.FC<{ secondsLeft: number }> = ({ secondsLeft }) => {
  const isUrgent = secondsLeft <= 10;
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${secs}s`;

  return (
    <div
      className={`inline-flex items-center gap-1.5 text-sm font-bold tabular-nums px-2.5 py-1 rounded-lg border ${
        isUrgent
          ? 'bg-[#DE737A]/15 border-[#DE737A]/40 text-[#B91C1C]'
          : 'bg-white border-[#202A44]/12 text-[#202A44]'
      }`}
    >
      <Clock className="w-4 h-4" />
      <span>{formatted}</span>
    </div>
  );
};

export const ResultModal: React.FC<{
  result: LevelSessionResult;
  outcome: SessionOutcomeSummary;
  bilaMessage: string;
  hasNextLevel: boolean;
  onContinue: () => void;
  onRetry: () => void;
  onBackToGame: () => void;
  onReturnToArena: () => void;
}> = ({
  result,
  outcome,
  bilaMessage,
  hasNextLevel,
  onContinue,
  onRetry,
  onBackToGame,
  onReturnToArena,
}) => {
  const unlockedAchObjects = ACHIEVEMENTS.filter((a) =>
    outcome.newlyUnlockedAchievements.includes(a.id)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#151D32]/65 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-[#F7F5F2] border-2 border-[#202A44]/20 rounded-2xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto animate-pop-in">
        <div className="flex items-center gap-3 mb-4">
          {result.won ? (
            <div className="w-11 h-11 rounded-xl bg-[#65A887]/20 text-[#2E6B4F] flex items-center justify-center shrink-0 animate-celebrate">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          ) : (
            <div className="w-11 h-11 rounded-xl bg-[#DE737A]/20 text-[#9B2C35] flex items-center justify-center shrink-0 animate-wobble-sad">
              <XCircle className="w-6 h-6" />
            </div>
          )}
          <div>
            <p className="text-xs font-semibold text-[#777986] uppercase tracking-wider">
              Level {result.level} Result
            </p>
            <h3 className="text-xl font-bold text-[#202A44] font-display">
              {result.won ? 'Level Selesai, Duta!' : 'Sesi Berakhir'}
            </h3>
          </div>
        </div>

        <DialogueBubble
          text={bilaMessage}
          mood={result.won ? 'proud' : 'teasing'}
          className="mb-5"
        />

        {/* Stats summary grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
          <div className="bg-white border border-[#202A44]/10 rounded-xl p-3">
            <div className="text-xs text-[#777986]">Skor</div>
            <div className="text-lg font-bold text-[#202A44] tabular-nums">{result.score}</div>
          </div>
          <div className="bg-white border border-[#202A44]/10 rounded-xl p-3">
            <div className="text-xs text-[#777986]">Hearts Tersisa</div>
            <div className="mt-1">
              <HeartsIndicator hearts={result.remainingHearts} />
            </div>
          </div>
          <div className="bg-white border border-[#202A44]/10 rounded-xl p-3 col-span-2 sm:col-span-1">
            <div className="text-xs text-[#777986]">Akurasi</div>
            <div className="text-sm font-bold text-[#202A44] tabular-nums mt-0.5">
              {result.correctCount} benar · {result.incorrectCount} salah
            </div>
          </div>
        </div>

        {/* Rewards earned */}
        {result.won && (
          <div className="bg-white border border-[#202A44]/12 rounded-xl p-4 mb-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#777986]">
                Hadiah Didapat
              </span>
              {!outcome.isFirstTimeClear && (
                <span className="text-xs text-[#777986]">Mode Latihan Ulang</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2 text-[#202A44] font-bold tabular-nums">
                <Star className="w-5 h-5 text-[#8B78C6] fill-[#DCD6F7]" />
                <span>+{outcome.xpEarned} XP</span>
              </div>
              <div className="flex items-center gap-2 text-[#202A44] font-bold tabular-nums">
                <Coins className="w-5 h-5 text-[#D49A2A] fill-[#F2CF7A]" />
                <span>+{outcome.coinsEarned} Coins</span>
              </div>
            </div>
            {outcome.newlyUnlockedNextLevel && (
              <p className="mt-2.5 text-xs font-semibold text-[#2E6B4F]">
                Level {outcome.newlyUnlockedNextLevel} kini telah terbuka!
              </p>
            )}
            {outcome.newlyCompletedArena && (
              <p className="mt-1.5 text-xs font-bold text-[#8B78C6]">
                Seluruh arena selesai! Lencana baru ditambahkan ke Inventory.
              </p>
            )}
          </div>
        )}

        {/* Newly unlocked achievements */}
        {unlockedAchObjects.length > 0 && (
          <div className="bg-[#DCD6F7]/45 border border-[#8B78C6]/40 rounded-xl p-4 mb-5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#202A44] uppercase tracking-wider mb-2">
              <Award className="w-4 h-4 text-[#8B78C6]" />
              <span>Achievement Terbuka!</span>
            </div>
            <div className="space-y-2">
              {unlockedAchObjects.map((ach) => (
                <div key={ach.id} className="flex items-center justify-between text-sm">
                  <span className="font-bold text-[#202A44]">{ach.name}</span>
                  <span className="text-xs text-[#202A44]/80 tabular-nums">
                    +{ach.rewardXP} XP · +{ach.rewardCoins} Coins
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          {result.won && hasNextLevel && (
            <button
              onClick={() => {
                soundEngine.playStart();
                onContinue();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#202A44] text-white font-semibold text-sm hover:bg-[#151D32] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Lanjut Level Berikutnya</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => {
              soundEngine.playReset();
              onRetry();
            }}
            className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap ${
              !result.won || !hasNextLevel
                ? 'flex-1 bg-[#202A44] text-white hover:bg-[#151D32]'
                : 'bg-white border border-[#202A44]/15 text-[#202A44] hover:bg-[#202A44]/5'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>{result.won ? 'Main Lagi' : 'Coba Lagi'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 mt-4 pt-3 border-t border-[#202A44]/10 text-xs font-semibold">
          <button
            onClick={() => {
              soundEngine.playNavClick();
              onBackToGame();
            }}
            className="text-[#777986] hover:text-[#202A44] transition-colors cursor-pointer"
          >
            ← Pilih Level Mini-Game
          </button>
          <button
            onClick={() => {
              soundEngine.playNavClick();
              onReturnToArena();
            }}
            className="text-[#777986] hover:text-[#202A44] transition-colors cursor-pointer"
          >
            Kembali ke Arena
          </button>
        </div>
      </div>
    </div>
  );
};

export const ConfirmModal: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Batal',
  danger = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#151D32]/65 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#F7F5F2] border border-[#202A44]/15 rounded-2xl p-6 shadow-2xl animate-pop-in">
        <h3 className="text-lg font-bold text-[#202A44] mb-2 font-display">{title}</h3>
        <p className="text-sm text-[#777986] leading-relaxed mb-6">{description}</p>
        <div className="flex items-center justify-end gap-3">
          <button
            onClick={() => {
              soundEngine.playNavClick();
              onCancel();
            }}
            className="px-4 py-2 rounded-xl border border-[#202A44]/15 bg-white text-sm font-semibold text-[#202A44] hover:bg-[#202A44]/5 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            onClick={() => {
              if (danger) soundEngine.playReset();
              else soundEngine.playStart();
              onConfirm();
            }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer ${
              danger ? 'bg-[#B91C1C] hover:bg-[#991B1B]' : 'bg-[#202A44] hover:bg-[#151D32]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const ToastNotification: React.FC<{
  message: string | null;
  type?: 'info' | 'achievement' | 'success';
  onDismiss: () => void;
}> = ({ message, type = 'info', onDismiss }) => {
  if (!message) return null;
  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-40 max-w-sm bg-[#202A44] text-white px-4 py-3 rounded-xl shadow-lg border border-white/10 flex items-center gap-3 animate-notif-in">
      {type === 'achievement' ? (
        <Sparkles className="w-5 h-5 text-[#F2CF7A] shrink-0" />
      ) : (
        <Award className="w-5 h-5 text-[#C6E8E8] shrink-0" />
      )}
      <p className="text-sm font-medium flex-1">{message}</p>
      <button
        onClick={() => {
          soundEngine.playNavClick();
          onDismiss();
        }}
        className="text-xs text-white/70 hover:text-white cursor-pointer shrink-0"
        aria-label="Tutup notifikasi"
      >
        Tutup
      </button>
    </div>
  );
};
