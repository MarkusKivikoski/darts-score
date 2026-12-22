import type { GamePlayer } from "@/domain/x01/x01Game";
import type { PlayerStats } from "@/domain/x01/x01Stats";
import { useMessages } from "@/shared/i18n/useMessages";
import { CARD_CLASS } from "@/shared/ui/styles";
import { comparisonRows } from "@/features/stats/common/statsCopy";

const LEADER_CELL_CLASS = "font-bold text-emerald-700 dark:text-emerald-400";

/** Key numbers for every player side by side; the leader of each row is highlighted. */
export default function StatsComparisonTable({
  players,
  allStats,
}: {
  players: GamePlayer[];
  allStats: PlayerStats[];
}) {
  const messages = useMessages();
  return (
    <section className={`${CARD_CLASS} p-4`}>
      <h2 className="mb-2 text-sm font-semibold">{messages.stats.atAGlance}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-zinc-500">
              <th scope="col" className="py-1.5 pr-3 text-left font-normal">
                <span className="sr-only">{messages.stats.statColumn}</span>
              </th>
              {players.map((player) => (
                <th key={player.id} scope="col" className="max-w-24 truncate px-2 py-1.5 text-right font-medium">
                  {player.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {comparisonRows(allStats, messages).map((row) => (
              <tr key={row.label}>
                <th scope="row" className="whitespace-nowrap py-1.5 pr-3 text-left font-normal text-zinc-600 dark:text-zinc-400">
                  {row.label}
                </th>
                {row.values.map((value, playerIndex) => (
                  <td
                    key={players[playerIndex].id}
                    className={`px-2 py-1.5 text-right tabular-nums ${
                      row.leaderIndexes.includes(playerIndex) ? LEADER_CELL_CLASS : ""
                    }`}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
