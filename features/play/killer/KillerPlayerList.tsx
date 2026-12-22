import { useMemo } from "react";
import { killerPlaces, type KillerGame } from "@/domain/killer/killerGame";
import { useScrollIntoViewOnChange } from "@/shared/hooks/useScrollIntoViewOnChange";
import CardImpact from "@/features/play/effects/CardImpact";
import type { ImpactCue } from "@/features/play/effects/impactAnimation";
import KillerPlayerCard from "./KillerPlayerCard";
import { currentTurnShots, holesOn } from "./killerShots";

/**
 * Every player in throwing order, the thrower's card expanded and scrolled
 * into view above the pinned keypad. Once the game is over, each card shows
 * its final place. A killer's shots this turn leave bullet holes in the cards
 * they hit. An `impactCue` (a shot, the win) plays around that player's card.
 */
export default function KillerPlayerList({
  game,
  impactCue,
  scrollMarginBottom,
}: {
  game: KillerGame;
  impactCue: ImpactCue | null;
  scrollMarginBottom: number;
}) {
  const activeCardRef = useScrollIntoViewOnChange<HTMLDivElement>(
    `${game.currentPlayer}/${game.turns.length}/${scrollMarginBottom}`,
  );
  const isPlaying = game.phase === "playing";
  const places = useMemo(() => (isPlaying ? null : killerPlaces(game)), [game, isPlaying]);
  const shots = useMemo(() => currentTurnShots(game), [game]);

  return (
    <div className="space-y-2">
      {game.players.map((player, playerIndex) => {
        const isActive = isPlaying && playerIndex === game.currentPlayer;
        return (
          <div key={player.id} className="relative">
            <KillerPlayerCard
              game={game}
              playerIndex={playerIndex}
              isActive={isActive}
              place={places ? places[playerIndex] : null}
              holes={holesOn(shots, playerIndex)}
              ref={isActive ? activeCardRef : undefined}
              scrollMarginBottom={isActive ? scrollMarginBottom : undefined}
            />
            {impactCue?.playerIndex === playerIndex && (
              <CardImpact
                key={impactCue.id}
                palette={impactCue.palette}
                strength={impactCue.strength}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
