import { useEffect } from "react";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  normalizeLanguage,
  type Language,
} from "@/lib/i18n/language";

/**
 * The language picked on this device (Finnish until changed). Keeps the
 * page's `lang` attribute in step, since the static HTML is always rendered
 * in the default language.
 */
export function useLanguage(): { language: Language; setLanguage: (language: Language) => void } {
  const { value: language, setValue: setLanguage } = useLocalStorageState({
    storageKey: LANGUAGE_STORAGE_KEY,
    defaultValue: DEFAULT_LANGUAGE,
    normalize: normalizeLanguage,
  });

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return { language, setLanguage };
}
