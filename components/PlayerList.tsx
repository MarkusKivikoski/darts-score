import type { ImpactCue } from "@/lib/cardImpact";
import { isAcceptingDarts, type X01Game } from "@/lib/dartsGame";
import { useScrollIntoViewOnChange } from "@/hooks/useScrollIntoViewOnChange";
import ActivePlayerCard from "./ActivePlayerCard";
import CardImpact from "./CardImpact";
import PlayerRow from "./PlayerRow";

/**
 * Every player in throwing order: the thrower expanded, everyone else on one
 * line. Whenever the turn moves on — or the card grows mid-turn, e.g. when a
 * checkout appears — the thrower's card scrolls into view above the pinned
 * keypad (`scrollMarginBottom` keeps it clear of it). An `impactCue` (a 180,
 * a win) plays around that player's card.
 */
export default function PlayerList({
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
            <ActivePlayerCard
              ref={activeCardRef}
              game={game}
              scrollMarginBottom={scrollMarginBottom}
            />
          ) : (
            <PlayerRow game={game} playerIndex={playerIndex} />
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
