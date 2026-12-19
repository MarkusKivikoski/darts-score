"use client";

import { useMemo, type ReactNode } from "react";
import { useLanguage } from "@/hooks/useLanguage";
import LanguageContext from "@/lib/i18n/languageContext";
import { MESSAGES } from "@/lib/i18n/messages";

/** Gives every component below it the chosen language's text, and sets the tab title. */
export default function LanguageProvider({ children }: { children: ReactNode }) {
  const { language, setLanguage } = useLanguage();
  const value = useMemo(
    () => ({ language, messages: MESSAGES[language], setLanguage }),
    [language, setLanguage],
  );
  return (
    <LanguageContext value={value}>
      <title>{value.messages.appTitle}</title>
      {children}
    </LanguageContext>
  );
}
