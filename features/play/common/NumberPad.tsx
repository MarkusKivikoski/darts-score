"use client";

import { useState } from "react";
import {
  BULL_VALUE,
  HIGHEST_NUMBER,
  MISS_VALUE,
  type Dart,
  type Multiplier,
} from "@/domain/core/dart";
import { useMessages } from "@/shared/i18n/useMessages";
import { triggerHaptic } from "@/shared/lib/haptics";
import { PAD_KEY_CLASS, PAD_NUMBER_KEY_CLASS } from "./numberPadStyles";

const NUMBERS = Array.from({ length: HIGHEST_NUMBER }, (_, index) => index + 1);

const MULTIPLIER_PREFIX: Record<Multiplier, string> = { 1: "", 2: "D", 3: "T" };

const MULTIPLIER_TOGGLES: { multiplier: Multiplier; labelKey: "double" | "triple" }[] = [
  { multiplier: 2, labelKey: "double" },
  { multiplier: 3, labelKey: "triple" },
];

/** Tiny and truncated so a long name never changes the key's size. */
const KEY_CAPTION_CLASS =
  "max-w-full truncate px-0.5 text-[10px] font-medium leading-none text-emerald-700 dark:text-emerald-400";

/**
 * `touch-manipulation` turns off double-tap-to-zoom over the pad (gaps
 * included). Without it, two quick taps on the same key read as a zoom
 * gesture, and mobile browsers can then drop or duplicate the click.
 */
const PAD_CLASS =
  "touch-manipulation rounded-2xl border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-900 sm:p-3";

const TOGGLE_ACTIVE_CLASS = "border-violet-600 bg-violet-600 text-white";
const TOGGLE_IDLE_CLASS =
  "border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

/**
 * 1–20 in four rows, then Double · Triple · Bull · Miss · Undo along the
 * bottom so the multiplier keys sit right under the thumb.
 */
export default function NumberPad({
  onDart,
  onUndo,
  canUndo,
  keyCaptions,
}: {
  onDart: (dart: Dart) => void;
  onUndo: () => void;
  canUndo: boolean;
  /** A small label under some numbers, e.g. who owns that sector in Killer. */
  keyCaptions?: Partial<Record<number, string>>;
}) {
  const messages = useMessages();
  const [multiplier, setMultiplier] = useState<Multiplier>(1);

  function throwAndReset(dart: Dart) {
    onDart(dart);
    setMultiplier(1); // every dart starts out as a single
  }

  function handleToggle(target: Multiplier) {
    triggerHaptic("toggle");
    setMultiplier((current) => (current === target ? 1 : target));
  }

  return (
    <div className={PAD_CLASS}>
      <div className="grid grid-cols-5 gap-1.5">
        {NUMBERS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => throwAndReset({ value, multiplier })}
            className={`${PAD_KEY_CLASS} ${PAD_NUMBER_KEY_CLASS} flex-col`}
          >
            <span>
              {MULTIPLIER_PREFIX[multiplier]}
              {value}
            </span>
            {keyCaptions?.[value] && <span className={KEY_CAPTION_CLASS}>{keyCaptions[value]}</span>}
          </button>
        ))}

        {MULTIPLIER_TOGGLES.map((toggle) => (
          <button
            key={toggle.multiplier}
            type="button"
            aria-pressed={multiplier === toggle.multiplier}
            onClick={() => handleToggle(toggle.multiplier)}
            className={`${PAD_KEY_CLASS} text-sm ${
              multiplier === toggle.multiplier ? TOGGLE_ACTIVE_CLASS : TOGGLE_IDLE_CLASS
            }`}
          >
            {messages.game[toggle.labelKey]}
          </button>
        ))}
        <button
          type="button"
          disabled={multiplier === 3}
          onClick={() => throwAndReset({ value: BULL_VALUE, multiplier: multiplier === 2 ? 2 : 1 })}
          className={`${PAD_KEY_CLASS} ${PAD_NUMBER_KEY_CLASS} text-sm disabled:opacity-30`}
        >
          {multiplier === 2 ? messages.game.bullseye : messages.game.outerBull}
        </button>
        <button
          type="button"
          onClick={() => throwAndReset({ value: MISS_VALUE, multiplier: 1 })}
          className={`${PAD_KEY_CLASS} ${PAD_NUMBER_KEY_CLASS} text-sm`}
        >
          {messages.game.miss}
        </button>
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className={`${PAD_KEY_CLASS} border-amber-300 bg-amber-50 text-sm text-amber-700 hover:bg-amber-100 disabled:opacity-30 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300`}
        >
          {messages.game.undo}
        </button>
      </div>
    </div>
  );
}
