import { unstable_cache } from "next/cache";
import {
  cacheReadsEnabled,
  readGameBySlugFromDb,
  readGameLevelsFromDb,
  readQuizTopicsFromDb,
  readSoloGamesFromDb,
  readXpThresholdsFromDb,
  type GameLevelRow,
  type GameRow,
  type QuizTopicRow,
  type XpThresholdRow,
} from "@/lib/cache/admin-read";
import { CacheTags } from "@/lib/cache/tags";

const CATALOG_REVALIDATE_SEC = 60 * 60; // 1 hour — invalidate on AI level / catalog edits
const XP_REVALIDATE_SEC = 60 * 60 * 24; // 24 hours

const cachedQuizTopics = unstable_cache(
  async (): Promise<QuizTopicRow[]> => readQuizTopicsFromDb(),
  ["catalog-quiz-topics-v1"],
  { revalidate: CATALOG_REVALIDATE_SEC, tags: [CacheTags.quizTopics] }
);

const cachedSoloGames = unstable_cache(
  async (): Promise<GameRow[]> => readSoloGamesFromDb(),
  ["catalog-solo-games-v1"],
  { revalidate: CATALOG_REVALIDATE_SEC, tags: [CacheTags.gamesCatalog] }
);

const cachedXpThresholds = unstable_cache(
  async (): Promise<XpThresholdRow[]> => readXpThresholdsFromDb(),
  ["catalog-xp-thresholds-v1"],
  { revalidate: XP_REVALIDATE_SEC, tags: [CacheTags.xpThresholds] }
);

function cachedGameLevels(slug: string, gameId: string) {
  return unstable_cache(
    async (): Promise<GameLevelRow[]> => readGameLevelsFromDb(gameId),
    ["catalog-game-levels-v1", slug, gameId],
    {
      revalidate: CATALOG_REVALIDATE_SEC,
      tags: [CacheTags.gameLevels(slug), CacheTags.gamesCatalog],
    }
  );
}

function fetchGameBySlugCached(slug: string) {
  return unstable_cache(
    async () => readGameBySlugFromDb(slug),
    ["catalog-game-by-slug-v1", slug],
    {
      revalidate: CATALOG_REVALIDATE_SEC,
      tags: [CacheTags.gamesCatalog, CacheTags.gameLevels(slug)],
    }
  )();
}

export async function getQuizTopicsCached(): Promise<QuizTopicRow[] | null> {
  if (!cacheReadsEnabled()) return null;
  try {
    return await cachedQuizTopics();
  } catch {
    return null;
  }
}

export async function getSoloGamesCached(): Promise<GameRow[] | null> {
  if (!cacheReadsEnabled()) return null;
  try {
    return await cachedSoloGames();
  } catch {
    return null;
  }
}

export async function getXpThresholdsCached(): Promise<XpThresholdRow[] | null> {
  if (!cacheReadsEnabled()) return null;
  try {
    return await cachedXpThresholds();
  } catch {
    return null;
  }
}

export async function getGameBySlugCached(slug: string): Promise<GameRow | null | undefined> {
  if (!cacheReadsEnabled()) return undefined;
  try {
    return await fetchGameBySlugCached(slug);
  } catch {
    return undefined;
  }
}

export async function getGameLevelsCached(
  slug: string,
  gameId: string
): Promise<GameLevelRow[] | null> {
  if (!cacheReadsEnabled()) return null;
  try {
    return await cachedGameLevels(slug, gameId)();
  } catch {
    return null;
  }
}
