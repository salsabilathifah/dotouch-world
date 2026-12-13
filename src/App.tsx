import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArenaView, MiniGameLevelSelect } from './components/ArenaAndGameLobby';
import { BirthdayRoomView, BirthdayUnlockSequence } from './components/BirthdayRoom';
import { MainDashboard } from './components/DashboardAndWorldMap';
import { GameplayHost } from './components/GameplayHost';
import { Navbar } from './components/Navbar';
import { OpeningScreen } from './components/OpeningAndWelcome';
import {
  AchievementsView,
  InventoryView,
  QuestsView,
  SettingsView,
} from './components/QuestsAchievementsInventorySettings';
import { ToastNotification } from './components/SharedUI';
import { ACHIEVEMENTS, SIDE_QUESTS } from './data/achievements';
import { MINI_GAME_MAP } from './data/arenas';
import { soundEngine } from './systems/audio';
import {
  applyLevelSessionResult,
  claimSideQuestReward,
  getLevelKey,
  getSideQuestProgress,
  getTotalCompletedLevels,
  isLevelUnlocked,
  SessionOutcomeSummary,
  TOTAL_LEVELS,
} from './systems/progression';
import {
  clearGameState,
  createInitialGameState,
  loadGameState,
  saveGameState,
} from './systems/storage';
import {
  ArenaId,
  GameSettings,
  LevelSessionResult,
  MiniGameId,
  SavedGameState,
  ViewRoute,
} from './types/game';

export default function App() {
  const [state, setState] = useState<SavedGameState>(() => loadGameState());
  const [route, setRoute] = useState<ViewRoute>('opening');
  const [activeArenaId, setActiveArenaId] = useState<ArenaId>('brain-lab');
  const [activeGameId, setActiveGameId] = useState<MiniGameId>('memory-match');
  const [activeLevel, setActiveLevel] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [toast, setToast] = useState<{
    message: string;
    type: 'info' | 'achievement' | 'success';
  } | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (message: string, type: 'info' | 'achievement' | 'success' = 'info') => {
      setToast({ message, type });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), 4200);
    },
    []
  );

  // Persist save state on every change
  useEffect(() => {
    saveGameState(state);
  }, [state]);

  // Sync audio & motion accessibility classes
  useEffect(() => {
    soundEngine.setSettings(state.settings.soundEnabled, state.settings.musicEnabled);

    const root = document.documentElement;
    root.classList.toggle('reduced-motion', state.settings.reducedMotion);
    root.classList.toggle(
      'anim-gentle',
      !state.settings.reducedMotion && state.settings.animationIntensity === 'gentle'
    );
    root.classList.toggle(
      'anim-minimal',
      !state.settings.reducedMotion && state.settings.animationIntensity === 'minimal'
    );
  }, [state.settings]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Video workflow: Title Screen "MULAI BERMAIN" goes directly to Arena Picker ("Pilih Arena")
  const handleStartPlay = () => {
    setState((prev) => (prev.hasSeenIntro ? prev : { ...prev, hasSeenIntro: true }));
    setRoute('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextRoute: ViewRoute) => {
    if (
      (nextRoute === 'birthday-room' || nextRoute === 'birthday-unlock') &&
      !state.birthdayUnlocked
    ) {
      setRoute('dashboard');
      return;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectArena = (arenaId: ArenaId) => {
    setActiveArenaId(arenaId);
    setRoute('arena');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectMiniGame = (gameId: MiniGameId) => {
    const def = MINI_GAME_MAP[gameId];
    setActiveArenaId(def.arenaId);
    setActiveGameId(gameId);
    setRoute('minigame');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayLevel = (
    arenaId: ArenaId,
    gameId: MiniGameId,
    level: 1 | 2 | 3 | 4 | 5
  ) => {
    setActiveArenaId(arenaId);
    setActiveGameId(gameId);

    if (!isLevelUnlocked(state, gameId, level)) {
      setRoute('minigame');
      showToast(
        `Selesaikan Level ${level - 1} terlebih dahulu untuk membuka Level ${level}!`,
        'info'
      );
      return;
    }

    setActiveLevel(level);
    setRoute('play');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVariationUsed = useCallback(
    (gameId: MiniGameId, level: number, variationId: string) => {
      const key = getLevelKey(gameId, level);
      setState((prev) => {
        const existing = prev.recentVariations[key] ?? [];
        const deduped = existing.filter((id) => id !== variationId);
        const updated = [...deduped, variationId].slice(-6);
        return {
          ...prev,
          recentVariations: {
            ...prev.recentVariations,
            [key]: updated,
          },
        };
      });
    },
    []
  );

  const handleRecordSessionResult = useCallback(
    (result: LevelSessionResult): SessionOutcomeSummary => {
      const outcome = applyLevelSessionResult(state, result);
      setState(outcome.nextState);

      if (outcome.newlyUnlockedAchievements.length > 0) {
        const firstAch = ACHIEVEMENTS.find(
          (a) => a.id === outcome.newlyUnlockedAchievements[0]
        );
        if (firstAch) {
          showToast(`Achievement Terbuka: ${firstAch.name}!`, 'achievement');
        }
      } else {
        const readyQuest = SIDE_QUESTS.find(
          (q) =>
            !outcome.nextState.claimedSideQuests.includes(q.id) &&
            getSideQuestProgress(outcome.nextState, q) >= q.target &&
            getSideQuestProgress(state, q) < q.target
        );
        if (readyQuest) {
          showToast(`Side Quest Siap Diklaim: ${readyQuest.title}`, 'success');
        }
      }

      return outcome;
    },
    [showToast, state]
  );

  const handleGrantBonusReward = useCallback((xp: number, coins: number) => {
    setState((prev) => ({
      ...prev,
      xp: prev.xp + xp,
      coins: prev.coins + coins,
      stats: {
        ...prev.stats,
        totalCoinsEarned: prev.stats.totalCoinsEarned + coins,
      },
    }));
  }, []);

  const handleClaimSideQuest = (questId: string) => {
    setState((prev) => claimSideQuestReward(prev, questId));
    showToast('Hadiah Side Quest berhasil diklaim!', 'success');
  };

  const handleUpdateSettings = (patch: Partial<GameSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  };

  const handleResetProgress = () => {
    clearGameState();
    const fresh = createInitialGameState();
    setState(fresh);
    setActiveArenaId('brain-lab');
    setActiveGameId('memory-match');
    setActiveLevel(1);
    setRoute('opening');
    showToast('Seluruh progres telah direset ke awal.', 'info');
  };

  const handleTriggerBirthdayUnlock = () => {
    if (!state.birthdayUnlocked) return;
    if (!state.birthdayUnlockSequenceSeen) {
      setRoute('birthday-unlock');
    } else {
      setRoute('birthday-room');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishBirthdayUnlockSequence = useCallback(() => {
    setState((prev) => ({ ...prev, birthdayUnlockSequenceSeen: true }));
    setRoute('birthday-room');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const completedLevelsCount = getTotalCompletedLevels(state);
  const showNavbar = route !== 'opening' && route !== 'birthday-unlock';
  const viewKey =
    route === 'play'
      ? `play-${activeGameId}-${activeLevel}`
      : route === 'minigame'
        ? `minigame-${activeGameId}`
        : route === 'arena'
          ? `arena-${activeArenaId}`
          : route;

  return (
    <MotionConfig reducedMotion={state.settings.reducedMotion ? 'always' : 'user'}>
      <div className="min-h-screen bg-[#F7F5F2] text-[#292B35]">
        {showNavbar && (
          <Navbar currentRoute={route} state={state} onNavigate={handleNavigate} />
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={viewKey}
            initial={{ opacity: 0, scale: 0.965, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.975, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {route === 'opening' && (
              <OpeningScreen
                hasProgress={completedLevelsCount > 0 || state.xp > 0}
                completedLevels={completedLevelsCount}
                totalLevels={TOTAL_LEVELS}
                onStartPlay={handleStartPlay}
                onResetProgress={handleResetProgress}
                onOpenSettings={() => handleNavigate('settings')}
              />
            )}

            {(route === 'dashboard' || route === 'world-map' || route === 'welcome') && (
              <MainDashboard
                state={state}
                onNavigate={handleNavigate}
                onSelectArena={handleSelectArena}
                onPlayLevel={handlePlayLevel}
              />
            )}

            {route === 'arena' && (
              <ArenaView
                arenaId={activeArenaId}
                state={state}
                onBackToMap={() => handleNavigate('dashboard')}
                onSelectMiniGame={handleSelectMiniGame}
              />
            )}

            {route === 'minigame' && (
              <MiniGameLevelSelect
                gameId={activeGameId}
                state={state}
                onBackToArena={(arenaId) => handleSelectArena(arenaId)}
                onPlayLevel={(lvl) => handlePlayLevel(activeArenaId, activeGameId, lvl)}
              />
            )}

            {route === 'play' && (
              <GameplayHost
                arenaId={activeArenaId}
                gameId={activeGameId}
                level={activeLevel}
                state={state}
                onVariationUsed={handleVariationUsed}
                onRecordResult={handleRecordSessionResult}
                onGrantBonusReward={handleGrantBonusReward}
                onChangeLevel={(nextLvl) =>
                  handlePlayLevel(activeArenaId, activeGameId, nextLvl)
                }
                onBackToMiniGame={() => handleSelectMiniGame(activeGameId)}
                onBackToArena={() => handleSelectArena(activeArenaId)}
                onTriggerBirthdayUnlock={handleTriggerBirthdayUnlock}
              />
            )}

            {route === 'quests' && (
              <QuestsView
                state={state}
                onPlayLevel={handlePlayLevel}
                onClaimSideQuest={handleClaimSideQuest}
                onSelectMiniGame={handleSelectMiniGame}
              />
            )}

            {route === 'achievements' && <AchievementsView state={state} />}

            {route === 'inventory' && <InventoryView state={state} />}

            {route === 'settings' && (
              <SettingsView
                state={state}
                onUpdateSettings={handleUpdateSettings}
                onResetProgress={handleResetProgress}
              />
            )}

            {route === 'birthday-unlock' && state.birthdayUnlocked && (
              <BirthdayUnlockSequence
                reducedMotion={state.settings.reducedMotion}
                onFinish={handleFinishBirthdayUnlockSequence}
              />
            )}

            {route === 'birthday-room' && state.birthdayUnlocked && (
              <BirthdayRoomView
                state={state}
                onToggleCandle={(lit) =>
                  setState((prev) => ({ ...prev, birthdayCandleLit: lit }))
                }
                onSliceCake={() =>
                  setState((prev) => ({ ...prev, birthdayCakeSliced: true }))
                }
                onOpenGift={(giftId) =>
                  setState((prev) =>
                    prev.openedBirthdayGifts.includes(giftId)
                      ? prev
                      : {
                          ...prev,
                          openedBirthdayGifts: [...prev.openedBirthdayGifts, giftId],
                        }
                  )
                }
                onBackToDashboard={() => handleNavigate('dashboard')}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <ToastNotification
          message={toast?.message ?? null}
          type={toast?.type}
          onDismiss={() => setToast(null)}
        />
      </div>
    </MotionConfig>
  );
}
