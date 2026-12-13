export type ArenaId =
  | 'brain-lab'
  | 'reflex-zone'
  | 'mystery-room'
  | 'arcade-park'
  | 'strategy-arena'
  | 'creative-corner'
  | 'red-devils-zone';

export type MiniGameId =
  // Arena 1: Brain Lab
  | 'memory-match'
  | 'logic-puzzle'
  | 'number-challenge'
  | 'pattern-detective'
  // Arena 2: Reflex Zone
  | 'speed-tap'
  | 'reaction-test'
  | 'catch-dodge'
  | 'color-switch'
  // Arena 3: Mystery Room
  | 'riddle-room'
  | 'word-detective'
  | 'hidden-clues'
  | 'escape-code'
  // Arena 4: Arcade Park
  | 'bubble-pop'
  | 'brick-breaker'
  | 'endless-runner'
  | 'flappy-challenge'
  // Arena 5: Strategy Arena
  | 'tic-tac-toe'
  | 'tower-builder'
  | 'tactical-choice'
  | 'resource-manager'
  // Arena 6: Creative Corner
  | 'color-match'
  | 'drawing-challenge'
  | 'shape-puzzle'
  | 'story-builder'
  // Arena 7: Red Devils Zone
  | 'united-trivia'
  | 'guess-player'
  | 'united-memory'
  | 'penalty-master';

export type DifficultyLabel = 'Easy' | 'Normal' | 'Medium' | 'Hard' | 'Expert';

export type ViewRoute =
  | 'opening'
  | 'welcome'
  | 'dashboard'
  | 'world-map'
  | 'quests'
  | 'achievements'
  | 'inventory'
  | 'settings'
  | 'arena'
  | 'minigame'
  | 'play'
  | 'birthday-unlock'
  | 'birthday-room';

export interface ArenaTheme {
  bg: string;
  surface: string;
  accent: string;
  accentSoft: string;
  textOnAccent: string;
  border: string;
}

export interface ArenaDefinition {
  id: ArenaId;
  order: number;
  title: string;
  subtitle: string;
  description: string;
  themeLabel: string;
  entranceDialogue: string;
  badgeName: string;
  badgeDescription: string;
  theme: ArenaTheme;
  miniGames: MiniGameId[];
}

export interface MiniGameDefinition {
  id: MiniGameId;
  arenaId: ArenaId;
  title: string;
  shortTitle: string;
  description: string;
  mechanicType: 'quiz' | 'memory' | 'action' | 'puzzle' | 'creative' | 'board';
  howToPlay: string;
  difficultyRange: string;
  levelTitles: [string, string, string, string, string];
  levelDescriptions: [string, string, string, string, string];
}

export interface QuizQuestion {
  id: string;
  arena: ArenaId;
  game: MiniGameId;
  level: 1 | 2 | 3 | 4 | 5;
  type: 'multiple-choice' | 'text-input' | 'allocation' | 'sequence';
  category: string;
  difficulty: 'easy' | 'normal' | 'medium' | 'hard' | 'expert';
  question: string;
  promptNote?: string;
  options: string[];
  correctAnswer: string;
  acceptedAnswers?: string[]; // for flexible text-input checks
  explanation: string;
  rewardXP: number;
  bilaCorrect: string;
  bilaWrong: string;
  hint?: string;
}

export interface ActionLevelConfig {
  id: string;
  arena: ArenaId;
  game: MiniGameId;
  level: 1 | 2 | 3 | 4 | 5;
  variationIndex: number;
  difficulty: 'easy' | 'normal' | 'medium' | 'hard' | 'expert';
  title: string;
  objective: string;
  timeLimitSeconds: number;
  targetScore: number;
  spawnRateMs: number;
  speed: number;
  allowedMistakes: number;
  specialMechanics: string[];
  bilaIntro: string;
  bilaWin: string;
  bilaLose: string;
}

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  unlockConditionLabel: string;
  rewardXP: number;
  rewardCoins: number;
  iconKey: string;
  secret?: boolean;
}

export interface CollectibleItem {
  id: string;
  name: string;
  category: 'collectible' | 'special' | 'decorative';
  description: string;
  sourceLabel: string;
  accentColor: string;
}

export interface SideQuestDefinition {
  id: string;
  title: string;
  description: string;
  target: number;
  metric: 'streak' | 'perfect_levels' | 'coins_earned' | 'fast_clears' | 'bonus_stars';
  rewardXP: number;
  rewardCoins: number;
}

export interface LevelCompletionRecord {
  completed: boolean;
  bestScore: number;
  bestHearts: number;
  attempts: number;
  lastCompletedAt: string;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  animationIntensity: 'full' | 'gentle' | 'minimal';
  reducedMotion: boolean;
}

export interface PlayerStats {
  correctAnswers: number;
  wrongAnswers: number;
  currentCorrectStreak: number;
  bestCorrectStreak: number;
  perfectLevelsCount: number;
  fastClearsCount: number;
  bonusStarsFound: number;
  totalCoinsEarned: number;
  totalPlaySessions: number;
}

export interface SavedGameState {
  version: number;
  hasSeenIntro: boolean;
  xp: number;
  coins: number;
  completedLevels: Record<string, LevelCompletionRecord>; // key: `${gameId}:L${level}`
  completedMiniGames: MiniGameId[];
  completedArenas: ArenaId[];
  unlockedAchievements: string[];
  unlockedItems: string[];
  claimedSideQuests: string[];
  recentVariations: Record<string, string[]>; // key: `${gameId}:L${level}`, array of recent variation IDs
  openedBirthdayGifts: string[];
  birthdayCandleLit: boolean;
  birthdayCakeSliced: boolean;
  birthdayUnlocked: boolean;
  birthdayUnlockSequenceSeen: boolean;
  stats: PlayerStats;
  settings: GameSettings;
}

export interface LevelSessionResult {
  gameId: MiniGameId;
  arenaId: ArenaId;
  level: 1 | 2 | 3 | 4 | 5;
  won: boolean;
  score: number;
  correctCount: number;
  incorrectCount: number;
  remainingHearts: number;
  timeUsedSeconds: number;
  bonusStarCollected?: boolean;
}
