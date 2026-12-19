"use client";

import { useContext } from "react";
import { LANGUAGE_SHORT_NAMES, LANGUAGES } from "@/lib/i18n/language";
import LanguageContext from "@/lib/i18n/languageContext";

const ACTIVE_OPTION_CLASS = "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900";
const IDLE_OPTION_CLASS =
  "text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800";

/** FI | EN — saved on this device. */
export default function LanguageToggle() {
  const { language, messages, setLanguage } = useContext(LanguageContext);
  return (
    <div
      role="group"
      aria-label={messages.languageLabel}
      className="inline-flex shrink-0 rounded-lg border border-zinc-300 p-0.5 text-xs font-medium dark:border-zinc-700"
    >
      {LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={option === language}
          onClick={() => setLanguage(option)}
          className={`rounded-md px-2 py-1 transition-colors ${
            option === language ? ACTIVE_OPTION_CLASS : IDLE_OPTION_CLASS
          }`}
        >
          {LANGUAGE_SHORT_NAMES[option]}
        </button>
      ))}
    </div>
  );
}
