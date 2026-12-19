import type { Ref } from "react";
import { isPlayerOut, killerMaxHealth, type KillerGame } from "@/lib/killerGame";
import { aimHint } from "@/lib/killerCopy";
import { placeLabel } from "@/lib/copy";
import DartSlots from "./DartSlots";
import HealthPips from "./HealthPips";
import { useMessages } from "@/hooks/useMessages";

const ACTIVE_CARD_CLASS =
  "border-emerald-500 bg-white p-4 ring-2 ring-emerald-500/20 dark:border-emerald-600 dark:bg-zinc-900";
const WAITING_CARD_CLASS = "border-zinc-200 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900";
const CHAMPION_CARD_CLASS =
  "border-emerald-500 bg-emerald-50 px-4 py-2.5 dark:border-emerald-600 dark:bg-emerald-950/40";
const OUT_CARD_CLASS =
  "border-zinc-200 bg-zinc-50 px-4 py-2.5 opacity-60 dark:border-zinc-800 dark:bg-zinc-800/40";

const SECTOR_BADGE_CLASS =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-lg font-bold tabular-nums text-white dark:bg-zinc-100 dark:text-zinc-900";
const KILLER_BADGE_CLASS =
  "shrink-0 rounded-md bg-emerald-600 px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-white";

function cardClass(isActive: boolean, isOut: boolean, place: number | null): string {
  if (isActive) return ACTIVE_CARD_CLASS;
  if (place === 1) return CHAMPION_CARD_CLASS;
  return isOut ? OUT_CARD_CLASS : WAITING_CARD_CLASS;
}

/**
 * One player: their number, name, killer badge and health. The thrower's card
 * also shows this turn's darts and what to aim for.
 */
export default function KillerPlayerCard({
  game,
  playerIndex,
  isActive,
  place,
  ref,
  scrollMarginBottom,
}: {
  game: KillerGame;
  playerIndex: number;
  isActive: boolean;
  /** Final place once the game is over, otherwise null. */
  place: number | null;
  ref?: Ref<HTMLDivElement>;
  scrollMarginBottom?: number;
}) {
  const messages = useMessages();
  const player = game.players[playerIndex];
  const isOut = isPlayerOut(player);

  return (
    <div
      ref={ref}
      style={{ scrollMarginBottom }}
      className={`scroll-mt-4 rounded-2xl border ${cardClass(isActive, isOut, place)}`}
    >
      <div className="flex items-center gap-3">
        {place !== null && (
          <span className="shrink-0 text-sm font-semibold text-zinc-500">
            {placeLabel(place, messages)}
          </span>
        )}
        <span className={SECTOR_BADGE_CLASS}>{player.sector}</span>
        <span className="min-w-0 flex-1 truncate font-semibold">
          {isActive && <span className="text-emerald-500">▸ </span>}
          {player.name}
        </span>
        {player.isKiller && <span className={KILLER_BADGE_CLASS}>{messages.killer.killerBadge}</span>}
        {isOut ? (
          <span className="shrink-0 text-xs font-semibold uppercase text-zinc-500">
            {messages.killer.out}
          </span>
        ) : (
          <HealthPips health={player.health} max={killerMaxHealth(game)} />
        )}
      </div>

      {isActive && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="min-w-0 truncate text-sm text-zinc-600 dark:text-zinc-300">
            {aimHint(game, playerIndex, messages)}
          </span>
          <DartSlots darts={game.currentDarts} />
        </div>
      )}
    </div>
  );
}
