"use client";

import { useMessages } from "@/shared/i18n/useMessages";
import { THEMES, type Theme } from "@/shared/lib/theme";
import SegmentedControl from "@/shared/ui/SegmentedControl";
import { useTheme } from "./useTheme";

const THEME_ICONS: Record<Theme, string> = { dark: "🌙", light: "☀️" };

/** 🌙 | ☀️ — dark by default, saved on this device. */
export default function ThemeToggle() {
  const messages = useMessages();
  const { theme, setTheme } = useTheme();
  const options = THEMES.map((option) => ({
    value: option,
    content: <span aria-hidden="true">{THEME_ICONS[option]}</span>,
    accessibleName: messages.themes[option],
  }));
  return (
    <SegmentedControl label={messages.themeLabel} options={options} value={theme} onChange={setTheme} />
  );
}
