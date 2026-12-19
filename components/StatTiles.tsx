import type { StatRow } from "@/lib/statsCopy";
import { CARD_CLASS } from "@/lib/constants";

/** The headline numbers for one player, as big figures. */
export default function StatTiles({ tiles }: { tiles: StatRow[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {tiles.map((tile) => (
        <div key={tile.label} className={`${CARD_CLASS} px-4 py-3`}>
          <div className="text-xs text-zinc-500">{tile.label}</div>
          <div className="mt-1 text-2xl font-bold tabular-nums tracking-tight">{tile.value}</div>
        </div>
      ))}
    </div>
  );
}
