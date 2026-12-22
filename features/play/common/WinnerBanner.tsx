"use client";

import { gameStatus } from "@/domain/game/gameCopy";
import { isVictoryEvent, type Game } from "@/domain/game/gameMode";
import { useMessages } from "@/shared/i18n/useMessages";

/** Centred over the screen; taps pass through to whatever is underneath. */
const WINNER_LAYER_CLASS =
  "pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-6";

/** The winning player's green, as on their card — solid so the list doesn't show through. */
const WINNER_CARD_CLASS =
  "max-w-sm animate-winner-pop rounded-2xl border-2 border-emerald-500 bg-emerald-50 px-6 py-5 text-center text-3xl font-bold leading-tight text-emerald-800 shadow-xl motion-reduce:animate-none sm:text-4xl dark:border-emerald-600 dark:bg-emerald-950 dark:text-emerald-200";

/**
 * "🏆 Name wins!" big in the middle of the screen, the moment the game is won
 * (any mode) — in place of the status line above the buttons, which steps
 * aside meanwhile (see `StatusStrip`).
 */
export default function WinnerBanner({ game }: { game: Game }) {
  const messages = useMessages();
  if (!isVictoryEvent(game)) return null;

  return (
    <div className={WINNER_LAYER_CLASS}>
      <div role="status" aria-live="polite" className={WINNER_CARD_CLASS}>
        {gameStatus(game, messages).text}
      </div>
    </div>
  );
}
