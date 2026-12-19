"use client";

import type { GameState } from "@/lib/dartsGame";
import { matchSummary } from "@/lib/copy";
import { TOP_BAR_BUTTON_CLASS } from "@/lib/constants";
import { useMessages } from "@/hooks/useMessages";

/**
 * Match settings plus the stats and "end" controls, kept up here — well away
 * from the keypad — so a stray tap while scoring can't end the game.
 */
export default function GameInfoBar({
  game,
  onEndGame,
  onStopPlayingOn,
  onShowStats,
}: {
  game: GameState;
  onEndGame: () => void;
  onStopPlayingOn: () => void;
  onShowStats: () => void;
}) {
  const messages = useMessages();
  const endAction =
    game.phase === "playing"
      ? { label: messages.game.endGame, question: messages.game.confirmEndGame, onConfirm: onEndGame }
      : game.phase === "placesPlay"
        ? { label: messages.game.stopPlayingOn, question: messages.game.confirmStopPlayingOn, onConfirm: onStopPlayingOn }
        : null;

  function handleEndClick() {
    if (endAction && window.confirm(endAction.question)) endAction.onConfirm();
  }

  return (
    <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
      <span className="min-w-0 truncate">{matchSummary(game, messages)}</span>
      <div className="flex shrink-0 gap-1.5">
        <button type="button" onClick={onShowStats} className={TOP_BAR_BUTTON_CLASS}>
          {messages.stats.openStats}
        </button>
        {endAction && (
          <button type="button" onClick={handleEndClick} className={TOP_BAR_BUTTON_CLASS}>
            {endAction.label}
          </button>
        )}
      </div>
    </div>
  );
}
