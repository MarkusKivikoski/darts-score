"use client";

import { useMemo, type ReactNode } from "react";
import LanguageContext from "./languageContext";
import { MESSAGES } from "./messages";
import { useLanguage } from "./useLanguage";

/** Gives every component below it the chosen language's text. */
export default function LanguageProvider({ children }: { children: ReactNode }) {
  const { language, setLanguage } = useLanguage();
  const value = useMemo(
    () => ({ language, messages: MESSAGES[language], setLanguage }),
    [language, setLanguage],
  );
  return <LanguageContext value={value}>{children}</LanguageContext>;
}
