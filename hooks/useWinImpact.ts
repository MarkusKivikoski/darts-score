import { FULL_IMPACT, IMPACT_DURATION_MS, WIN_IMPACT, type ImpactCue } from "@/lib/cardImpact";
import { dartsThrown, justWonBy, type Game } from "@/lib/gameMode";
import { useFreshMoment } from "@/hooks/useFreshMoment";

/** The full emerald impact around the winner's card, the moment a game is won (any mode). */
export function useWinImpact(game: Game): ImpactCue | null {
  const dartCount = dartsThrown(game);
  const winnerIndex = useFreshMoment(dartCount, justWonBy(game), IMPACT_DURATION_MS);
  return winnerIndex === null
    ? null
    : { playerIndex: winnerIndex, palette: WIN_IMPACT, strength: FULL_IMPACT, id: `win-${dartCount}` };
}
