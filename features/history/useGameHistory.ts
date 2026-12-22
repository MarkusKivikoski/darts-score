import type { Game } from "@/domain/game/gameMode";
import {
  EMPTY_HISTORY,
  mergeHistory,
  normalizeHistory,
  parseBackup,
  removeGame,
  saveGame,
} from "@/domain/history/gameHistory";
import { requestPersistentStorage } from "@/shared/lib/browser";
import { HISTORY_STORAGE_KEY } from "@/shared/storage/storageKeys";
import { useLocalStorageState } from "@/shared/storage/useLocalStorageState";

/** Finished games saved on this device, newest first. */
export function useGameHistory() {
  const {
    value: history,
    setValue: setHistory,
    hasWriteFailed,
  } = useLocalStorageState({
    storageKey: HISTORY_STORAGE_KEY,
    defaultValue: EMPTY_HISTORY,
    normalize: normalizeHistory,
  });

  /** Save (or re-save, after an undo) a game that just reached its final standings. */
  function saveFinishedGame(game: Game) {
    setHistory((current) => saveGame(current, game, new Date().toISOString()));
    requestPersistentStorage();
  }

  function deleteGame(gameId: string) {
    setHistory((current) => removeGame(current, gameId));
  }

  /** Merge a backup file's games in; returns how many were new, or null if it isn't a backup. */
  function importBackup(text: string): number | null {
    const incoming = parseBackup(text);
    if (!incoming) return null;
    const { history: merged, addedCount } = mergeHistory(history, incoming);
    if (addedCount > 0) setHistory(merged);
    return addedCount;
  }

  return { history, hasWriteFailed, saveFinishedGame, deleteGame, importBackup };
}
