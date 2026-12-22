import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, normalizeTheme, THEME_BOOT_SCRIPT, THEME_STORAGE_KEY } from "./theme";

describe("normalizeTheme", () => {
  it("keeps a known theme and falls back to dark", () => {
    expect(normalizeTheme("light")).toBe("light");
    expect(normalizeTheme("purple")).toBe(DEFAULT_THEME);
    expect(normalizeTheme(null)).toBe("dark");
  });
});

describe("THEME_BOOT_SCRIPT", () => {
  function runWith(stored: string | null) {
    const attributes = new Map<string, string>();
    const fakeDocument = { documentElement: { setAttribute: (name: string, value: string) => attributes.set(name, value) } };
    const fakeStorage = { getItem: (key: string) => (key === THEME_STORAGE_KEY ? stored : null) };
    new Function("document", "localStorage", THEME_BOOT_SCRIPT)(fakeDocument, fakeStorage);
    return attributes.get("data-theme");
  }

  it("applies a saved theme and ignores anything else", () => {
    expect(runWith(JSON.stringify("light"))).toBe("light");
    expect(runWith(null)).toBeUndefined();
    expect(runWith("not json")).toBeUndefined();
    expect(runWith(JSON.stringify("purple"))).toBeUndefined();
  });
});
