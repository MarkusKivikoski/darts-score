// Light / dark theme: the choice, where it's saved, and how it reaches the page.
// Tailwind's `dark:` classes follow the `data-theme` attribute on <html>
// (see globals.css), not the phone's system setting.

export const THEMES = ["dark", "light"] as const;

export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = "dark";

export const THEME_STORAGE_KEY = "darts-score.theme.v1";

export const THEME_ATTRIBUTE = "data-theme";

/** Page backgrounds (zinc-50 / zinc-950), so the phone's status bar matches. */
export const THEME_COLORS: Record<Theme, string> = {
  light: "#fafafa",
  dark: "#09090b",
};

const isTheme = (value: unknown): value is Theme => THEMES.some((theme) => theme === value);

export const normalizeTheme = (stored: unknown): Theme => (isTheme(stored) ? stored : DEFAULT_THEME);

/**
 * Runs in <head> before the first paint: applies a saved non-default theme
 * so the page never flashes dark before turning light. Values are stored as
 * JSON by `useLocalStorageState`.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var theme=JSON.parse(localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)}));if(${JSON.stringify(THEMES)}.indexOf(theme)>=0)document.documentElement.setAttribute(${JSON.stringify(
  THEME_ATTRIBUTE,
)},theme)}catch(error){}})()`;
