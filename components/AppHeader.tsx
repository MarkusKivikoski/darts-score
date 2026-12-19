"use client";

import { APP_NAME, TOP_BAR_BUTTON_CLASS } from "@/lib/constants";
import { useMessages } from "@/hooks/useMessages";

/** The setup screen's title row: app name, settings and history. */
export default function AppHeader({
  onOpenSettings,
  onOpenHistory,
}: {
  onOpenSettings: () => void;
  onOpenHistory: () => void;
}) {
  const messages = useMessages();
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">🎯 {APP_NAME}</h1>
      <div className="flex shrink-0 items-center gap-2">
        <button type="button" onClick={onOpenSettings} className={`${TOP_BAR_BUTTON_CLASS} text-xs`}>
          {messages.settings.openSettings}
        </button>
        <button type="button" onClick={onOpenHistory} className={`${TOP_BAR_BUTTON_CLASS} text-xs`}>
          {messages.history.openHistory}
        </button>
      </div>
    </header>
  );
}
