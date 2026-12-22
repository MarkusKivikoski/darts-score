import type { LifetimeStats } from "@/domain/history/lifetimeStats";
import { useMessages } from "@/shared/i18n/useMessages";
import StatSection from "@/features/stats/common/StatSection";
import StatTiles from "@/features/stats/common/StatTiles";
import LifetimeLeaderboard from "./LifetimeLeaderboard";
import { overallGroups, overallTiles } from "./lifetimeStatsCopy";

/** The "All" tab: totals across every saved game, everyone side by side, and the records. */
export default function OverallLifetimePanel({
  stats,
  onSelectPlayer,
}: {
  stats: LifetimeStats;
  onSelectPlayer: (playerId: string) => void;
}) {
  const messages = useMessages();
  return (
    <>
      <StatTiles tiles={overallTiles(stats.overall, messages)} />
      <LifetimeLeaderboard players={stats.players} onSelectPlayer={onSelectPlayer} />
      {overallGroups(stats.overall, stats.players.length, messages).map((group) => (
        <StatSection key={group.title} title={group.title} rows={group.rows} />
      ))}
    </>
  );
}
