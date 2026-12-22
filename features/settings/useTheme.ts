import { useEffect } from "react";
import {
  DEFAULT_THEME,
  normalizeTheme,
  THEME_ATTRIBUTE,
  THEME_COLORS,
  THEME_STORAGE_KEY,
  type Theme,
} from "@/shared/lib/theme";
import { useLocalStorageState } from "@/shared/storage/useLocalStorageState";

/**
 * The theme picked on this device (dark until changed). Applies it to the
 * page and the phone's status bar; the boot script in the layout already
 * did so before the first paint, this keeps them in step with the switch.
 */
export function useTheme(): { theme: Theme; setTheme: (theme: Theme) => void } {
  const { value: theme, setValue: setTheme } = useLocalStorageState({
    storageKey: THEME_STORAGE_KEY,
    defaultValue: DEFAULT_THEME,
    normalize: normalizeTheme,
  });

  useEffect(() => {
    document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute("content", THEME_COLORS[theme]));
  }, [theme]);

  return { theme, setTheme };
}
