import type { Language } from "./language";
import { EN_MESSAGES, type Messages } from "./messages.en";
import { FI_MESSAGES } from "./messages.fi";

export type { Messages };

export const MESSAGES: Record<Language, Messages> = {
  fi: FI_MESSAGES,
  en: EN_MESSAGES,
};
