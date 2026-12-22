"use client";

import { useMessages } from "@/shared/i18n/useMessages";
import { APP_NAME } from "@/shared/lib/appInfo";
import { TOP_BAR_BUTTON_CLASS } from "@/shared/ui/styles";

/** The setup screen's title row: app name, then settings, history and lifetime stats. */
export default function AppHeader({
  onOpenSettings,
  onOpenHistory,
  onOpenLifetimeStats,
}: {
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onOpenLifetimeStats: () => void;
}) {
  const messages = useMessages();
  const menuItems = [
    { label: messages.settings.openSettings, onClick: onOpenSettings },
    { label: messages.history.openHistory, onClick: onOpenHistory },
    { label: messages.lifetime.openLifetime, onClick: onOpenLifetimeStats },
  ];
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">🎯 {APP_NAME}</h1>
      <nav className="flex shrink-0 flex-wrap items-center gap-2">
        {menuItems.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className={`${TOP_BAR_BUTTON_CLASS} text-xs`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
