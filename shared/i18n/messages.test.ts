import { describe, expect, it } from "vitest";
import { createFormatters } from "./formatters";
import { LANGUAGES } from "./language";
import { MESSAGES } from "./messages";

/** Every plain-text leaf as "path: text", skipping functions. */
function textLeaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    textLeaves(child, path ? `${path}.${key}` : key),
  );
}

describe("messages", () => {
  it.each(LANGUAGES)("has no empty text in %s", (language) => {
    const empty = textLeaves(MESSAGES[language]).filter(([, text]) => text.trim() === "");
    expect(empty).toEqual([]);
  });

  it("fills in blanks without inflecting names or numbers", () => {
    expect(MESSAGES.fi.events.bust("Anna", 121)).toBe("Anna bust · 121 jäljellä");
    expect(MESSAGES.en.events.placeDecided("Ben", 2)).toBe("Ben finishes 2nd");
    expect(MESSAGES.fi.events.placeDecided("Ben", 2)).toBe("Ben: 2. sija");
    expect(MESSAGES.fi.setup.startGame(1)).toBe("Aloita peli · 1 pelaaja");
    expect(MESSAGES.fi.setup.startGame(3)).toBe("Aloita peli · 3 pelaajaa");
  });

  it("writes English ordinals", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101].map(MESSAGES.en.ordinal)).toEqual([
      "1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "23rd", "101st",
    ]);
  });
});

describe("createFormatters", () => {
  const finnish = createFormatters("fi-FI");
  const english = createFormatters("en-GB");

  it("uses each language's decimal mark", () => {
    expect(finnish.decimal(87.25, 1)).toBe("87,3");
    expect(english.decimal(87.25, 1)).toBe("87.3");
    expect(english.decimal(null, 1)).toBeNull();
  });

  it("rounds shares to whole percents, or null for nothing", () => {
    expect(english.percent(1, 3)).toBe("33%");
    expect(finnish.percent(1, 3)).toBe("33 %");
    expect(english.percent(1, 0)).toBeNull();
  });

  it("formats time on a 24-hour clock", () => {
    expect(finnish.time("2026-12-19T21:05:00")).toBe("21.05");
    expect(english.time("2026-12-19T21:05:00")).toBe("21:05");
  });
});
