import { ARENAS, ARENA_MAP, MINI_GAMES, MINI_GAME_MAP } from '../data/arenas';
import { ACHIEVEMENTS, SIDE_QUESTS } from '../data/achievements';
import {
  ArenaId,
  LevelSessionResult,
  MiniGameId,
  SavedGameState,
  SideQuestDefinition,
} from '../types/game';

export const TOTAL_ARENAS = ARENAS.length; // 7
export const TOTAL_MINIGAMES = MINI_GAMES.length; // 28
export const LEVELS_PER_GAME = 5;
export const TOTAL_LEVELS = TOTAL_MINIGAMES * LEVELS_PER_GAME; // 140

export function getLevelKey(gameId: MiniGameId, level: number): string {
  return `${gameId}:L${level}`;
}

export function isLevelCompleted(
  state: SavedGameState,
  gameId: MiniGameId,
  level: number
): boolean {
  return Boolean(state.completedLevels[getLevelKey(gameId, level)]?.completed);
}

/**
 * Strict level unlocking rule:
 * Level 1 is unlocked when the mini-game is available.
 * Level N (2..5) unlocks only after Level N-1 is completed.
 */
export function isLevelUnlocked(
  state: SavedGameState,
  gameId: MiniGameId,
  level: number
): boolean {
  if (level <= 1) return true;
  if (level > 5) return false;
  return isLevelCompleted(state, gameId, level - 1);
}

export function getMiniGameCompletedCount(
  state: SavedGameState,
  gameId: MiniGameId
): number {
  let count = 0;
  for (let lvl = 1; lvl <= 5; lvl++) {
    if (isLevelCompleted(state, gameId, lvl)) count++;
  }
  return count;
}

export function isMiniGameCompleted(
  state: SavedGameState,
  gameId: MiniGameId
): boolean {
  return getMiniGameCompletedCount(state, gameId) === 5;
}

export function getArenaCompletedLevelsCount(
  state: SavedGameState,
  arenaId: ArenaId
): number {
  const arena = ARENA_MAP[arenaId];
  if (!arena) return 0;
  return arena.miniGames.reduce(
    (sum, gameId) => sum + getMiniGameCompletedCount(state, gameId),
    0
  );
}

export function getArenaTotalLevelsCount(arenaId: ArenaId): number {
  const arena = ARENA_MAP[arenaId];
  return arena ? arena.miniGames.length * LEVELS_PER_GAME : 20;
}

export function isArenaCompleted(
  state: SavedGameState,
  arenaId: ArenaId
): boolean {
  const arena = ARENA_MAP[arenaId];
  if (!arena) return false;
  return arena.miniGames.every((gameId) => isMiniGameCompleted(state, gameId));
}

export function getTotalCompletedLevels(state: SavedGameState): number {
  return MINI_GAMES.reduce(
    (sum, game) => sum + getMiniGameCompletedCount(state, game.id),
    0
  );
}

export function getTotalCompletedArenas(state: SavedGameState): number {
  return ARENAS.filter((arena) => isArenaCompleted(state, arena.id)).length;
}

export function areAllSevenArenasCompleted(state: SavedGameState): boolean {
  return ARENAS.every((arena) => isArenaCompleted(state, arena.id));
}

export interface MainQuestInfo {
  title: string;
  description: string;
  arenaId: ArenaId;
  gameId: MiniGameId;
  level: 1 | 2 | 3 | 4 | 5;
  progressCurrent: number;
  progressTarget: number;
  allCompleted: boolean;
}

export function getCurrentMainQuest(state: SavedGameState): MainQuestInfo {
  for (const arena of ARENAS) {
    if (!isArenaCompleted(state, arena.id)) {
      const completedInArena = getArenaCompletedLevelsCount(state, arena.id);
      const totalInArena = getArenaTotalLevelsCount(arena.id);

      for (const gameId of arena.miniGames) {
        if (!isMiniGameCompleted(state, gameId)) {
          const game = MINI_GAME_MAP[gameId];
          for (let lvl = 1; lvl <= 5; lvl++) {
            if (!isLevelCompleted(state, gameId, lvl)) {
              const targetLevel = lvl as 1 | 2 | 3 | 4 | 5;
              const isFirstEver = getTotalCompletedLevels(state) === 0;
              return {
                title: isFirstEver
                  ? `Complete your first challenge in ${arena.title}.`
                  : `Clear ${game.title} — Level ${targetLevel} in ${arena.title}.`,
                description: isFirstEver
                  ? `Buka petualangan di ${arena.title} dengan menyelesaikan ${game.title} Level 1.`
                  : `Lanjutkan progres ${arena.title} (${completedInArena}/${totalInArena} level selesai).`,
                arenaId: arena.id,
                gameId,
                level: targetLevel,
                progressCurrent: completedInArena,
                progressTarget: totalInArena,
                allCompleted: false,
              };
            }
          }
        }
      }
    }
  }

  return {
    title: 'All 7 Arenas Conquered!',
    description: 'Semua 140 level telah diselesaikan. Nikmati Ruang Ulang Tahun rahasia!',
    arenaId: 'red-devils-zone',
    gameId: 'penalty-master',
    level: 5,
    progressCurrent: TOTAL_LEVELS,
    progressTarget: TOTAL_LEVELS,
    allCompleted: true,
  };
}

export function getSideQuestProgress(
  state: SavedGameState,
  quest: SideQuestDefinition
): number {
  switch (quest.metric) {
    case 'streak':
      return Math.min(quest.target, state.stats.bestCorrectStreak);
    case 'perfect_levels':
      return Math.min(quest.target, state.stats.perfectLevelsCount);
    case 'coins_earned':
      return Math.min(quest.target, state.stats.totalCoinsEarned);
    case 'fast_clears':
      return Math.min(quest.target, state.stats.fastClearsCount);
    case 'bonus_stars':
      return Math.min(quest.target, state.stats.bonusStarsFound);
  }
}

export interface SessionOutcomeSummary {
  nextState: SavedGameState;
  xpEarned: number;
  coinsEarned: number;
  isFirstTimeClear: boolean;
  newlyUnlockedNextLevel: number | null;
  newlyCompletedMiniGame: MiniGameId | null;
  newlyCompletedArena: ArenaId | null;
  newlyUnlockedAchievements: string[];
  newlyUnlockedBirthday: boolean;
}

const ARENA_ITEM_REWARD: Record<ArenaId, string> = {
  'brain-lab': 'item-brain-prism',
  'reflex-zone': 'item-chrono-watch',
  'mystery-room': 'item-detective-loupe',
  'arcade-park': 'item-golden-token',
  'strategy-arena': 'item-tactician-king',
  'creative-corner': 'item-studio-palette',
  'red-devils-zone': 'item-scarf-red',
};

const ARENA_ACHIEVEMENT_ID: Record<ArenaId, string> = {
  'brain-lab': 'brain-explorer',
  'reflex-zone': 'quick-fingers',
  'mystery-room': 'master-detective',
  'arcade-park': 'arcade-champion',
  'strategy-arena': 'strategic-mind',
  'creative-corner': 'creative-soul',
  'red-devils-zone': 'red-devil',
};

export function applyLevelSessionResult(
  prevState: SavedGameState,
  result: LevelSessionResult
): SessionOutcomeSummary {
  const key = getLevelKey(result.gameId, result.level);
  const existingRecord = prevState.completedLevels[key];
  const wasAlreadyCompleted = Boolean(existingRecord?.completed);

  const nextCompletedLevels = { ...prevState.completedLevels };
  let xpEarned = 0;
  let coinsEarned = 0;

  // Update answer stats
  const nextStats = {
    ...prevState.stats,
    correctAnswers: prevState.stats.correctAnswers + result.correctCount,
    wrongAnswers: prevState.stats.wrongAnswers + result.incorrectCount,
    totalPlaySessions: prevState.stats.totalPlaySessions + 1,
  };

  if (result.won) {
    if (result.incorrectCount === 0 && result.remainingHearts === 3) {
      nextStats.perfectLevelsCount += 1;
    }
    if (result.timeUsedSeconds > 0 && result.timeUsedSeconds < 30) {
      nextStats.fastClearsCount += 1;
    }
    if (result.bonusStarCollected) {
      nextStats.bonusStarsFound += 1;
    }
    const sessionStreakGain = result.correctCount > 0 ? result.correctCount : 1;
    if (result.incorrectCount === 0) {
      nextStats.currentCorrectStreak += sessionStreakGain;
    } else {
      nextStats.currentCorrectStreak = 1;
    }
    nextStats.bestCorrectStreak = Math.max(
      nextStats.bestCorrectStreak,
      nextStats.currentCorrectStreak
    );
  } else {
    nextStats.currentCorrectStreak = 0;
  }

  if (result.won) {
    nextCompletedLevels[key] = {
      completed: true,
      bestScore: Math.max(existingRecord?.bestScore ?? 0, result.score),
      bestHearts: Math.max(existingRecord?.bestHearts ?? 0, result.remainingHearts),
      attempts: (existingRecord?.attempts ?? 0) + 1,
      lastCompletedAt: new Date().toISOString(),
    };

    if (!wasAlreadyCompleted) {
      // First-time completion full reward
      xpEarned += result.correctCount * 10 + 25;
      coinsEarned += result.correctCount * 5 + 10;
      if (result.remainingHearts === 3) {
        coinsEarned += 10; // Perfect level bonus
      }
    } else {
      // Small replay practice coin/XP prevented from duplicating main first-clear rewards
      xpEarned += 5;
      coinsEarned += 2;
    }

    if (result.bonusStarCollected) {
      xpEarned += 15;
      coinsEarned += 10;
    }
  } else {
    nextCompletedLevels[key] = {
      completed: wasAlreadyCompleted,
      bestScore: Math.max(existingRecord?.bestScore ?? 0, result.score),
      bestHearts: existingRecord?.bestHearts ?? 0,
      attempts: (existingRecord?.attempts ?? 0) + 1,
      lastCompletedAt: existingRecord?.lastCompletedAt ?? new Date().toISOString(),
    };
  }

  const draftState: SavedGameState = {
    ...prevState,
    completedLevels: nextCompletedLevels,
    stats: nextStats,
  };

  let newlyUnlockedNextLevel: number | null = null;
  if (result.won && !wasAlreadyCompleted && result.level < 5) {
    newlyUnlockedNextLevel = result.level + 1;
  }

  // Check Mini-game completion
  const nextCompletedMiniGames = new Set(prevState.completedMiniGames);
  let newlyCompletedMiniGame: MiniGameId | null = null;
  if (result.won && isMiniGameCompleted(draftState, result.gameId)) {
    if (!nextCompletedMiniGames.has(result.gameId)) {
      nextCompletedMiniGames.add(result.gameId);
      newlyCompletedMiniGame = result.gameId;
      xpEarned += 50;
      coinsEarned += 20;
    }
  }

  // Check Arena completion
  const nextCompletedArenas = new Set(prevState.completedArenas);
  let newlyCompletedArena: ArenaId | null = null;
  if (result.won && isArenaCompleted(draftState, result.arenaId)) {
    if (!nextCompletedArenas.has(result.arenaId)) {
      nextCompletedArenas.add(result.arenaId);
      newlyCompletedArena = result.arenaId;
      xpEarned += 150;
      coinsEarned += 60;
    }
  }

  // Check Achievements & Inventory Items
  const unlockedAch = new Set(prevState.unlockedAchievements);
  const unlockedItems = new Set(prevState.unlockedItems);
  const newlyUnlockedAchievements: string[] = [];

  const grantAchievement = (achId: string) => {
    if (!unlockedAch.has(achId)) {
      unlockedAch.add(achId);
      newlyUnlockedAchievements.push(achId);
      const def = ACHIEVEMENTS.find((a) => a.id === achId);
      if (def) {
        xpEarned += def.rewardXP;
        coinsEarned += def.rewardCoins;
      }
    }
  };

  const totalCompleted = getTotalCompletedLevels(draftState);
  if (totalCompleted >= 1) {
    grantAchievement('first-steps');
    unlockedItems.add('item-bila-compass');
  }

  if (result.won && result.remainingHearts === 3) {
    grantAchievement('perfect-run');
  }

  if (nextStats.perfectLevelsCount >= 3) {
    unlockedItems.add('item-crown-sticker');
  }

  if (nextStats.bonusStarsFound >= 1) {
    unlockedItems.add('item-star-sticker');
  }

  for (const arena of ARENAS) {
    if (nextCompletedArenas.has(arena.id)) {
      grantAchievement(ARENA_ACHIEVEMENT_ID[arena.id]);
      unlockedItems.add(ARENA_ITEM_REWARD[arena.id]);
    }
  }

  const allSevenDone = areAllSevenArenasCompleted(draftState);
  let newlyUnlockedBirthday = false;
  if (allSevenDone) {
    grantAchievement('seven-worlds');
    grantAchievement('secret-keeper');
    if (!prevState.birthdayUnlocked) {
      newlyUnlockedBirthday = true;
    }
  }

  // Check auto-completion of Side Quests? Let player claim or auto-credit?
  // Let's keep side quests claimable on Quests/Dashboard OR auto-reward when threshold reached?
  // Claimable with clear notification OR auto-claimable: let's let Duta click "Claim" on Quest page AND auto-show progress badge!
  const finalStats = {
    ...nextStats,
    totalCoinsEarned: nextStats.totalCoinsEarned + coinsEarned,
  };

  const nextState: SavedGameState = {
    ...draftState,
    xp: prevState.xp + xpEarned,
    coins: prevState.coins + coinsEarned,
    completedMiniGames: Array.from(nextCompletedMiniGames),
    completedArenas: Array.from(nextCompletedArenas),
    unlockedAchievements: Array.from(unlockedAch),
    unlockedItems: Array.from(unlockedItems),
    birthdayUnlocked: prevState.birthdayUnlocked || allSevenDone,
    stats: finalStats,
  };

  return {
    nextState,
    xpEarned,
    coinsEarned,
    isFirstTimeClear: result.won && !wasAlreadyCompleted,
    newlyUnlockedNextLevel,
    newlyCompletedMiniGame,
    newlyCompletedArena,
    newlyUnlockedAchievements,
    newlyUnlockedBirthday,
  };
}

export function claimSideQuestReward(
  prevState: SavedGameState,
  questId: string
): SavedGameState {
  if (prevState.claimedSideQuests.includes(questId)) return prevState;
  const quest = SIDE_QUESTS.find((q) => q.id === questId);
  if (!quest) return prevState;
  if (getSideQuestProgress(prevState, quest) < quest.target) return prevState;

  return {
    ...prevState,
    xp: prevState.xp + quest.rewardXP,
    coins: prevState.coins + quest.rewardCoins,
    claimedSideQuests: [...prevState.claimedSideQuests, questId],
    stats: {
      ...prevState.stats,
      totalCoinsEarned: prevState.stats.totalCoinsEarned + quest.rewardCoins,
    },
  };
}
