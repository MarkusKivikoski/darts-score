"use client";

import { useMemo, useState } from "react";
import type { X01Game } from "@/lib/dartsGame";
import { matchStats, playerDarts } from "@/lib/dartsStats";
import { matchSummary } from "@/lib/copy";
import { statGroups, statTiles } from "@/lib/statsCopy";
import { TOP_BAR_BUTTON_CLASS } from "@/lib/constants";
import DoublesBreakdown from "./DoublesBreakdown";
import HotZoneCard from "./HotZoneCard";
import StatSection from "./StatSection";
import StatsComparisonTable from "./StatsComparisonTable";
import StatTiles from "./StatTiles";
import TabPicker from "./TabPicker";
import { useMessages } from "@/hooks/useMessages";

/**
 * The whole stats screen for one game — in progress, just finished, or from
 * history. Stats are derived from the game on every change, so undo needs
 * nothing special.
 */
export default function StatsView({
  game,
  backLabel,
  onBack,
}: {
  game: X01Game;
  backLabel: string;
  onBack: () => void;
}) {
  const messages = useMessages();
  const allStats = useMemo(() => matchStats(game), [game]);
  const [selectedPlayer, setSelectedPlayer] = useState(0);
  const darts = useMemo(() => playerDarts(game, selectedPlayer), [game, selectedPlayer]);
  const stats = allStats[selectedPlayer];
  const doubles = stats.finishing.doubles ?? [];
  const isMultiLeg = game.format.kind !== "single";

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
        <button type="button" onClick={onBack} className={TOP_BAR_BUTTON_CLASS}>
          {backLabel}
        </button>
        <span className="min-w-0 truncate">{matchSummary(game, messages)}</span>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">{messages.stats.title}</h1>

      {game.players.length > 1 && (
        <StatsComparisonTable players={game.players} allStats={allStats} />
      )}
      {game.players.length > 1 && (
        <TabPicker
          tabs={game.players.map((player) => ({ id: player.id, label: player.name }))}
          selectedId={game.players[selectedPlayer].id}
          onSelect={(playerId) =>
            setSelectedPlayer(game.players.findIndex((player) => player.id === playerId))
          }
        />
      )}

      {stats.dartsThrown === 0 ? (
        <p className="text-sm text-zinc-500">{messages.stats.noDarts}</p>
      ) : (
        <>
          <StatTiles tiles={statTiles(stats, messages)} />
          {statGroups(stats, isMultiLeg, messages).map((group) => (
            <StatSection key={group.title} title={group.title} rows={group.rows} />
          ))}
          {doubles.length > 0 && <DoublesBreakdown doubles={doubles} />}
          <HotZoneCard key={selectedPlayer} darts={darts} />
        </>
      )}
    </div>
  );
}
