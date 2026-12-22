import type { PlayerLifetime } from "@/domain/history/lifetimeStats";
import { useMessages } from "@/shared/i18n/useMessages";
import { CARD_CLASS } from "@/shared/ui/styles";
import { leaderboardRows } from "./lifetimeStatsCopy";

const HEADER_CELL_CLASS = "px-2 py-1.5 text-right font-medium";
const VALUE_CELL_CLASS = "whitespace-nowrap px-2 py-1.5 text-right tabular-nums";

/** Every player's games, wins and lifetime average side by side; tap a name for the details. */
export default function LifetimeLeaderboard({
  players,
  onSelectPlayer,
}: {
  players: PlayerLifetime[];
  onSelectPlayer: (playerId: string) => void;
}) {
  const messages = useMessages();
  const { groups, labels } = messages.lifetime;
  return (
    <section className={`${CARD_CLASS} p-4`}>
      <h2 className="mb-2 text-sm font-semibold">{groups.players}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-zinc-500">
              <th scope="col" className="py-1.5 pr-3 text-left font-medium">
                {labels.player}
              </th>
              <th scope="col" className={HEADER_CELL_CLASS}>{labels.games}</th>
              <th scope="col" className={HEADER_CELL_CLASS}>{labels.wins}</th>
              <th scope="col" className={HEADER_CELL_CLASS}>{labels.average}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {leaderboardRows(players, messages).map((row) => (
              <tr key={row.id}>
                <th scope="row" className="max-w-32 truncate py-1.5 pr-3 text-left font-normal">
                  <button
                    type="button"
                    onClick={() => onSelectPlayer(row.id)}
                    className="max-w-full truncate text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    {row.name}
                  </button>
                </th>
                <td className={VALUE_CELL_CLASS}>{row.games}</td>
                <td className={VALUE_CELL_CLASS}>{row.wins}</td>
                <td className={VALUE_CELL_CLASS}>{row.average}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
