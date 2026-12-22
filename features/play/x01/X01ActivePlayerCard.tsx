import type { Ref } from "react";
import { dartScore, DARTS_PER_TURN } from "@/domain/core/dart";
import { lastTurnInLeg, type X01Game } from "@/domain/x01/x01Game";
import { useMessages } from "@/shared/i18n/useMessages";
import DartSlots from "@/features/play/common/DartSlots";
import CheckoutHint from "./CheckoutHint";
import LastTurn from "./LastTurn";
import LegsAndSets from "./LegsAndSets";

/** The thrower's expanded card: score, this turn's darts, checkout, last turn. */
export default function X01ActivePlayerCard({
  game,
  ref,
  scrollMarginBottom,
}: {
  game: X01Game;
  ref: Ref<HTMLDivElement>;
  scrollMarginBottom: number;
}) {
  const messages = useMessages();
  const player = game.players[game.currentPlayer];
  const turnScore = game.currentDarts.reduce((total, dart) => total + dartScore(dart), 0);
  const lastTurn = lastTurnInLeg(game, game.currentPlayer);

  return (
    <div
      ref={ref}
      style={{ scrollMarginBottom }}
      className="scroll-mt-4 rounded-2xl border border-emerald-500 bg-white p-4 ring-2 ring-emerald-500/20 dark:border-emerald-600 dark:bg-zinc-900"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-base font-semibold">
          <span className="text-emerald-500">▸ </span>
          {player.name}
        </span>
        <LegsAndSets format={game.format} player={player} />
      </div>

      <div className="mt-1 flex items-end justify-between gap-3">
        <span className="text-5xl font-bold tabular-nums tracking-tight">{player.remaining}</span>
        <div className="flex flex-col items-end gap-1">
          <DartSlots darts={game.currentDarts} />
          <span className="text-xs text-zinc-500">
            {messages.game.thisTurn}{" "}
            <span className="font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
              {turnScore}
            </span>
          </span>
        </div>
      </div>

      <CheckoutHint
        remaining={player.remaining}
        dartsLeft={DARTS_PER_TURN - game.currentDarts.length}
        outRule={game.outRule}
      />
      {lastTurn && <LastTurn turn={lastTurn} />}
    </div>
  );
}
