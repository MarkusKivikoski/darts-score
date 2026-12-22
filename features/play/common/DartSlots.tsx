import { dartLabel, DARTS_PER_TURN, type Dart } from "@/domain/core/dart";

const DART_SLOTS = Array.from({ length: DARTS_PER_TURN }, (_, slotIndex) => slotIndex);

const FILLED_SLOT_CLASS = "bg-zinc-200 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100";
const EMPTY_SLOT_CLASS =
  "border border-dashed border-zinc-300 text-zinc-300 dark:border-zinc-700 dark:text-zinc-600";

/** This turn's darts so far, with dashed slots for the ones still to come. */
export default function DartSlots({ darts }: { darts: Dart[] }) {
  return (
    <div className="flex gap-1.5">
      {DART_SLOTS.map((slotIndex) => {
        const dart = darts.at(slotIndex);
        return (
          <span
            key={slotIndex}
            className={`flex h-7 min-w-9 items-center justify-center rounded-md px-1.5 text-xs font-medium ${
              dart ? FILLED_SLOT_CLASS : EMPTY_SLOT_CLASS
            }`}
          >
            {dart ? dartLabel(dart) : "—"}
          </span>
        );
      })}
    </div>
  );
}
