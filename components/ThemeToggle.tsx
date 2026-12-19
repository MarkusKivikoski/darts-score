"use client";

import { THEMES, type Theme } from "@/lib/theme";
import { useMessages } from "@/hooks/useMessages";
import { useTheme } from "@/hooks/useTheme";
import SegmentedControl from "./SegmentedControl";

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
