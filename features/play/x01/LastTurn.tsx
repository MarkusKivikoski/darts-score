import { dartLabel } from "@/domain/core/dart";
import type { TurnRecord } from "@/domain/x01/x01Game";
import { useMessages } from "@/shared/i18n/useMessages";

/**
 * "card" — the thrower's card: "Last: T20 20 5 (85)" on its own line.
 * "row" — a collapsed player row: just the darts and total, tucked under the name.
 */
type LastTurnVariant = "card" | "row";

const VARIANT_CLASSES: Record<LastTurnVariant, string> = {
  card: "mt-2 gap-1.5",
  row: "mt-0.5 gap-1",
};

/** The player's previous turn this leg, dart by dart. */
export default function LastTurn({
  turn,
  variant = "card",
}: {
  turn: TurnRecord;
  variant?: LastTurnVariant;
}) {
  const messages = useMessages();
  return (
    <div className={`flex flex-wrap items-center text-xs text-zinc-400 ${VARIANT_CLASSES[variant]}`}>
      {variant === "card" && <span>{messages.game.last}:</span>}
      {turn.darts.map((dart, dartIndex) => (
        <span
          key={dartIndex}
          className="rounded bg-zinc-100 px-1.5 py-0.5 font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
        >
          {dartLabel(dart)}
        </span>
      ))}
      <span className="font-semibold tabular-nums">
        {turn.isBust ? messages.game.bust : `(${turn.scored})`}
      </span>
    </div>
  );
}
