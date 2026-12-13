import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Coins,
  Compass,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Music,
} from 'lucide-react';
import { ACHIEVEMENTS, COLLECTIBLE_ITEMS, SIDE_QUESTS } from '../data/achievements';
import { ARENAS, ARENA_MAP, MINI_GAMES } from '../data/arenas';
import {
  getCurrentMainQuest,
  getMiniGameCompletedCount,
  getSideQuestProgress,
  isArenaCompleted,
} from '../systems/progression';
import { ArenaId, GameSettings, MiniGameId, SavedGameState } from '../types/game';
import { ArenaEmblem } from './Illustrations';
import { ConfirmModal, ProgressBar } from './SharedUI';
import { soundEngine } from '../systems/audio';

export const QuestsView: React.FC<{
  state: SavedGameState;
  onPlayLevel: (arenaId: ArenaId, gameId: MiniGameId, level: 1 | 2 | 3 | 4 | 5) => void;
  onClaimSideQuest: (questId: string) => void;
  onSelectMiniGame: (gameId: MiniGameId) => void;
}> = ({ state, onPlayLevel, onClaimSideQuest, onSelectMiniGame }) => {
  const mainQuest = getCurrentMainQuest(state);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-enter-up">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#8B78C6] mb-1">
          Misi Petualangan Duta
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202A44] font-display">
          Quests & Exploration
        </h1>
      </div>

      {/* Main Quest Card */}
      <section className="bg-[#202A44] text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 animate-pop-in">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F2CF7A]">
            <Compass className="w-4 h-4 animate-spin-slow" />
            <span>Main Quest</span>
          </div>
          <h2 className="text-2xl font-bold font-display">{mainQuest.title}</h2>
          <p className="text-sm text-white/80">{mainQuest.description}</p>
        </div>

        {!mainQuest.allCompleted && (
          <button
            onClick={() => {
              soundEngine.playStart();
              onPlayLevel(mainQuest.arenaId, mainQuest.gameId, mainQuest.level);
            }}
            className="px-6 py-3.5 rounded-xl bg-[#F2CF7A] text-[#151D32] font-bold text-sm hover:bg-[#e5bf62] hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0 whitespace-nowrap"
          >
            Lanjutkan Main Quest →
          </button>
        )}
      </section>

      {/* Side Quests */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[#202A44] font-display">Side Quests</h2>
          <p className="text-sm text-[#777986]">
            Tantangan opsional berhadiah XP & Coins tambahan tanpa menghalangi progres utama.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-cards">
          {SIDE_QUESTS.map((quest) => {
            const progress = getSideQuestProgress(state, quest);
            const ready = progress >= quest.target;
            const claimed = state.claimedSideQuests.includes(quest.id);

            return (
              <div
                key={quest.id}
                className="bg-white border border-[#202A44]/12 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:scale-[1.015] transition-transform duration-200"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="text-base font-bold text-[#202A44] font-display">
                      {quest.title}
                    </h3>
                    <span className="text-xs font-bold text-[#8B78C6] tabular-nums shrink-0">
                      +{quest.rewardXP} XP · +{quest.rewardCoins} Coins
                    </span>
                  </div>
                  <p className="text-xs text-[#777986] leading-relaxed mb-3">
                    {quest.description}
                  </p>
                  <ProgressBar
                    value={progress}
                    max={quest.target}
                    accentColor={claimed ? '#65A887' : '#8B78C6'}
                    label={`Progres: ${progress}/${quest.target}`}
                  />
                </div>

                <div className="flex justify-end">
                  {claimed ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E6B4F]">
                      <CheckCircle2 className="w-4 h-4 text-[#65A887]" />
                      <span>Hadiah Diklaim</span>
                    </span>
                  ) : ready ? (
                    <button
                      onClick={() => {
                        soundEngine.playCoin();
                        onClaimSideQuest(quest.id);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#65A887] text-white text-xs font-bold hover:opacity-90 hover:scale-105 active:scale-95 transition-transform cursor-pointer animate-breathe-zoom"
                    >
                      Klaim Hadiah
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#777986]">Sedang Berjalan</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Free Exploration */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[#202A44] font-display">Free Exploration</h2>
          <p className="text-sm text-[#777986]">
            Putar ulang mini-game mana saja secara bebas tanpa terikat urutan Main Quest.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 stagger-cards">
          {MINI_GAMES.map((game) => {
            const done = getMiniGameCompletedCount(state, game.id);
            const arena = ARENA_MAP[game.arenaId];
            return (
              <button
                key={game.id}
                onClick={() => {
                  soundEngine.playToggle();
                  onSelectMiniGame(game.id);
                }}
                className="text-left bg-white border border-[#202A44]/10 rounded-xl p-4 hover:border-[#202A44]/35 hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#777986] mb-1">
                  <span>{arena.title}</span>
                  <span className="tabular-nums text-[#202A44]">{done}/5</span>
                </div>
                <div className="text-sm font-bold text-[#202A44] flex items-center justify-between">
                  <span>{game.title}</span>
                  <Play className="w-3.5 h-3.5 text-[#777986]" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const AchievementsView: React.FC<{ state: SavedGameState }> = ({ state }) => {
  const unlockedCount = state.unlockedAchievements.length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-enter-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#8B78C6] mb-1">
            Pencapaian Duta
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202A44] font-display">
            Achievements
          </h1>
          <p className="text-sm text-[#777986] mt-1">
            {unlockedCount} dari {ACHIEVEMENTS.length} pencapaian telah terbuka.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-cards">
        {ACHIEVEMENTS.map((ach) => {
          const unlocked = state.unlockedAchievements.includes(ach.id);
          const hideSecret = ach.secret && !unlocked;

          return (
            <div
              key={ach.id}
              className={`rounded-2xl border p-5 transition-all duration-200 hover:scale-[1.02] ${
                unlocked
                  ? 'bg-white border-[#65A887]/45 shadow-xs'
                  : 'bg-white/60 border-[#202A44]/10 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                    unlocked ? 'bg-[#65A887]/20 text-[#2E6B4F]' : 'bg-[#202A44]/8 text-[#777986]'
                  }`}
                >
                  {unlocked ? <Award className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                </div>
                <span className="text-xs font-bold tabular-nums text-[#8B78C6]">
                  +{ach.rewardXP} XP · +{ach.rewardCoins} Coins
                </span>
              </div>

              <h3 className="text-base font-bold text-[#202A44] font-display mb-1">
                {hideSecret ? 'Secret Achievement' : ach.name}
              </h3>
              <p className="text-xs text-[#777986] leading-relaxed mb-3">
                {hideSecret
                  ? 'Selesaikan seluruh tujuh arena utama untuk membuka rahasia ini.'
                  : ach.description}
              </p>

              <div className="pt-2.5 border-t border-[#202A44]/8 flex items-center justify-between text-[11px] font-semibold">
                <span className="text-[#777986]">
                  {hideSecret ? 'Syarat: ???' : ach.unlockConditionLabel}
                </span>
                <span className={unlocked ? 'text-[#2E6B4F]' : 'text-[#777986]'}>
                  {unlocked ? 'Terbuka' : 'Terkunci'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const InventoryView: React.FC<{ state: SavedGameState }> = ({ state }) => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-enter-up">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#8B78C6] mb-1">
          Koleksi Duta
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202A44] font-display">
          Inventory
        </h1>
        <p className="text-sm text-[#777986] mt-1">
          Lencana arena, artefak khusus, dan item koleksi yang Duta dapatkan selama berpetualang.
        </p>
      </div>

      {/* Arena Badges */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#202A44] font-display">Arena Badges</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger-cards">
          {ARENAS.map((arena) => {
            const owned = isArenaCompleted(state, arena.id);
            return (
              <div
                key={arena.id}
                className={`rounded-2xl border p-4 flex items-center gap-3.5 transition-transform duration-200 hover:scale-[1.03] ${
                  owned ? 'bg-white border-[#202A44]/15' : 'bg-white/45 border-[#202A44]/8 opacity-55'
                }`}
              >
                <ArenaEmblem arenaId={arena.id} size={44} />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#202A44] truncate">
                    {arena.badgeName}
                  </div>
                  <div className="text-xs text-[#777986]">
                    {owned ? 'Dimiliki' : `Tamatkan ${arena.title}`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Collectibles & Special Rewards */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#202A44] font-display">
          Collectibles, Special Rewards & Decor
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-cards">
          {COLLECTIBLE_ITEMS.map((item) => {
            const owned = state.unlockedItems.includes(item.id);
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-5 transition-transform duration-200 hover:scale-[1.02] ${
                  owned ? 'bg-white border-[#202A44]/14' : 'bg-white/45 border-[#202A44]/8 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: owned ? item.accentColor : '#94A3B8' }}
                  >
                    {owned ? <Sparkles className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#777986]">
                    {item.category}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#202A44] font-display mb-1">
                  {item.name}
                </h3>
                <p className="text-xs text-[#777986] leading-relaxed mb-3">{item.description}</p>
                <div className="text-[11px] font-semibold text-[#202A44]/80">
                  Sumber: {item.sourceLabel}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievement Badges Summary */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#202A44] font-display">Achievement Badges</h2>
        <div className="bg-white border border-[#202A44]/12 rounded-2xl p-5 flex flex-wrap gap-3">
          {ACHIEVEMENTS.filter((a) => state.unlockedAchievements.includes(a.id)).length === 0 ? (
            <p className="text-sm text-[#777986]">
              Belum ada lencana achievement yang terbuka. Selesaikan level pertamamu, Duta!
            </p>
          ) : (
            ACHIEVEMENTS.filter((a) => state.unlockedAchievements.includes(a.id)).map((a) => (
              <div
                key={a.id}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#DCD6F7]/45 border border-[#8B78C6]/35 text-xs font-bold text-[#202A44]"
              >
                <Star className="w-3.5 h-3.5 text-[#8B78C6] fill-[#8B78C6]" />
                <span>{a.name}</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export const SettingsView: React.FC<{
  state: SavedGameState;
  onUpdateSettings: (next: Partial<GameSettings>) => void;
  onResetProgress: () => void;
}> = ({ state, onUpdateSettings, onResetProgress }) => {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-enter-up">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#8B78C6] mb-1">
          Preferensi & Sistem
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202A44] font-display">
          Settings
        </h1>
      </div>

      {/* Audio Settings */}
      <section className="bg-white border border-[#202A44]/12 rounded-2xl p-6 space-y-5">
        <h2 className="text-base font-bold text-[#202A44] font-display">Audio & Suara</h2>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {state.settings.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-[#4C9C98]" />
            ) : (
              <VolumeX className="w-5 h-5 text-[#777986]" />
            )}
            <div>
              <div className="text-sm font-bold text-[#202A44]">Efek Suara (Sound Effects)</div>
              <div className="text-xs text-[#777986]">
                Suara klik tombol, jawaban benar/salah, dan perayaan.
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              const next = !state.settings.soundEnabled;
              onUpdateSettings({ soundEnabled: next });
              if (next) soundEngine.playToggle();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              state.settings.soundEnabled
                ? 'bg-[#202A44] text-white'
                : 'bg-[#202A44]/10 text-[#777986]'
            }`}
          >
            {state.settings.soundEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="pt-4 border-t border-[#202A44]/8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Music className="w-5 h-5 text-[#8B78C6]" />
            <div>
              <div className="text-sm font-bold text-[#202A44]">Musik Latar Lembut</div>
              <div className="text-xs text-[#777986]">
                Alunan kord ambient ringan (tidak menyala otomatis saat baru dibuka).
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              soundEngine.playToggle();
              onUpdateSettings({ musicEnabled: !state.settings.musicEnabled });
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              state.settings.musicEnabled
                ? 'bg-[#202A44] text-white'
                : 'bg-[#202A44]/10 text-[#777986]'
            }`}
          >
            {state.settings.musicEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </section>

      {/* Motion & Animation Settings */}
      <section className="bg-white border border-[#202A44]/12 rounded-2xl p-6 space-y-5">
        <h2 className="text-base font-bold text-[#202A44] font-display">Animasi & Kenyamanan</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-[#202A44]">Intensitas Animasi</div>
            <div className="text-xs text-[#777986]">
              Atur kecepatan dan keramaian animasi dekoratif.
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-[#F7F5F2] p-1 rounded-xl border border-[#202A44]/10">
            {(['full', 'gentle', 'minimal'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => {
                  soundEngine.playToggle();
                  onUpdateSettings({ animationIntensity: mode });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                  state.settings.animationIntensity === mode
                    ? 'bg-[#202A44] text-white'
                    : 'text-[#777986] hover:text-[#202A44]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[#202A44]/8 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-bold text-[#202A44]">Reduced Motion</div>
            <div className="text-xs text-[#777986]">
              Nonaktifkan animasi gerak berlebih untuk kenyamanan mata.
            </div>
          </div>
          <button
            onClick={() => {
              soundEngine.playToggle();
              onUpdateSettings({ reducedMotion: !state.settings.reducedMotion });
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              state.settings.reducedMotion
                ? 'bg-[#202A44] text-white'
                : 'bg-[#202A44]/10 text-[#777986]'
            }`}
          >
            {state.settings.reducedMotion ? 'Aktif' : 'Nonaktif'}
          </button>
        </div>
      </section>

      {/* About & Reset */}
      <section className="bg-white border border-[#202A44]/12 rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-[#202A44] font-display mb-1">
            About DoTouch World
          </h2>
          <p className="text-xs text-[#777986] leading-relaxed">
            DoTouch World — “A Little World Full of Unexpected Adventures.” Dunia mini-game
            interaktif 2D dengan 7 Arena, 28 Mini-Game, dan 140 level yang dirancang khusus untuk
            Duta bersama Bila. Seluruh progres tersimpan aman di perangkat lokal.
          </p>
        </div>

        <div className="pt-4 border-t border-[#202A44]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-bold text-[#B91C1C]">Reset Progres Game</div>
            <div className="text-xs text-[#777986]">
              Menghapus seluruh level selesai, XP, Coins, dan Achievement dari awal.
            </div>
          </div>
          <button
            onClick={() => {
              soundEngine.playReset();
              setConfirmOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#DE737A] text-[#B91C1C] text-xs font-bold hover:bg-[#DE737A]/10 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Game Progress</span>
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmOpen}
        title="Yakin ingin mereset seluruh progres, Duta?"
        description="Semua 140 level, XP, Coins, Achievement, dan koleksi di Inventory akan kembali ke nol. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya, Reset Semuanya"
        cancelLabel="Jangan, Simpan Progres"
        danger
        onConfirm={() => {
          setConfirmOpen(false);
          onResetProgress();
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
