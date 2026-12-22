"use client";

import { useMemo } from "react";
import type { SavedGame } from "@/domain/history/gameHistory";
import { lifetimeDarts, type PlayerLifetime } from "@/domain/history/lifetimeStats";
import { useMessages } from "@/shared/i18n/useMessages";
import DoublesBreakdown from "@/features/stats/common/DoublesBreakdown";
import HotZoneCard from "@/features/stats/common/HotZoneCard";
import StatSection from "@/features/stats/common/StatSection";
import StatTiles from "@/features/stats/common/StatTiles";
import { playerGroups, playerTiles } from "./lifetimeStatsCopy";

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
