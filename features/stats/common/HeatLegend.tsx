import { useMessages } from "@/shared/i18n/useMessages";
import { HEAT_STEP_CLASSES } from "./heatStyles";

const SWATCH_SIZE = 12;

/** "Fewer ▢▢▢▢▢ More" — the hot-zone colour steps in order. */
export default function HeatLegend() {
  const messages = useMessages();
  return (
    <div className="flex items-center gap-1.5 text-xs text-zinc-500">
      <span>{messages.stats.fewer}</span>
      {HEAT_STEP_CLASSES.map((stepClass) => (
        <svg key={stepClass} width={SWATCH_SIZE} height={SWATCH_SIZE} aria-hidden>
          <rect width={SWATCH_SIZE} height={SWATCH_SIZE} rx={2} className={stepClass} />
        </svg>
      ))}
      <span>{messages.stats.more}</span>
    </div>
  );
}
