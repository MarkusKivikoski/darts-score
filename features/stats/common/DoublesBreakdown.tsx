import { favouriteDouble, type DoubleTally } from "@/domain/x01/x01Stats";
import { useMessages } from "@/shared/i18n/useMessages";
import { formatPercent } from "@/shared/lib/formatting";
import { CARD_CLASS } from "@/shared/ui/styles";
import { doubleLabel } from "./statsCopy";

/** Hits ÷ darts at each finishing double, as a thin bar per double. */
export default function DoublesBreakdown({ doubles }: { doubles: DoubleTally[] }) {
  const messages = useMessages();
  const favourite = favouriteDouble(doubles);

  return (
    <section className={`${CARD_CLASS} p-4`}>
      <h2 className="text-sm font-semibold">{messages.stats.doubles}</h2>
      <p className="mb-3 text-xs text-zinc-400">{messages.stats.doublesHint}</p>
      <ul className="space-y-2">
        {doubles.map((tally) => (
          <li key={tally.value} className="flex items-center gap-3 text-sm">
            <span className="w-10 shrink-0 font-semibold tabular-nums">{doubleLabel(tally.value)}</span>
            <div
              className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
              role="img"
              aria-label={messages.stats.hitsOfAttempts(tally.hits, tally.attempts)}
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
              {tally.value === favourite ? `★ ${messages.stats.favourite}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
