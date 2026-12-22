import { gameSummary, placeLabel } from "@/domain/game/gameCopy";
import type { GameSummary, SavedGame } from "@/domain/history/gameHistory";
import { useMessages } from "@/shared/i18n/useMessages";

const AVERAGE_DECIMALS = 1;

/** One finished game: when, how it was played, the finishing order and (X01) the winner's average. */
export default function HistoryGameRow({
  saved,
  summary,
  onOpen,
  onDelete,
}: {
  saved: SavedGame;
  summary: GameSummary;
  /** Absent for games with no stats screen (Killer). */
  onOpen?: () => void;
  onDelete: () => void;
}) {
  const messages = useMessages();
  const average = messages.format.decimal(summary.winnerAverage, AVERAGE_DECIMALS);

  function handleDelete() {
    if (window.confirm(messages.history.confirmDelete)) onDelete();
  }

  return (
    <li className="flex items-start gap-2 py-3">
      <button
        type="button"
        onClick={onOpen}
        disabled={!onOpen}
        className="min-w-0 flex-1 text-left disabled:cursor-default"
      >
        <div className="truncate text-xs text-zinc-500">
          <span className="tabular-nums">{messages.format.time(saved.finishedAt)}</span>
          {" · "}
          {gameSummary(saved.game, messages)}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-sm">
          {summary.placings.map((placing) => (
            <span key={placing.playerId} className={placing.place === 1 ? "font-semibold" : ""}>
              {placing.place !== null && <span className="mr-1">{placeLabel(placing.place, messages)}</span>}
              {placing.name}
            </span>
          ))}
        </div>
        {summary.winnerName && average && (
          <div className="mt-0.5 text-xs tabular-nums text-zinc-400">
            {messages.history.winnerAverage(summary.winnerName, average)}
          </div>
        )}
      </button>
      <button
        type="button"
        onClick={handleDelete}
        aria-label={messages.history.deleteGame}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
      >
        ×
      </button>
    </li>
  );
}
