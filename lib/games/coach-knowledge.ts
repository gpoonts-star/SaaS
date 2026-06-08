/** Static play guides injected into the mind-games coach system prompt. */

export const MIND_GAME_SLUGS = [
  "stroop-flex",
  "spatial-rotation",
  "algo-bot",
  "sensor-sync",
  "code-stack",
] as const;

export type MindGameSlug = (typeof MIND_GAME_SLUGS)[number];

export function slugFromGamesPath(pathname: string): MindGameSlug | null {
  for (const slug of MIND_GAME_SLUGS) {
    if (pathname.includes(`/dashboard/games/${slug}`)) return slug;
  }
  return null;
}

export function buildCoachKnowledgeBase(): string {
  return `
## Stroop Flex (stroop-flex)
- Goal: Tap the INK color of the word, NOT the word's meaning.
- Example: Word says "BLUE" but letters are red → tap Red.
- Rounds are timed. Congruent = word matches ink (easier). Incongruent = mismatch (harder).
- Tip: Ignore the letters; look only at the color of the letters.

## Spatial Rotation Grid (spatial-rotation)
- Goal: Pick the shape that matches the reference after a rotation (90°, 180°, or 270°).
- Study the reference grid, then choose the matching option below.
- Shaded squares = filled cells. Empty = background.
- Tip: Imagine spinning the shape in your head — don't count cells one by one unless stuck.

## Algo-Bot (algo-bot)
- Goal: Guide a robot from start to the goal using logic blocks.
- Blocks: Move forward, Turn left, Turn right, Loop (repeat inner steps), IF/ELSE (different steps when path is clear vs blocked).
- Tap blocks to add them. Use ↑↓ or drag to reorder. Press Run to test, then Submit when the goal is reached.
- Tip: Start simple — a few moves, run, then add loops or IF when you need them.

## Sensor Sync (sensor-sync)
- Goal: Place sensors on the map so the delivery robot reaches the correct colored cargo bay.
- Tap intersections to place a sensor. Each sensor can be IF Color or IF Distance, then choose which way to turn.
- Sensors run in list order (top first). Use Run to test the route, then Submit when it works.
- Tip: Place sensors where the robot must make a decision (corners, color changes).

## Code Stack (code-stack)
- Goal: Sort packages from the conveyor to match the target output using stack and queue operations.
- Stack (LIFO): push adds on top, pop removes from top. Queue (FIFO): enqueue adds at back, dequeue removes from front.
- Build your program top to bottom, Run step-by-step, then Submit when output matches target.
- Tip: Think about whether you need last-in-first-out (stack) or first-in-first-out (queue) for each package.
`.trim();
}
