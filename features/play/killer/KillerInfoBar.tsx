"use client";

import { killerSummary, roundLabel } from "@/domain/killer/killerCopy";
import { currentDamageLevel, type KillerGame } from "@/domain/killer/killerGame";
import { useMessages } from "@/shared/i18n/useMessages";
import { TOP_BAR_BUTTON_CLASS } from "@/shared/ui/styles";

/** Damage is normally ×1; anything higher gets the amber warning colour. */
const BASE_DAMAGE_LEVEL = 1;

const DAMAGE_UP_BADGE_CLASS =
  "rounded-md bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300";

/**
 * Rules, round and damage level, plus "End game" — kept up here, away from
 * the keypad, so a stray tap while scoring can't end the game.
 */
export default function KillerInfoBar({
  game,
  onEndGame,
}: {
  game: KillerGame;
  onEndGame: () => void;
}) {
  const messages = useMessages();
  const level = currentDamageLevel(game);

  function handleEndClick() {
    if (window.confirm(messages.game.confirmEndGame)) onEndGame();
  }

  return (
    <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
      <span className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 truncate">{killerSummary(game.rules, messages)}</span>
        <span className="shrink-0 tabular-nums">{roundLabel(game, messages)}</span>
        {level > BASE_DAMAGE_LEVEL && (
          <span className={`shrink-0 tabular-nums ${DAMAGE_UP_BADGE_CLASS}`}>
            {messages.killer.damage(level)}
          </span>
        )}
      </span>
      {game.phase === "playing" && (
        <button type="button" onClick={handleEndClick} className={TOP_BAR_BUTTON_CLASS}>
          {messages.game.endGame}
        </button>
      )}
    </div>
  );
}
