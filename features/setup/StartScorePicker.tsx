"use client";

import { useState } from "react";
import { DEFAULT_START_SCORES } from "@/domain/x01/x01Rules";
import { useMessages } from "@/shared/i18n/useMessages";
import ChoiceChip from "@/shared/ui/ChoiceChip";

const NON_DIGITS = /[^0-9]/g;
const DECIMAL_RADIX = 10;
/**
 * 16px: iPhones zoom the page in on any text field smaller than that. The
 * tighter padding keeps the field level with the 14px chips beside it.
 */
const NO_ZOOM_TEXT_CLASS = "text-base";

/** The usual starting scores as chips, plus a free "Custom" field. */
export default function StartScorePicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (startScore: number) => void;
}) {
  const messages = useMessages();
  const [customScore, setCustomScore] = useState("");

  function handleCustomChange(text: string) {
    const digits = text.replace(NON_DIGITS, "");
    setCustomScore(digits);
    const parsed = parseInt(digits, DECIMAL_RADIX);
    if (Number.isFinite(parsed) && parsed > 0) onChange(parsed);
  }

  function handlePreset(startScore: number) {
    onChange(startScore);
    setCustomScore("");
  }

  return (
    <div className="flex flex-wrap gap-2">
      {DEFAULT_START_SCORES.map((startScore) => (
        <ChoiceChip
          key={startScore}
          isActive={value === startScore && customScore === ""}
          onClick={() => handlePreset(startScore)}
        >
          {startScore}
        </ChoiceChip>
      ))}
      <input
        type="text"
        inputMode="numeric"
        value={customScore}
        placeholder={messages.setup.customScore}
        onChange={(event) => handleCustomChange(event.target.value)}
        className={`w-24 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 ${NO_ZOOM_TEXT_CLASS} focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-900`}
      />
    </div>
  );
}
