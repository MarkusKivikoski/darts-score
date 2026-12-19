import type { Dart } from "@/lib/darts";
import type { Game } from "@/lib/gameMode";
import KillerGameView from "./KillerGameView";
import X01GameView from "./X01GameView";

/** The game screen for whichever mode is being played. */
export default function GameView({
  game,
  canUndo,
  onDart,
  onUndo,
  onPlayOn,
  onShowStandings,
  onEndGame,
  onRematch,
  onShowStats,
}: {
  game: Game;
  canUndo: boolean;
  onDart: (dart: Dart) => void;
  onUndo: () => void;
  onPlayOn: () => void;
  onShowStandings: () => void;
  onEndGame: () => void;
  onRematch: () => void;
  onShowStats: () => void;
}) {
  if (game.mode === "killer") {
    return (
      <KillerGameView
        game={game}
        canUndo={canUndo}
        onDart={onDart}
        onUndo={onUndo}
        onEndGame={onEndGame}
        onRematch={onRematch}
      />
    );
  }
  return (
    <X01GameView
      game={game}
      canUndo={canUndo}
      onDart={onDart}
      onUndo={onUndo}
      onPlayOn={onPlayOn}
      onShowStandings={onShowStandings}
      onEndGame={onEndGame}
      onRematch={onRematch}
      onShowStats={onShowStats}
    />
  );
}
