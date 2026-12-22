import { isAcceptingDarts, type X01Game } from "@/domain/x01/x01Game";
import { useScrollIntoViewOnChange } from "@/shared/hooks/useScrollIntoViewOnChange";
import CardImpact from "@/features/play/effects/CardImpact";
import type { ImpactCue } from "@/features/play/effects/impactAnimation";
import X01ActivePlayerCard from "./X01ActivePlayerCard";
import X01PlayerRow from "./X01PlayerRow";

/**
 * Every player in throwing order: the thrower expanded, everyone else on one
 * line. Whenever the turn moves on — or the card grows mid-turn, e.g. when a
 * checkout appears — the thrower's card scrolls into view above the pinned
 * keypad (`scrollMarginBottom` keeps it clear of it). An `impactCue` (a 180,
 * a win) plays around that player's card.
 */
export default function X01PlayerList({
  game,
  impactCue,
  scrollMarginBottom,
}: {
  game: X01Game;
  impactCue: ImpactCue | null;
  scrollMarginBottom: number;
}) {
  const activeCardRef = useScrollIntoViewOnChange<HTMLDivElement>(
    `${game.currentPlayer}/${game.turns.length}/${game.currentDarts.length}/${scrollMarginBottom}`,
  );
  const isThrowing = isAcceptingDarts(game);

  return (
    <div className="space-y-2">
      {game.players.map((player, playerIndex) => (
        <div key={player.id} className="relative">
          {isThrowing && playerIndex === game.currentPlayer ? (
            <X01ActivePlayerCard
              ref={activeCardRef}
              game={game}
              scrollMarginBottom={scrollMarginBottom}
            />
          ) : (
            <X01PlayerRow game={game} playerIndex={playerIndex} />
          )}
          {impactCue?.playerIndex === playerIndex && (
            <CardImpact
              key={impactCue.id}
              palette={impactCue.palette}
              strength={impactCue.strength}
            />
          )}
        </div>
      ))}
    </div>
  );
}
