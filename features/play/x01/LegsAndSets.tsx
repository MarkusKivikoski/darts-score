import type { GamePlayer } from "@/domain/x01/x01Game";
import type { MatchFormat } from "@/domain/x01/x01Rules";
import { useMessages } from "@/shared/i18n/useMessages";

/** "Sets 1 · Legs 2" — only the counters the match format actually uses. */
export default function LegsAndSets({
  format,
  player,
}: {
  format: MatchFormat;
  player: GamePlayer;
}) {
  const messages = useMessages();
  if (format.kind === "single") return null;
  return (
    <span className="flex shrink-0 items-center gap-2 text-xs text-zinc-500">
      {format.kind === "sets" && (
        <span>
          {messages.game.sets}{" "}
          <span className="font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
            {player.sets}
          </span>
        </span>
      )}
      <span>
        {messages.game.legs}{" "}
        <span className="font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
          {player.legs}
        </span>
      </span>
    </span>
  );
}
