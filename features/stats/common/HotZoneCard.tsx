"use client";

import { useMemo, useState } from "react";
import { dartLabel, type Dart } from "@/domain/core/dart";
import { useMessages } from "@/shared/i18n/useMessages";
import { CARD_CLASS } from "@/shared/ui/styles";
import Dartboard from "./Dartboard";
import HeatLegend from "./HeatLegend";
import { countHits } from "./boardAreas";
import { areaName, areaShortLabel, hitsLabel } from "./statsCopy";

/** How many of the busiest areas to list under the board. */
const MOST_HIT_LIMIT = 5;

/**
 * The hot-zone board for one player, with a readout for the tapped area and
 * a "most hit" list that says in text what the colours show.
 */
export default function HotZoneCard({ darts }: { darts: Dart[] }) {
  const messages = useMessages();
  const hits = useMemo(() => countHits(darts), [darts]);
  const [selectedDart, setSelectedDart] = useState<Dart | null>(null);
  const selectedCount = selectedDart ? (hits.byArea.get(dartLabel(selectedDart)) ?? 0) : 0;

  return (
    <section className={`${CARD_CLASS} p-4`}>
      <h2 className="text-sm font-semibold">{messages.stats.hotZones}</h2>
      <p className="mb-3 text-xs text-zinc-400">{messages.stats.hotZonesHint}</p>

      <Dartboard hits={hits} selectedDart={selectedDart} onSelect={setSelectedDart} />

      <p className="mt-3 min-h-5 text-center text-sm tabular-nums" aria-live="polite">
        {selectedDart && (
          <>
            <span className="font-semibold">{areaName(selectedDart)}</span>
            {" · "}
            {hitsLabel(selectedCount, hits.total, messages)}
          </>
        )}
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <HeatLegend />
        <span className="text-xs text-zinc-500">
          {messages.stats.misses}{" "}
          <span className="font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
            {hits.misses}
          </span>
        </span>
      </div>

      {hits.ranked.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-zinc-500">{messages.stats.mostHit}</span>
          {hits.ranked.slice(0, MOST_HIT_LIMIT).map((area) => (
            <span
              key={dartLabel(area.dart)}
              className="rounded-md bg-zinc-100 px-2 py-0.5 font-medium tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {areaShortLabel(area.dart)} ×{area.count}
            </span>
          ))}
        </div>
      )}
      <p className="mt-2 text-xs text-zinc-400">{messages.stats.singleBedsNote}</p>
    </section>
  );
}
