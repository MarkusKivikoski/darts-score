"use client";

import { useMessages } from "@/shared/i18n/useMessages";
import { CARD_CLASS, TOP_BAR_BUTTON_CLASS } from "@/shared/ui/styles";
import ClearDataSection from "./ClearDataSection";
import LanguageToggle from "./LanguageToggle";
import SettingsRow from "./SettingsRow";
import ThemeToggle from "./ThemeToggle";

/** Preferences saved on this device (theme, language) and a way to wipe it all. */
export default function SettingsView({ onBack }: { onBack: () => void }) {
  const messages = useMessages();
  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center text-xs">
        <button type="button" onClick={onBack} className={TOP_BAR_BUTTON_CLASS}>
          {messages.settings.back}
        </button>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">{messages.settings.title}</h1>
      <section className={`${CARD_CLASS} divide-y divide-zinc-200 px-4 dark:divide-zinc-800`}>
        <SettingsRow label={messages.themeLabel}>
          <ThemeToggle />
        </SettingsRow>
        <SettingsRow label={messages.languageLabel}>
          <LanguageToggle />
        </SettingsRow>
      </section>
      <ClearDataSection />
    </div>
  );
}
