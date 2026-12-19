import { TUMBLEWEED_DURATION_MS } from "@/lib/constants";
import { dartsThrown, type Game } from "@/lib/gameMode";
import { latestMissedTurn } from "@/lib/tumbleweed";
import { useFreshMoment } from "@/hooks/useFreshMoment";

/**
 * A tumbleweed rolls past while a turn of three misses sinks in (any mode).
 * Returns an id for that roll — a new one for each such turn — or null.
 */
export function useTumbleweed(game: Game): string | null {
  const dartCount = dartsThrown(game);
  const missedTurn = useFreshMoment(dartCount, latestMissedTurn(game), TUMBLEWEED_DURATION_MS);
  return missedTurn === null ? null : `tumbleweed-${dartCount}`;
}
