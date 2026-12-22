import type { Dart } from "@/domain/core/dart";
import type { Game } from "@/domain/game/gameMode";
import WinnerBanner from "@/features/play/common/WinnerBanner";
import KillerGameView from "@/features/play/killer/KillerGameView";
import X01GameView from "@/features/play/x01/X01GameView";

/** The game screen for whichever mode is being played, with the winner shown big once it's won. */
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
      <WinnerBanner game={game} />
    </>
  );
}
