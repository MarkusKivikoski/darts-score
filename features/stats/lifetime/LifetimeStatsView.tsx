"use client";

import { useMemo, useState } from "react";
import type { SavedGame } from "@/domain/history/gameHistory";
import { lifetimeStats } from "@/domain/history/lifetimeStats";
import { useMessages } from "@/shared/i18n/useMessages";
import TabPicker from "@/shared/ui/TabPicker";
import { TOP_BAR_BUTTON_CLASS } from "@/shared/ui/styles";
import OverallLifetimePanel from "./OverallLifetimePanel";
import PlayerLifetimePanel from "./PlayerLifetimePanel";

/** The "All" tab's ID; player IDs are UUIDs or "name:…", so it can't clash with one. */
const OVERALL_TAB_ID = "overall";

/**
 * Lifetime stats from every finished game in history: an "All" tab with the
 * totals and records, then one tab per player. Worked out afresh from
 * history, so deleting or importing games shows up at once.
 */
export default function LifetimeStatsView({
  history,
  onBack,
}: {
  history: SavedGame[];
  onBack: () => void;
}) {
  const messages = useMessages();
  const stats = useMemo(() => lifetimeStats(history), [history]);
  const [selectedId, setSelectedId] = useState(OVERALL_TAB_ID);
  // Falls back to "All" if the selected player's games have all been deleted.
  const selectedPlayer = stats.players.find((lifetime) => lifetime.player.id === selectedId);
  const tabs = [
    { id: OVERALL_TAB_ID, label: messages.lifetime.everyone },
    ...stats.players.map((lifetime) => ({ id: lifetime.player.id, label: lifetime.player.name })),
  ];

  function handleSelectPlayer(playerId: string) {
    setSelectedId(playerId);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
        <button type="button" onClick={onBack} className={TOP_BAR_BUTTON_CLASS}>
          {messages.lifetime.back}
        </button>
        <span className="tabular-nums">{messages.lifetime.basis(history.length)}</span>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">{messages.lifetime.title}</h1>

      {history.length === 0 ? (
        <p className="text-sm text-zinc-500">{messages.lifetime.empty}</p>
      ) : (
        <>
          <TabPicker
            tabs={tabs}
            selectedId={selectedPlayer ? selectedId : OVERALL_TAB_ID}
            onSelect={setSelectedId}
            label={messages.lifetime.tabsLabel}
          />
          {selectedPlayer ? (
            <PlayerLifetimePanel lifetime={selectedPlayer} history={history} />
          ) : (
            <OverallLifetimePanel stats={stats} onSelectPlayer={handleSelectPlayer} />
          )}
        </>
      )}
    </div>
  );
}
