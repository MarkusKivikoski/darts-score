import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { normalizeMatchSettings, type MatchSettings } from "@/lib/dartsGame";
import { hasPlayerNamed, normalizeRoster, type PlayerRef } from "@/lib/players";
import {
  DEFAULT_MATCH_SETTINGS,
  LEGACY_ROSTER_STORAGE_KEY,
  ROSTER_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
} from "@/lib/constants";

const EMPTY_ROSTER: PlayerRef[] = [];

/** v1 rosters were bare names; `normalizeRoster` reads both shapes. */
const LEGACY_ROSTER = { storageKey: LEGACY_ROSTER_STORAGE_KEY, migrate: normalizeRoster };

const normalizeStoredSettings = (stored: unknown): MatchSettings =>
  normalizeMatchSettings(stored, DEFAULT_MATCH_SETTINGS);

/** The saved player roster and the last-used match settings. */
export function usePersistedDartsSetup() {
  const { value: roster, setValue: setRoster } = useLocalStorageState({
    storageKey: ROSTER_STORAGE_KEY,
    defaultValue: EMPTY_ROSTER,
    normalize: normalizeRoster,
    legacy: LEGACY_ROSTER,
  });
  const { value: settings, setValue: setSettings } = useLocalStorageState({
    storageKey: SETTINGS_STORAGE_KEY,
    defaultValue: DEFAULT_MATCH_SETTINGS,
    normalize: normalizeStoredSettings,
  });

  function addPlayer(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    setRoster((current) =>
      hasPlayerNamed(current, trimmed)
        ? current
        : [...current, { id: crypto.randomUUID(), name: trimmed }],
    );
  }

  function removePlayer(playerId: string) {
    setRoster((current) => current.filter((player) => player.id !== playerId));
  }

  function saveSettings({ startScore, outRule, format }: MatchSettings) {
    setSettings({ startScore, outRule, format });
  }

  return { roster, settings, addPlayer, removePlayer, saveSettings };
}
