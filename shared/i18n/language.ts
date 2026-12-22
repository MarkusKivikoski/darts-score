export const LANGUAGES = ["fi", "en"] as const;

export type Language = (typeof LANGUAGES)[number];

/** Finnish for everyone until they pick otherwise, whatever the browser's language. */
export const DEFAULT_LANGUAGE: Language = "fi";

export const LANGUAGE_STORAGE_KEY = "darts-score.language.v1";

/** The locale each language formats numbers and dates with. */
export const LANGUAGE_LOCALES: Record<Language, string> = {
  fi: "fi-FI",
  en: "en-GB",
};

/** What the switch shows for each language. */
export const LANGUAGE_SHORT_NAMES: Record<Language, string> = {
  fi: "FI",
  en: "EN",
};

const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.some((language) => language === value);

export const normalizeLanguage = (stored: unknown): Language =>
  isLanguage(stored) ? stored : DEFAULT_LANGUAGE;
