import type { Dart } from "@/lib/darts";
import { isVictoryEvent, type Game } from "@/lib/gameMode";
import KillerGameView from "./KillerGameView";
import VictoryFireworks from "./VictoryFireworks";
import X01GameView from "./X01GameView";

/** The game screen for whichever mode is being played, with fireworks the moment it's won. */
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
  const modeView =
    game.mode === "killer" ? (
      <KillerGameView
        game={game}
        canUndo={canUndo}
        onDart={onDart}
        onUndo={onUndo}
        onEndGame={onEndGame}
        onRematch={onRematch}
      />
    ) : (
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

  return (
    <>
      {modeView}
      {isVictoryEvent(game) && <VictoryFireworks />}
    </>
  );
}
