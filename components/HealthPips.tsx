import { useMessages } from "@/hooks/useMessages";

const FILLED_PIP_CLASS = "bg-emerald-500 dark:bg-emerald-400";
const EMPTY_PIP_CLASS = "bg-zinc-200 dark:bg-zinc-700";

/** One pip per point of health, filled up to the player's current health. */
export default function HealthPips({ health, max }: { health: number; max: number }) {
  const messages = useMessages();
  const pips = Array.from({ length: max }, (_, pipIndex) => pipIndex < health);
  return (
    <span
      role="img"
      aria-label={messages.killer.health(health, max)}
      className="flex shrink-0 items-center gap-1"
    >
      {pips.map((isFilled, pipIndex) => (
        <span
          key={pipIndex}
          className={`h-2.5 w-4 rounded-full ${isFilled ? FILLED_PIP_CLASS : EMPTY_PIP_CLASS}`}
        />
      ))}
    </span>
  );
}
