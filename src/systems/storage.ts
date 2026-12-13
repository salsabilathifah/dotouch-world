import { SavedGameState } from '../types/game';

const STORAGE_KEY = 'dotouch_world_save_v1';
export const CURRENT_SAVE_VERSION = 1;

export function createInitialGameState(): SavedGameState {
  return {
    version: CURRENT_SAVE_VERSION,
    hasSeenIntro: false,
    xp: 0,
    coins: 0,
    completedLevels: {},
    completedMiniGames: [],
    completedArenas: [],
    unlockedAchievements: [],
    unlockedItems: [],
    claimedSideQuests: [],
    recentVariations: {},
    openedBirthdayGifts: [],
    birthdayCandleLit: true,
    birthdayCakeSliced: false,
    birthdayUnlocked: false,
    birthdayUnlockSequenceSeen: false,
    stats: {
      correctAnswers: 0,
      wrongAnswers: 0,
      currentCorrectStreak: 0,
      bestCorrectStreak: 0,
      perfectLevelsCount: 0,
      fastClearsCount: 0,
      bonusStarsFound: 0,
      totalCoinsEarned: 0,
      totalPlaySessions: 0,
    },
    settings: {
      soundEnabled: true,
      musicEnabled: false,
      animationIntensity: 'full',
      reducedMotion: false,
    },
  };
}

export function loadGameState(): SavedGameState {
  if (typeof window === 'undefined') {
    return createInitialGameState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();

    const parsed = JSON.parse(raw) as Partial<SavedGameState>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== CURRENT_SAVE_VERSION) {
      return createInitialGameState();
    }

    const fallback = createInitialGameState();
    return {
      ...fallback,
      ...parsed,
      stats: {
        ...fallback.stats,
        ...(parsed.stats ?? {}),
      },
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
      },
      completedLevels:
        parsed.completedLevels && typeof parsed.completedLevels === 'object'
          ? parsed.completedLevels
          : {},
      completedMiniGames: Array.isArray(parsed.completedMiniGames)
        ? parsed.completedMiniGames
        : [],
      completedArenas: Array.isArray(parsed.completedArenas)
        ? parsed.completedArenas
        : [],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      unlockedItems: Array.isArray(parsed.unlockedItems) ? parsed.unlockedItems : [],
      claimedSideQuests: Array.isArray(parsed.claimedSideQuests)
        ? parsed.claimedSideQuests
        : [],
      recentVariations:
        parsed.recentVariations && typeof parsed.recentVariations === 'object'
          ? parsed.recentVariations
          : {},
      openedBirthdayGifts: Array.isArray(parsed.openedBirthdayGifts)
        ? parsed.openedBirthdayGifts
        : [],
    };
  } catch {
    return createInitialGameState();
  }
}

export function saveGameState(state: SavedGameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearGameState(): SavedGameState {
  const fresh = createInitialGameState();
  saveGameState(fresh);
  return fresh;
}
