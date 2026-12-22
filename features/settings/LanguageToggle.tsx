"use client";

import { useContext } from "react";
import { LANGUAGE_SHORT_NAMES, LANGUAGES } from "@/shared/i18n/language";
import LanguageContext from "@/shared/i18n/languageContext";
import SegmentedControl from "@/shared/ui/SegmentedControl";

const LANGUAGE_OPTIONS = LANGUAGES.map((language) => ({
  value: language,
  content: LANGUAGE_SHORT_NAMES[language],
  lang: language,
}));

/** FI | EN — saved on this device. */
export default function LanguageToggle() {
  const { language, messages, setLanguage } = useContext(LanguageContext);
  return (
    <SegmentedControl
      label={messages.languageLabel}
      options={LANGUAGE_OPTIONS}
      value={language}
      onChange={setLanguage}
    />
  );
}
