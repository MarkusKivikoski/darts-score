import { useState } from "react";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import type { Dart } from "@/lib/darts";
import {
  createGame,
  finishGame,
  normalizeStoredGame,
  playOnForPlaces,
  throwDart,
  type GameConfig,
  type GameEvent,
  type GameState,
} from "@/lib/dartsGame";
import { GAME_STORAGE_KEY, type HapticKind } from "@/lib/constants";
import { triggerHaptic } from "@/lib/utils";

function hapticForEvent(event: GameEvent | null): HapticKind {
  if (!event) return "dart";
  if (event.kind === "bust") return "bust";
  return event.kind === "playingOn" ? "dart" : "checkout";
}

type FinishedGameCallbacks = {
  /** The game just reached its final standings. */
  onGameFinished: (game: GameState) => void;
  /** An undo took the game back out of its final standings. */
  onGameReopened: (gameId: string) => void;
};

/**
 * The game in progress (persisted, so a reload or locked phone doesn't lose
 * it) plus an in-memory undo stack. Every change — including stopping the
 * play-on early — goes through the stack, so all of it can be undone. Reaching
 * or leaving the final standings is reported so the game can be kept in history.
 */
export function useDartsGame({ onGameFinished, onGameReopened }: FinishedGameCallbacks) {
  const {
    value: game,
    setValue: setGame,
    hydrated,
  } = useLocalStorageState<GameState | null>({
    storageKey: GAME_STORAGE_KEY,
    defaultValue: null,
    normalize: normalizeStoredGame,
  });
  const [undoStack, setUndoStack] = useState<GameState[]>([]);

  /** Apply a transition and remember the old state; returns null if nothing changed. */
  function advance(transition: (current: GameState) => GameState): GameState | null {
    if (!game) return null;
    const next = transition(game);
    if (next === game) return null;
    setUndoStack((previous) => [...previous, game]);
    setGame(next);
    if (next.phase === "finished" && game.phase !== "finished") onGameFinished(next);
    return next;
  }

  function recordDart(dart: Dart) {
    const next = advance((current) => throwDart(current, dart));
    if (next) triggerHaptic(hapticForEvent(next.lastEvent));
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
    setUndoStack([]);
    setGame(createGame(config, { id: crypto.randomUUID(), startedAt: new Date().toISOString() }));
  }

  function rematch() {
    if (!game) return;
    startGame({
      startScore: game.startScore,
      outRule: game.outRule,
      format: game.format,
      players: game.players.map(({ id, name }) => ({ id, name })),
    });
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
    playOn: () => advance(playOnForPlaces),
    showStandings: () => advance(finishGame),
    startGame,
    rematch,
    endGame,
  };
}
