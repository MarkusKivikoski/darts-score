import { useContext } from "react";
import LanguageContext from "./languageContext";
import type { Messages } from "./messages";

/** All text, number and date formatting in the chosen language. */
export function useMessages(): Messages {
  return useContext(LanguageContext).messages;
}
