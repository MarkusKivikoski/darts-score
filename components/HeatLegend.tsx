import { HEAT_STEP_CLASSES } from "@/lib/constants";
import { STATS_COPY } from "@/lib/statsCopy";

const SWATCH_SIZE = 12;

/** "Fewer ▢▢▢▢▢ More" — the hot-zone colour steps in order. */
export default function HeatLegend() {
  return (
    <div className="flex items-center gap-1.5 text-xs text-zinc-500">
      <span>{STATS_COPY.fewer}</span>
      {HEAT_STEP_CLASSES.map((stepClass) => (
        <svg key={stepClass} width={SWATCH_SIZE} height={SWATCH_SIZE} aria-hidden>
          <rect width={SWATCH_SIZE} height={SWATCH_SIZE} rx={2} className={stepClass} />
        </svg>
      ))}
      <span>{STATS_COPY.more}</span>
    </div>
  );
}
