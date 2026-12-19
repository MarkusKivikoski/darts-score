import { useContext } from "react";
import LanguageContext from "@/lib/i18n/languageContext";
import type { Messages } from "@/lib/i18n/messages";

/** All text, number and date formatting in the chosen language. */
export function useMessages(): Messages {
  return useContext(LanguageContext).messages;
}
