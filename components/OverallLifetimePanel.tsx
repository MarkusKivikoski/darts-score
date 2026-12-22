import type { LifetimeStats } from "@/lib/lifetimeStats";
import { overallGroups, overallTiles } from "@/lib/lifetimeStatsCopy";
import LifetimeLeaderboard from "./LifetimeLeaderboard";
import StatSection from "./StatSection";
import StatTiles from "./StatTiles";
import { useMessages } from "@/hooks/useMessages";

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
