"use client";

import { TOP_BAR_BUTTON_CLASS } from "@/lib/constants";
import { useMessages } from "@/hooks/useMessages";
import LanguageToggle from "./LanguageToggle";

/** The setup screen's title row: app name, language switch and history. */
export default function AppHeader({ onOpenHistory }: { onOpenHistory: () => void }) {
  const messages = useMessages();
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">🎯 {messages.appTitle}</h1>
      <div className="flex shrink-0 items-center gap-2">
        <LanguageToggle />
        <button type="button" onClick={onOpenHistory} className={`${TOP_BAR_BUTTON_CLASS} text-xs`}>
          {messages.history.openHistory}
        </button>
      </div>
    </header>
  );
}
