import { createContext } from "react";
import { DEFAULT_LANGUAGE, type Language } from "./language";
import { MESSAGES, type Messages } from "./messages";

export type LanguageContextValue = {
  language: Language;
  messages: Messages;
  setLanguage: (language: Language) => void;
};

/** Filled in by `LanguageProvider`; the default only serves code rendered outside it. */
const LanguageContext = createContext<LanguageContextValue>({
  language: DEFAULT_LANGUAGE,
  messages: MESSAGES[DEFAULT_LANGUAGE],
  setLanguage: () => {},
});

export default LanguageContext;
