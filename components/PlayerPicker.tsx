import type { GamePlayer } from "@/lib/dartsGame";

const TAB_CLASS =
  "shrink-0 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors";
const ACTIVE_TAB_CLASS = "border-emerald-600 bg-emerald-600 text-white";
const IDLE_TAB_CLASS =
  "border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

/** One tab per player; picks whose detailed stats show below. */
export default function PlayerPicker({
  players,
  selectedIndex,
  onSelect,
}: {
  players: GamePlayer[];
  selectedIndex: number;
  onSelect: (playerIndex: number) => void;
}) {
  return (
    <div role="tablist" className="flex gap-1.5 overflow-x-auto pb-1">
      {players.map((player, playerIndex) => (
        <button
          key={player.name}
          type="button"
          role="tab"
          aria-selected={playerIndex === selectedIndex}
          onClick={() => onSelect(playerIndex)}
          className={`${TAB_CLASS} ${playerIndex === selectedIndex ? ACTIVE_TAB_CLASS : IDLE_TAB_CLASS}`}
        >
          {player.name}
        </button>
      ))}
    </div>
  );
}
