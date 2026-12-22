import { hasPlayerNamed, normalizeRoster, type PlayerRef } from "@/domain/core/players";
import {
  LEGACY_ROSTER_STORAGE_KEY,
  ROSTER_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
} from "@/shared/storage/storageKeys";
import { useLocalStorageState } from "@/shared/storage/useLocalStorageState";
import { DEFAULT_SETUP, normalizeSetupDefaults, type SetupDefaults } from "./setupDefaults";

const EMPTY_ROSTER: PlayerRef[] = [];

/** v1 rosters were bare names; `normalizeRoster` reads both shapes. */
const LEGACY_ROSTER = { storageKey: LEGACY_ROSTER_STORAGE_KEY, migrate: normalizeRoster };

/** The saved player roster and the last-used game mode and settings. */
export function usePersistedDartsSetup() {
  const { value: roster, setValue: setRoster } = useLocalStorageState({
    storageKey: ROSTER_STORAGE_KEY,
    defaultValue: EMPTY_ROSTER,
    normalize: normalizeRoster,
    legacy: LEGACY_ROSTER,
  });
  const { value: settings, setValue: saveSettings } = useLocalStorageState<SetupDefaults>({
    storageKey: SETTINGS_STORAGE_KEY,
    defaultValue: DEFAULT_SETUP,
    normalize: normalizeSetupDefaults,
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

  return { roster, settings, addPlayer, removePlayer, saveSettings };
}
