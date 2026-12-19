import type { StatRow } from "@/lib/statsCopy";
import { CARD_CLASS } from "@/lib/constants";

/** A titled card of label/value rows, each with an optional one-line explanation. */
export default function StatSection({ title, rows }: { title: string; rows: StatRow[] }) {
  return (
    <section className={`${CARD_CLASS} p-4`}>
      <h2 className="mb-2 text-sm font-semibold">{title}</h2>
      <dl className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start justify-between gap-4 py-2">
            <dt className="min-w-0">
              <div className="text-sm text-zinc-700 dark:text-zinc-300">{row.label}</div>
              {row.hint && <div className="text-xs text-zinc-400">{row.hint}</div>}
            </dt>
            <dd className="shrink-0 text-right text-sm font-semibold tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
