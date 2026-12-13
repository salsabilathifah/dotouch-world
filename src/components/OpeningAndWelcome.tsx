import React, { useState } from 'react';
import { Play, RotateCcw, Settings, Sparkles } from 'lucide-react';
import { BilaAvatar, OpeningWorldIllustration } from './Illustrations';
import { ConfirmModal } from './SharedUI';
import { soundEngine } from '../systems/audio';

export const OpeningScreen: React.FC<{
  hasProgress: boolean;
  completedLevels: number;
  totalLevels: number;
  onStartPlay: () => void;
  onResetProgress: () => void;
  onOpenSettings: () => void;
}> = ({
  hasProgress,
  completedLevels,
  totalLevels,
  onStartPlay,
  onResetProgress,
  onOpenSettings,
}) => {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F5F2] bg-paper-grid flex flex-col items-center justify-center px-6 py-10 relative overflow-hidden">
      {/* Floating geometric corner accents */}
      <div className="absolute -top-24 -left-24 w-64 h-64 rounded-full bg-[#DCD6F7]/45 pointer-events-none animate-blob-drift" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#C6E8E8]/45 pointer-events-none animate-blob-drift" />

      {/* Top-right quiet settings shortcut */}
      <div className="absolute top-5 right-5 z-20">
        <button
          onClick={() => {
            soundEngine.playNavClick();
            onOpenSettings();
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/90 border border-[#202A44]/12 text-xs font-bold text-[#202A44] hover:bg-white hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap"
        >
          <Settings className="w-4 h-4 text-[#777986]" />
          <span>Pengaturan</span>
        </button>
      </div>

      <div className="relative z-10 max-w-xl w-full text-center flex flex-col items-center stagger-cards">
        <div className="mb-4 animate-float-gentle">
          <OpeningWorldIllustration />
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-[#202A44] tracking-tight font-display mb-2">
          DOTOUCH WORLD
        </h1>

        <p className="text-base sm:text-lg text-[#777986] font-dialogue max-w-md mx-auto mb-6 leading-relaxed">
          “A Little World Full of Unexpected Adventures.”
        </p>

        {/* Compact Bila intro greeting */}
        <div className="w-full max-w-md bg-white border border-[#202A44]/12 rounded-2xl px-4 py-3 mb-7 flex items-center gap-3 text-left shadow-xs">
          <div className="shrink-0 animate-breathe-zoom">
            <BilaAvatar mood="teasing" size={44} />
          </div>
          <p className="text-xs sm:text-sm text-[#292B35] font-dialogue leading-snug">
            <strong className="text-[#202A44]">Bila:</strong> “Aloooow, Duta! Siap taklukin 7 arena dan 140 level penuh kejutan?”
          </p>
        </div>

        {/* Stacked Arcade Action Buttons matching video workflow */}
        <div className="w-full max-w-xs flex flex-col gap-3">
          <button
            onClick={() => {
              soundEngine.playStart();
              onStartPlay();
            }}
            className="w-full inline-flex items-center justify-center gap-3 px-7 py-4 rounded-2xl bg-[#EF927E] text-[#151D32] font-extrabold text-base tracking-wide border-2 border-[#202A44] shadow-[0_6px_0_#202A44] hover:scale-[1.04] hover:-translate-y-0.5 active:scale-[0.96] active:translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap animate-breathe-zoom"
          >
            <Play className="w-5 h-5 fill-[#151D32]" />
            <span>{hasProgress ? 'LANJUTKAN BERMAIN' : 'MULAI BERMAIN'}</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playReset();
              setConfirmResetOpen(true);
            }}
            className="w-full inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#C6E8E8] text-[#202A44] font-extrabold text-sm tracking-wide border-2 border-[#202A44] shadow-[0_4px_0_#202A44] hover:bg-[#b5e0e0] hover:scale-[1.03] active:scale-[0.97] active:translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>RESET PROGRES</span>
          </button>
        </div>

        <p className="mt-7 text-xs font-semibold text-[#777986] tabular-nums">
          {hasProgress ? (
            <span className="inline-flex items-center gap-1.5 text-[#202A44]">
              <Sparkles className="w-3.5 h-3.5 text-[#8B78C6] animate-twinkle" />
              <span>
                Progres Duta: {completedLevels}/{totalLevels} Level Selesai
              </span>
            </span>
          ) : (
            <span>7 Arenas · 28 Mini-Games · 140 Playable Levels</span>
          )}
        </p>
      </div>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset seluruh progres Duta?"
        description="Semua level selesai, XP, Coins, Achievement, dan koleksi di Inventory akan kembali ke nol."
        confirmLabel="Ya, Reset Semuanya"
        cancelLabel="Batal"
        danger
        onConfirm={() => {
          setConfirmResetOpen(false);
          onResetProgress();
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
};
