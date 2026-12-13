import React from 'react';
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  Compass,
  Gamepad2,
  Lock,
  MapPin,
  Palette,
  Play,
  Puzzle,
  Search,
  Shield,
  Sparkles,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { ARENA_MAP, MINI_GAME_MAP } from '../data/arenas';
import {
  getArenaCompletedLevelsCount,
  getArenaTotalLevelsCount,
  getLevelKey,
  getMiniGameCompletedCount,
  isArenaCompleted,
  isLevelCompleted,
  isLevelUnlocked,
  isMiniGameCompleted,
} from '../systems/progression';
import { ArenaId, DifficultyLabel, MiniGameId, SavedGameState } from '../types/game';
import { ArenaEmblem, BilaAvatar } from './Illustrations';
import { HeartsIndicator, ProgressBar } from './SharedUI';
import { soundEngine } from '../systems/audio';

const LEVEL_DIFFICULTIES: DifficultyLabel[] = ['Easy', 'Normal', 'Medium', 'Hard', 'Expert'];

const getMiniGameIcon = (gameId: MiniGameId) => {
  switch (gameId) {
    case 'memory-match':
    case 'united-memory':
      return <Brain className="w-7 h-7" />;
    case 'logic-puzzle':
    case 'pattern-detective':
      return <Puzzle className="w-7 h-7" />;
    case 'number-challenge':
    case 'resource-manager':
      return <Compass className="w-7 h-7" />;
    case 'speed-tap':
    case 'reaction-test':
    case 'catch-dodge':
    case 'color-switch':
      return <Zap className="w-7 h-7" />;
    case 'riddle-room':
    case 'word-detective':
    case 'hidden-clues':
    case 'escape-code':
      return <Search className="w-7 h-7" />;
    case 'bubble-pop':
    case 'brick-breaker':
    case 'endless-runner':
    case 'flappy-challenge':
      return <Gamepad2 className="w-7 h-7" />;
    case 'tic-tac-toe':
    case 'tower-builder':
    case 'tactical-choice':
      return <Shield className="w-7 h-7" />;
    case 'color-match':
    case 'drawing-challenge':
    case 'shape-puzzle':
    case 'story-builder':
      return <Palette className="w-7 h-7" />;
    case 'united-trivia':
    case 'guess-player':
      return <Trophy className="w-7 h-7" />;
    case 'penalty-master':
      return <Target className="w-7 h-7" />;
  }
};

export const ArenaView: React.FC<{
  arenaId: ArenaId;
  state: SavedGameState;
  onBackToMap: () => void;
  onSelectMiniGame: (gameId: MiniGameId) => void;
}> = ({ arenaId, state, onBackToMap, onSelectMiniGame }) => {
  const arena = ARENA_MAP[arenaId];
  const doneLevels = getArenaCompletedLevelsCount(state, arenaId);
  const totalLevels = getArenaTotalLevelsCount(arenaId);
  const arenaCompleted = isArenaCompleted(state, arenaId);

  return (
    <div
      className="min-h-[calc(100vh-3.5rem)] py-6 px-4 sm:px-6 transition-colors"
      style={{ backgroundColor: arena.theme.bg }}
    >
      <div className="max-w-4xl mx-auto space-y-6 animate-enter-up">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => {
              soundEngine.playNavClick();
              onBackToMap();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#202A44]/15 text-xs font-bold text-[#202A44] hover:bg-[#202A44]/5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Pilih Arena</span>
          </button>

          <div className="text-xs font-bold text-[#202A44] tabular-nums">
            {arenaCompleted ? `Arena Selesai · ${arena.badgeName}` : `Progres: ${doneLevels}/${totalLevels} Level`}
          </div>
        </div>

        {/* Center Video-Style Hub Header */}
        <div className="text-center space-y-2 pt-1">
          <div className="inline-flex items-center justify-center gap-3">
            <div className="animate-float-gentle">
              <ArenaEmblem arenaId={arena.id} size={48} />
            </div>
            <div className="text-left">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#777986]">
                Arena {arena.order} · {arena.themeLabel}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202A44] font-display">
                {arena.title}
              </h1>
            </div>
          </div>

          <div className="inline-flex items-center justify-center gap-2.5 bg-white/85 border border-[#202A44]/12 rounded-2xl px-4 py-2.5 max-w-xl mx-auto animate-pop-in">
            <BilaAvatar mood={arenaId === 'mystery-room' ? 'detective' : 'teasing'} size={34} />
            <p className="text-xs sm:text-sm text-[#292B35] font-dialogue text-left">
              “{arena.entranceDialogue}”
            </p>
          </div>
        </div>

        {/* 2x2 Mini-Game Hub Grid matching video 00:11 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 stagger-cards">
          {arena.miniGames.map((gameId) => {
            const game = MINI_GAME_MAP[gameId];
            const completedCount = getMiniGameCompletedCount(state, gameId);
            const gameDone = isMiniGameCompleted(state, gameId);

            return (
              <div
                key={game.id}
                onClick={() => {
                  soundEngine.playToggle();
                  onSelectMiniGame(game.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    soundEngine.playToggle();
                    onSelectMiniGame(game.id);
                  }
                }}
                className="group bg-white border-2 border-[#202A44] rounded-3xl p-5 shadow-[0_5px_0_#202A44] hover:scale-[1.03] hover:-translate-y-1 active:scale-[0.97] active:translate-y-0.5 transition-all duration-200 cursor-pointer flex items-center gap-4"
              >
                {/* Left Mini-Game Illustration Emblem */}
                <div
                  className="w-16 h-16 rounded-2xl border-2 border-[#202A44] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3"
                  style={{
                    backgroundColor: arena.theme.surface,
                    color: '#202A44',
                  }}
                >
                  {getMiniGameIcon(game.id)}
                </div>

                {/* Right Title + Description + Play Button */}
                <div className="min-w-0 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-extrabold text-[#202A44] font-display truncate">
                        {game.title}
                      </h2>
                      {gameDone ? (
                        <CheckCircle2 className="w-4 h-4 text-[#65A887] shrink-0" />
                      ) : (
                        <span className="text-xs font-bold text-[#777986] tabular-nums shrink-0">
                          {completedCount}/5
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#777986] line-clamp-2 leading-snug mt-0.5">
                      {game.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex-1">
                      <ProgressBar
                        value={completedCount}
                        max={5}
                        accentColor={arena.theme.accent}
                        heightClass="h-1.5"
                      />
                    </div>
                    <span
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-extrabold border border-[#202A44] shrink-0 group-hover:opacity-90"
                      style={{
                        backgroundColor: arena.theme.accent,
                        color: arena.theme.textOnAccent,
                      }}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{gameDone ? 'Replay' : 'Play'}</span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const MiniGameLevelSelect: React.FC<{
  gameId: MiniGameId;
  state: SavedGameState;
  onBackToArena: (arenaId: ArenaId) => void;
  onPlayLevel: (level: 1 | 2 | 3 | 4 | 5) => void;
}> = ({ gameId, state, onBackToArena, onPlayLevel }) => {
  const game = MINI_GAME_MAP[gameId];
  const arena = ARENA_MAP[game.arenaId];
  const completedCount = getMiniGameCompletedCount(state, gameId);

  // Determine the next active uncompleted level to highlight with pin
  const activeNextLevel = ([1, 2, 3, 4, 5] as const).find(
    (lvl) => isLevelUnlocked(state, gameId, lvl) && !isLevelCompleted(state, gameId, lvl)
  );

  return (
    <div
      className="min-h-[calc(100vh-3.5rem)] py-6 px-4 sm:px-6"
      style={{ backgroundColor: arena.theme.bg }}
    >
      <div className="max-w-4xl mx-auto space-y-6 animate-enter-up">
        {/* Top Row */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => {
              soundEngine.playNavClick();
              onBackToArena(arena.id);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#202A44]/15 text-xs font-bold text-[#202A44] hover:bg-[#202A44]/5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{arena.title}</span>
          </button>

          <span className="text-xs font-bold text-[#202A44] tabular-nums">
            {completedCount}/5 Level Selesai
          </span>
        </div>

        {/* Center Level Map Title Box matching video 00:15 */}
        <div className="bg-white border-2 border-[#202A44] rounded-3xl p-6 shadow-[0_5px_0_#202A44] text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#8B78C6]">
            {arena.title} · Level Map
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202A44] font-display">
            {game.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#777986] max-w-xl mx-auto leading-relaxed">
            {game.howToPlay}
          </p>
        </div>

        {/* Visual Level Map Grid (5 Tiles with Pin & Lock icons like video 00:15) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 stagger-cards">
          {([1, 2, 3, 4, 5] as const).map((lvl) => {
            const unlocked = isLevelUnlocked(state, gameId, lvl);
            const completed = isLevelCompleted(state, gameId, lvl);
            const isActiveTarget = activeNextLevel === lvl;
            const record = state.completedLevels[getLevelKey(gameId, lvl)];
            const diffLabel = LEVEL_DIFFICULTIES[lvl - 1];

            return (
              <button
                key={lvl}
                disabled={!unlocked}
                onClick={() => {
                  if (!unlocked) return;
                  soundEngine.playStart();
                  onPlayLevel(lvl);
                }}
                className={`group relative rounded-3xl border-2 p-4 flex flex-col items-center justify-between text-center min-h-[195px] transition-all duration-200 ${
                  isActiveTarget
                    ? 'bg-[#FCE4DC] border-[#EF927E] shadow-[0_5px_0_#EF927E] hover:scale-[1.04] hover:-translate-y-1 active:scale-[0.96] cursor-pointer'
                    : completed
                      ? 'bg-[#65A887]/15 border-[#2E6B4F] shadow-[0_4px_0_#2E6B4F] hover:scale-[1.03] hover:-translate-y-1 active:scale-[0.97] cursor-pointer'
                      : unlocked
                        ? 'bg-white border-[#202A44] shadow-[0_4px_0_#202A44] hover:scale-[1.03] hover:-translate-y-1 active:scale-[0.97] cursor-pointer'
                        : 'bg-white/60 border-[#202A44]/20 opacity-65 cursor-not-allowed'
                }`}
              >
                {/* Top Status Icon */}
                <div className="w-full flex items-center justify-between text-[11px] font-bold">
                  <span className="text-[#777986]">{diffLabel}</span>
                  {isActiveTarget ? (
                    <MapPin className="w-4 h-4 text-[#B91C1C] fill-[#EF927E] animate-bounce" />
                  ) : completed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#2E6B4F]" />
                  ) : !unlocked ? (
                    <Lock className="w-4 h-4 text-[#777986]" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-[#8B78C6] animate-twinkle" />
                  )}
                </div>

                {/* Center Big Number / Lock */}
                <div className="my-2">
                  {unlocked ? (
                    <div
                      className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center text-xl font-extrabold font-display tabular-nums transition-transform duration-200 group-hover:scale-110 ${
                        isActiveTarget
                          ? 'bg-[#EF927E] text-[#151D32] border-2 border-[#202A44] animate-breathe-zoom'
                          : completed
                            ? 'bg-[#2E6B4F] text-white'
                            : 'bg-[#202A44] text-white'
                      }`}
                    >
                      {lvl}
                    </div>
                  ) : (
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-[#202A44]/10 text-[#777986] flex items-center justify-center">
                      <Lock className="w-5 h-5" />
                    </div>
                  )}
                  <div className="mt-2 text-xs font-extrabold text-[#202A44] font-display line-clamp-2">
                    {game.levelTitles[lvl - 1]}
                  </div>
                </div>

                {/* Bottom Action or Record */}
                <div className="w-full pt-2 border-t border-[#202A44]/10">
                  {!unlocked ? (
                    <span className="text-[11px] font-semibold text-[#777986]">
                      Terkunci
                    </span>
                  ) : completed && record ? (
                    <div className="flex flex-col items-center gap-1">
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#202A44] tabular-nums">
                        <Star className="w-3 h-3 text-[#8B78C6] fill-[#DCD6F7]" />
                        <span>{record.bestScore}</span>
                      </div>
                      <HeartsIndicator hearts={record.bestHearts} />
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#202A44]">
                      <Play className="w-3 h-3 fill-current" />
                      <span>{isActiveTarget ? 'Mulai' : 'Main'}</span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected level details guide below grid */}
        {activeNextLevel && (
          <div className="bg-white/90 border border-[#202A44]/12 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#8B78C6]">
                Target Berikutnya · Level {activeNextLevel}
              </div>
              <div className="text-sm font-bold text-[#202A44]">
                {game.levelTitles[activeNextLevel - 1]} — {game.levelDescriptions[activeNextLevel - 1]}
              </div>
            </div>
            <button
              onClick={() => {
                soundEngine.playStart();
                onPlayLevel(activeNextLevel);
              }}
              className="px-5 py-2.5 rounded-xl bg-[#202A44] text-white text-xs font-bold hover:bg-[#151D32] cursor-pointer shrink-0 whitespace-nowrap"
            >
              Mulai Level {activeNextLevel} →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
