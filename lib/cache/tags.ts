/** Next.js cache tags for `revalidateTag` / `unstable_cache`. */
export const CacheTags = {
  quizTopics: "quiz-topics",
  gamesCatalog: "games-catalog",
  analyticsGames: "analytics-games",
  xpThresholds: "xp-thresholds",
  gameLevels: (slug: string) => `game-levels:${slug}`,
  playerStats: (userId: string) => `player-stats:${userId}`,
  userProgress: (userId: string, slug: string) => `user-progress:${userId}:${slug}`,
  liveQuizSessions: (userId: string) => `live-quiz-sessions:${userId}`,
  liveQuizRoom: (sessionId: string) => `live-quiz-room:${sessionId}`,
} as const;
