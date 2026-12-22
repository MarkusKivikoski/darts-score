import { useState } from "react";
import type { Dart } from "@/domain/core/dart";
import {
  createAnyGame,
  forX01,
  normalizeStoredGame,
  rematchConfig,
  throwDartInGame,
  type Game,
  type GameConfig,
} from "@/domain/game/gameMode";
import type { KillerEvent } from "@/domain/killer/killerGame";
import { drawSectors } from "@/domain/killer/killerRules";
import { finishGame, playOnForPlaces, type GameEvent } from "@/domain/x01/x01Game";
import { triggerHaptic, type HapticKind } from "@/shared/lib/haptics";
import { GAME_STORAGE_KEY } from "@/shared/storage/storageKeys";
import { useLocalStorageState } from "@/shared/storage/useLocalStorageState";

function hapticForX01Event(event: GameEvent): HapticKind {
  if (event.kind === "bust") return "bust";
  return event.kind === "playingOn" ? "dart" : "checkout";
}

const KILLER_EVENT_HAPTICS: Record<KillerEvent["kind"], HapticKind> = {
  healed: "dart",
  damageUp: "toggle",
  becameKiller: "checkout",
  hit: "bust",
  knockedOut: "bust",
  won: "checkout",
  roundLimitReached: "checkout",
};

function hapticForGame(game: Game): HapticKind {
  if (!game.lastEvent) return "dart";
  return game.mode === "killer"
    ? KILLER_EVENT_HAPTICS[game.lastEvent.kind]
    : hapticForX01Event(game.lastEvent);
}

type FinishedGameCallbacks = {
  /** The game just reached its final standings. */
  onGameFinished: (game: Game) => void;
  /** An undo took the game back out of its final standings. */
  onGameReopened: (gameId: string) => void;
};

/**
 * The game in progress, whatever its mode (persisted, so a reload or locked
 * phone doesn't lose it) plus an in-memory undo stack. Every change —
 * including stopping the play-on early — goes through the stack, so all of it
 * can be undone. Reaching or leaving the final standings is reported so the
 * game can be kept in history.
 */
export function useDartsGame({ onGameFinished, onGameReopened }: FinishedGameCallbacks) {
  const {
    value: game,
    setValue: setGame,
    hydrated,
  } = useLocalStorageState<Game | null>({
    storageKey: GAME_STORAGE_KEY,
    defaultValue: null,
    normalize: normalizeStoredGame,
  });
  const [undoStack, setUndoStack] = useState<Game[]>([]);

  /** Apply a transition and remember the old state; returns null if nothing changed. */
  function advance(transition: (current: Game) => Game): Game | null {
    if (!game) return null;
    const next = transition(game);
    if (next === game) return null;
    setUndoStack((previous) => [...previous, game]);
    setGame(next);
    if (next.phase === "finished" && game.phase !== "finished") onGameFinished(next);
    return next;
  }

  function recordDart(dart: Dart) {
    const next = advance((current) => throwDartInGame(current, dart));
    if (next) triggerHaptic(hapticForGame(next));
  }

  function undo() {
    const previous = undoStack.at(-1);
    if (!game || !previous) return;
    setGame(previous);
    setUndoStack(undoStack.slice(0, -1));
    if (game.phase === "finished" && previous.phase !== "finished") onGameReopened(game.id);
    triggerHaptic("undo");
  }

  function startGame(config: GameConfig) {
    const identity = { id: crypto.randomUUID(), startedAt: new Date().toISOString() };
    setUndoStack([]);
    setGame(createAnyGame(config, identity, drawSectors(config.players.length)));
  }

  function rematch() {
    if (game) startGame(rematchConfig(game));
  }

  function endGame() {
    setUndoStack([]);
    setGame(null);
  }

  return {
    game,
    hydrated,
    canUndo: undoStack.length > 0,
    recordDart,
    undo,
    playOn: () => advance(forX01(playOnForPlaces)),
    showStandings: () => advance(forX01(finishGame)),
    startGame,
    rematch,
    endGame,
  };
}
