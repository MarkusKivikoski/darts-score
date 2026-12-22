import type { ReactNode } from "react";

const ACTIVE_OPTION_CLASS = "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900";
const IDLE_OPTION_CLASS =
  "text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800";

export type SegmentedOption<Value extends string> = {
  value: Value;
  content: ReactNode;
  /** Spoken name when `content` is an icon. */
  accessibleName?: string;
  lang?: string;
};

type SegmentedSize = "small" | "large";

/** Small: an inline toggle (FI | EN). Large: a full-width switch with equal, thumb-sized segments. */
const SIZE_CLASSES: Record<SegmentedSize, { group: string; option: string }> = {
  small: { group: "inline-flex shrink-0 text-xs", option: "px-2 py-1" },
  large: { group: "flex w-full text-sm", option: "flex-1 px-3 py-2" },
};

/** A row of mutually exclusive buttons, e.g. FI | EN. */
export default function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
  size = "small",
}: {
  label: string;
  options: SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  size?: SegmentedSize;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`${SIZE_CLASSES[size].group} rounded-lg border border-zinc-300 p-0.5 font-medium dark:border-zinc-700`}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          lang={option.lang}
          aria-label={option.accessibleName}
          title={option.accessibleName}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={`rounded-md ${SIZE_CLASSES[size].option} transition-colors ${
            option.value === value ? ACTIVE_OPTION_CLASS : IDLE_OPTION_CLASS
          }`}
        >
          {option.content}
        </button>
      ))}
    </div>
  );
}
