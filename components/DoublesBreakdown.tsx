import { favouriteDouble, type DoubleTally } from "@/lib/dartsStats";
import { doubleLabel, STATS_COPY } from "@/lib/statsCopy";
import { CARD_CLASS } from "@/lib/constants";
import { formatPercent } from "@/lib/utils";

/** Hits ÷ darts at each finishing double, as a thin bar per double. */
export default function DoublesBreakdown({ doubles }: { doubles: DoubleTally[] }) {
  const favourite = favouriteDouble(doubles);

  return (
    <section className={`${CARD_CLASS} p-4`}>
      <h2 className="text-sm font-semibold">{STATS_COPY.doubles}</h2>
      <p className="mb-3 text-xs text-zinc-400">{STATS_COPY.doublesHint}</p>
      <ul className="space-y-2">
        {doubles.map((tally) => (
          <li key={tally.value} className="flex items-center gap-3 text-sm">
            <span className="w-10 shrink-0 font-semibold tabular-nums">{doubleLabel(tally.value)}</span>
            <div
              className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
              role="img"
              aria-label={`${tally.hits} of ${tally.attempts}`}
            >
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{ width: formatPercent(tally.hits, tally.attempts) ?? "0%" }}
              />
            </div>
            <span className="w-12 shrink-0 text-right tabular-nums text-zinc-600 dark:text-zinc-300">
              {tally.hits}/{tally.attempts}
            </span>
            <span className="w-20 shrink-0 text-xs text-emerald-700 dark:text-emerald-400">
              {tally.value === favourite ? `★ ${STATS_COPY.favourite}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
