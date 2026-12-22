import type { Ref } from "react";
import { placeLabel } from "@/domain/game/gameCopy";
import { aimHint } from "@/domain/killer/killerCopy";
import { isPlayerOut, killerMaxHealth, type KillerGame } from "@/domain/killer/killerGame";
import { useMessages } from "@/shared/i18n/useMessages";
import DartSlots from "@/features/play/common/DartSlots";
import { EVENT_TONE_CLASSES } from "@/shared/ui/eventToneClasses";
import BulletCount from "./BulletCount";
import BulletHoles from "./BulletHoles";
import HealthHearts from "./HealthHearts";
import PixelGravestone from "./PixelGravestone";
import type { BulletHole } from "./killerShots";

const ACTIVE_CARD_CLASS =
  "border-emerald-500 bg-white p-4 ring-2 ring-emerald-500/20 dark:border-emerald-600 dark:bg-zinc-900";
/** A killer's turn: outlined in the killer badge's amber instead of emerald. */
const ACTIVE_KILLER_CARD_CLASS =
  "border-amber-300 bg-white p-4 ring-2 ring-amber-300/40 dark:border-amber-800 dark:bg-zinc-900 dark:ring-amber-800/40";
const WAITING_CARD_CLASS = "border-zinc-200 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900";
const CHAMPION_CARD_CLASS =
  "border-emerald-500 bg-emerald-50 px-4 py-2.5 dark:border-emerald-600 dark:bg-emerald-950/40";
const OUT_CARD_CLASS =
  "border-zinc-200 bg-zinc-50 px-4 py-2.5 opacity-60 dark:border-zinc-800 dark:bg-zinc-800/40";

const ACTIVE_MARKER_CLASS = "text-emerald-500";
const ACTIVE_KILLER_MARKER_CLASS = "text-amber-400 dark:text-amber-700";

const SECTOR_BADGE_CLASS =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-lg font-bold tabular-nums text-white dark:bg-zinc-100 dark:text-zinc-900";
/** Same amber as the "knocks out" status line: a killer is the threat. */
const KILLER_BADGE_CLASS = `shrink-0 rounded-md border px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${EVENT_TONE_CLASSES.bust}`;

type CardState = { isActive: boolean; isKiller: boolean; isOut: boolean; place: number | null };

function cardClass({ isActive, isKiller, isOut, place }: CardState): string {
  if (isActive) return isKiller ? ACTIVE_KILLER_CARD_CLASS : ACTIVE_CARD_CLASS;
  if (place === 1) return CHAMPION_CARD_CLASS;
  return isOut ? OUT_CARD_CLASS : WAITING_CARD_CLASS;
}

/**
 * One player: their number, name, killer badge and health, and any bullet
 * holes a killer put in them this turn. The thrower's card also shows this
 * turn's darts and what to aim for — and, for a killer, the bullets left.
 */
export default function KillerPlayerCard({
  game,
  playerIndex,
  isActive,
  place,
  holes,
  ref,
  scrollMarginBottom,
}: {
  game: KillerGame;
  playerIndex: number;
  isActive: boolean;
  /** Final place once the game is over, otherwise null. */
  place: number | null;
  holes: BulletHole[];
  ref?: Ref<HTMLDivElement>;
  scrollMarginBottom?: number;
}) {
  const messages = useMessages();
  const player = game.players[playerIndex];
  const isOut = isPlayerOut(player);
  const isKiller = player.isKiller;

  return (
    <div
      ref={ref}
      style={{ scrollMarginBottom }}
      className={`relative scroll-mt-4 rounded-2xl border ${cardClass({ isActive, isKiller, isOut, place })}`}
    >
      <div className="flex items-center gap-3">
        {place !== null && (
          <span className="shrink-0 text-sm font-semibold text-zinc-500">
            {placeLabel(place, messages)}
          </span>
        )}
        <span className={SECTOR_BADGE_CLASS}>{player.sector}</span>
        <span className="min-w-0 flex-1 truncate font-semibold">
          {isActive && (
            <span className={isKiller ? ACTIVE_KILLER_MARKER_CLASS : ACTIVE_MARKER_CLASS}>▸ </span>
          )}
          {player.name}
        </span>
        {isKiller && <span className={KILLER_BADGE_CLASS}>{messages.killer.killerBadge}</span>}
        {isOut ? (
          <PixelGravestone />
        ) : (
          <HealthHearts health={player.health} max={killerMaxHealth(game)} />
        )}
      </div>

      {isActive && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="min-w-0 truncate text-sm text-zinc-600 dark:text-zinc-300">
            {aimHint(game, playerIndex, messages)}
          </span>
          <span className="flex shrink-0 items-center gap-3">
            {isKiller && <BulletCount dartsThrown={game.currentDarts.length} />}
            <DartSlots darts={game.currentDarts} />
          </span>
        </div>
      )}

      <BulletHoles holes={holes} />
    </div>
  );
}
