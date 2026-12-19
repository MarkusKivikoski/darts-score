import { useMemo } from "react";
import { killerPlaces, type KillerGame } from "@/lib/killerGame";
import { useScrollIntoViewOnChange } from "@/hooks/useScrollIntoViewOnChange";
import KillerPlayerCard from "./KillerPlayerCard";

/**
 * Every player in throwing order, the thrower's card expanded and scrolled
 * into view above the pinned keypad. Once the game is over, each card shows
 * its final place.
 */
export default function KillerPlayerList({
  game,
  scrollMarginBottom,
}: {
  game: KillerGame;
  scrollMarginBottom: number;
}) {
  const activeCardRef = useScrollIntoViewOnChange<HTMLDivElement>(
    `${game.currentPlayer}/${game.turns.length}/${scrollMarginBottom}`,
  );
  const isPlaying = game.phase === "playing";
  const places = useMemo(() => (isPlaying ? null : killerPlaces(game)), [game, isPlaying]);

  return (
    <div className="space-y-2">
      {game.players.map((player, playerIndex) => {
        const isActive = isPlaying && playerIndex === game.currentPlayer;
        return (
          <KillerPlayerCard
            key={player.id}
            game={game}
            playerIndex={playerIndex}
            isActive={isActive}
            place={places ? places[playerIndex] : null}
            ref={isActive ? activeCardRef : undefined}
            scrollMarginBottom={isActive ? scrollMarginBottom : undefined}
          />
        );
      })}
    </div>
  );
}
