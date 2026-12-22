"use client";

import { useMessages } from "@/shared/i18n/useMessages";

const STEPPER_BUTTON_CLASS =
  "flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-300 text-lg dark:border-zinc-700";

/** A labelled whole number with − / + buttons. */
export default function NumberStepper({
  label,
  value,
  min,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  onChange: (value: number) => void;
}) {
  const messages = useMessages();
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-zinc-700 dark:text-zinc-300">{label}</span>
      <span className="inline-flex items-center gap-2">
        <button
          type="button"
          aria-label={messages.setup.fewer(label)}
          onClick={() => onChange(Math.max(min, value - 1))}
          className={STEPPER_BUTTON_CLASS}
        >
          −
        </button>
        <span className="w-6 text-center font-semibold tabular-nums">{value}</span>
        <button
          type="button"
          aria-label={messages.setup.more(label)}
          onClick={() => onChange(value + 1)}
          className={STEPPER_BUTTON_CLASS}
        >
          +
        </button>
      </span>
    </div>
  );
}
