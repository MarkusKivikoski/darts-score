import type { ReactNode } from "react";

const ACTIVE_CHIP_CLASS = "border-emerald-500 bg-emerald-600 text-white";
const IDLE_CHIP_CLASS =
  "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800";

/** One option in a row of mutually exclusive choices. */
export default function ChoiceChip({
  isActive,
  onClick,
  children,
}: {
  isActive: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
        isActive ? ACTIVE_CHIP_CLASS : IDLE_CHIP_CLASS
      }`}
    >
      {children}
    </button>
  );
}
