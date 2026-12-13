import React, { useMemo } from 'react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { ARENAS, MINI_GAME_MAP } from '../data/arenas';
import { pickBilaDialogue } from '../data/dialogue';
import {
  getArenaCompletedLevelsCount,
  getArenaTotalLevelsCount,
  getCurrentMainQuest,
  getTotalCompletedLevels,
  isArenaCompleted,
  TOTAL_LEVELS,
} from '../systems/progression';
import { ArenaId, MiniGameId, SavedGameState, ViewRoute } from '../types/game';
import { ArenaEmblem, BilaAvatar } from './Illustrations';
import { ProgressBar } from './SharedUI';
import { soundEngine } from '../systems/audio';

interface ArenaPickerProps {
  state: SavedGameState;
  onNavigate: (route: ViewRoute) => void;
  onSelectArena: (arenaId: ArenaId) => void;
  onPlayLevel: (arenaId: ArenaId, gameId: MiniGameId, level: 1 | 2 | 3 | 4 | 5) => void;
}

export const MainDashboard: React.FC<ArenaPickerProps> = ({
  state,
  onNavigate,
  onSelectArena,
  onPlayLevel,
}) => {
  const completedLevels = getTotalCompletedLevels(state);
  const mainQuest = getCurrentMainQuest(state);
  const greeting = useMemo(() => pickBilaDialogue('welcomeBack'), []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-enter-up">
      {/* Compact Video-Style Centered Heading + Bila Speech */}
      <div className="text-center space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#8B78C6]">
          Progres Dunia: {completedLevels}/{TOTAL_LEVELS} Level
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#202A44] font-display">
          Pilih Arena Petualangan
        </h1>
        <div className="inline-flex items-center justify-center gap-2.5 pt-1 max-w-xl mx-auto">
          <div className="animate-float-gentle shrink-0">
            <BilaAvatar mood="happy" size={34} />
          </div>
          <p className="text-sm text-[#777986] font-dialogue text-left">
            “{greeting}”
          </p>
        </div>
      </div>

      {/* Tactile Category Grid inspired by video's "Pilih Mata Pelajaran" */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 stagger-cards">
        {ARENAS.map((arena) => {
          const done = getArenaCompletedLevelsCount(state, arena.id);
          const total = getArenaTotalLevelsCount(arena.id);
          const completed = isArenaCompleted(state, arena.id);

          return (
            <button
              key={arena.id}
              onClick={() => {
                soundEngine.playToggle();
                onSelectArena(arena.id);
              }}
              style={{ backgroundColor: arena.theme.bg, borderColor: '#202A44' }}
              className="group text-left rounded-3xl border-2 p-5 shadow-[0_5px_0_#202A44] hover:scale-[1.03] hover:-translate-y-1 active:scale-[0.97] active:translate-y-0.5 transition-all duration-200 cursor-pointer flex items-center gap-4"
            >
              <div className="shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3">
                <ArenaEmblem arenaId={arena.id} size={56} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#777986]">
                    Arena {arena.order}
                  </span>
                  {completed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B4F]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#65A887]" />
                      <span>Selesai</span>
                    </span>
                  ) : (
                    <span className="text-xs font-extrabold text-[#202A44] tabular-nums">
                      {done}/{total}
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-extrabold text-[#202A44] font-display leading-tight group-hover:underline truncate">
                  {arena.title}
                </h2>
                <p className="text-xs text-[#292B35]/75 truncate mb-2.5">
                  {arena.themeLabel}
                </p>

                <ProgressBar
                  value={done}
                  max={total}
                  accentColor={arena.theme.accent}
                  heightClass="h-1.5"
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Slim Quick-Resume Main Quest Strip below the Arena Grid */}
      <div className="bg-white border border-[#202A44]/15 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-enter-up">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#8B78C6]">
            Quest Selanjutnya
          </div>
          <div className="text-sm sm:text-base font-extrabold text-[#202A44] font-display">
            {mainQuest.allCompleted
              ? 'Semua 7 Arena Selesai — Ruang Rahasia Terbuka!'
              : `${MINI_GAME_MAP[mainQuest.gameId].title} · Level ${mainQuest.level}`}
          </div>
          <p className="text-xs text-[#777986] truncate">{mainQuest.title}</p>
        </div>

        {mainQuest.allCompleted && state.birthdayUnlocked ? (
          <button
            onClick={() => {
              soundEngine.playBirthdayCelebration();
              onNavigate('birthday-room');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EF927E] text-[#151D32] border-2 border-[#202A44] font-extrabold text-xs hover:scale-105 active:scale-95 transition-transform cursor-pointer shrink-0 whitespace-nowrap animate-breathe-zoom"
          >
            <Sparkles className="w-4 h-4" />
            <span>Buka Birthday Room</span>
          </button>
        ) : (
          <button
            onClick={() => {
              soundEngine.playStart();
              onPlayLevel(mainQuest.arenaId, mainQuest.gameId, mainQuest.level);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#202A44] text-white font-bold text-xs hover:bg-[#151D32] hover:scale-105 active:scale-95 transition-transform cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span>Lanjutkan Langsung</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

// Preserve WorldMapView export if accessed via secondary navigation
export const WorldMapView: React.FC<{
  state: SavedGameState;
  onSelectArena: (arenaId: ArenaId) => void;
  onOpenBirthday?: () => void;
}> = ({ state, onSelectArena, onOpenBirthday }) => {
  return (
    <MainDashboard
      state={state}
      onNavigate={() => onOpenBirthday?.()}
      onSelectArena={onSelectArena}
      onPlayLevel={(arenaId) => onSelectArena(arenaId)}
    />
  );
};
