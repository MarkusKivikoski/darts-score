"use client";

import { useMemo } from "react";
import type { SavedGame } from "@/lib/gameHistory";
import { lifetimeDarts, type PlayerLifetime } from "@/lib/lifetimeStats";
import { playerGroups, playerTiles } from "@/lib/lifetimeStatsCopy";
import DoublesBreakdown from "./DoublesBreakdown";
import HotZoneCard from "./HotZoneCard";
import StatSection from "./StatSection";
import StatTiles from "./StatTiles";
import { useMessages } from "@/hooks/useMessages";

/** One player's tab: their games and wins, then X01 scoring, finishing, doubles and hot zones. */
export default function PlayerLifetimePanel({
  lifetime,
  history,
}: {
  lifetime: PlayerLifetime;
  history: SavedGame[];
}) {
  const messages = useMessages();
  const playerId = lifetime.player.id;
  const darts = useMemo(() => lifetimeDarts(history, playerId), [history, playerId]);
  const doubles = lifetime.x01?.doubles ?? [];

  return (
    <>
      <StatTiles tiles={playerTiles(lifetime, messages)} />
      {playerGroups(lifetime, messages).map((group) => (
        <StatSection key={group.title} title={group.title} rows={group.rows} />
      ))}
      {!lifetime.x01 && <p className="text-sm text-zinc-500">{messages.lifetime.noX01}</p>}
      {doubles.length > 0 && <DoublesBreakdown doubles={doubles} />}
      {darts.length > 0 && <HotZoneCard key={playerId} darts={darts} />}
    </>
  );
}
