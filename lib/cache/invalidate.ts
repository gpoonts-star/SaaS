import { updateTag } from "next/cache";
import { CacheTags } from "@/lib/cache/tags";

/** Bust Next.js data cache entries (server actions — read-your-own-writes). */
function bustTag(tag: string) {
  updateTag(tag);
}

export function invalidateQuizTopics() {
  bustTag(CacheTags.quizTopics);
}

export function invalidateGameCatalog(slug?: string) {
  bustTag(CacheTags.gamesCatalog);
  bustTag(CacheTags.analyticsGames);
  if (slug) {
    bustTag(CacheTags.gameLevels(slug));
  }
}

export function invalidatePlayerGameProgress(userId: string, slug?: string) {
  bustTag(CacheTags.playerStats(userId));
  if (slug) {
    bustTag(CacheTags.userProgress(userId, slug));
  }
}

export function invalidateLiveQuizSession(sessionId: string, participantUserIds?: string[]) {
  bustTag(CacheTags.liveQuizRoom(sessionId));
  if (participantUserIds) {
    for (const id of participantUserIds) {
      bustTag(CacheTags.liveQuizSessions(id));
    }
  }
}

export function invalidateLiveQuizSessionsForUser(userId: string) {
  bustTag(CacheTags.liveQuizSessions(userId));
}
