import type { PlayerRef } from "@/domain/core/players";
import { useMessages } from "@/shared/i18n/useMessages";

const MOVE_BUTTON_CLASS =
  "flex h-7 w-7 items-center justify-center rounded-md border border-zinc-300 disabled:opacity-30 dark:border-zinc-700";

/** The selected players in throwing order, with reorder and shuffle controls. */
export default function ThrowingOrder({
  players,
  onMove,
  onRandomize,
}: {
  players: PlayerRef[];
  onMove: (index: number, offset: number) => void;
  onRandomize: () => void;
}) {
  const messages = useMessages();
  return (
    <div className="mt-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {messages.setup.throwingOrder}
        </span>
        <button
          type="button"
          onClick={onRandomize}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          {messages.setup.randomize}
        </button>
      </div>
      <ol className="space-y-1.5">
        {players.map((player, index) => (
          <li
            key={player.id}
            className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-800/50"
          >
            <span className="w-5 font-semibold tabular-nums text-zinc-400">{index + 1}</span>
            <span className="flex-1 font-medium">{player.name}</span>
            <button
              type="button"
              onClick={() => onMove(index, -1)}
              disabled={index === 0}
              className={MOVE_BUTTON_CLASS}
              aria-label={messages.setup.moveUp}
            >
              ↑
            </button>
            <button
              type="button"
              onClick={() => onMove(index, 1)}
              disabled={index === players.length - 1}
              className={MOVE_BUTTON_CLASS}
              aria-label={messages.setup.moveDown}
            >
              ↓
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
