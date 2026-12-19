"use client";

import { useState } from "react";
import type { GameConfig } from "@/lib/dartsGame";
import { useDartsGame } from "@/hooks/useDartsGame";
import { useGameHistory } from "@/hooks/useGameHistory";
import { usePersistedDartsSetup } from "@/hooks/usePersistedDartsSetup";
import { useMessages } from "@/hooks/useMessages";
import AppHeader from "./AppHeader";
import GameSetup from "./GameSetup";
import GameView from "./GameView";
import HistoryView from "./HistoryView";
import StatsView from "./StatsView";

/**
 * "play" is the setup screen or, during a game, the game itself. The other
 * screens swap in place rather than on their own pages, so the game's
 * in-memory undo stack survives a look at the stats.
 */
type Screen =
  | { name: "play" }
  | { name: "gameStats" }
  | { name: "history" }
  | { name: "savedGameStats"; gameId: string };

const PLAY_SCREEN: Screen = { name: "play" };

/**
 * Setup screen until a game starts, then the game view. The title row only
 * shows on the setup screen, so a game in progress gets the whole screen.
 */
export default function DartsTracker() {
  const messages = useMessages();
  const { roster, settings, addPlayer, removePlayer, saveSettings } = usePersistedDartsSetup();
  const { history, hasWriteFailed, saveFinishedGame, deleteGame, importBackup } = useGameHistory();
  const {
    game,
    hydrated,
    canUndo,
    recordDart,
    undo,
    playOn,
    showStandings,
    startGame,
    rematch,
    endGame,
  } = useDartsGame({ onGameFinished: saveFinishedGame, onGameReopened: deleteGame });
  const [screen, setScreen] = useState<Screen>(PLAY_SCREEN);

  function showScreen(next: Screen) {
    setScreen(next);
    window.scrollTo({ top: 0 });
  }

  function handleStart(config: GameConfig) {
    saveSettings(config);
    startGame(config);
    setScreen(PLAY_SCREEN);
  }

  if (!hydrated) {
    return <div className="text-sm text-zinc-500">{messages.loading}</div>;
  }

  if (screen.name === "history") {
    return (
      <HistoryView
        history={history}
        hasWriteFailed={hasWriteFailed}
        onOpenGame={(gameId) => showScreen({ name: "savedGameStats", gameId })}
        onDeleteGame={deleteGame}
        onImport={importBackup}
        onBack={() => showScreen(PLAY_SCREEN)}
      />
    );
  }

  if (screen.name === "savedGameStats") {
    const saved = history.find((entry) => entry.game.id === screen.gameId);
    if (saved) {
      return (
        <StatsView
          game={saved.game}
          backLabel={messages.history.backToHistory}
          onBack={() => showScreen({ name: "history" })}
        />
      );
    }
  }

  if (!game) {
    return (
      <>
        <AppHeader onOpenHistory={() => showScreen({ name: "history" })} />
        <GameSetup
          roster={roster}
          defaults={settings}
          onAddPlayer={addPlayer}
          onRemovePlayer={removePlayer}
          onStart={handleStart}
        />
      </>
    );
  }

  if (screen.name === "gameStats") {
    return (
      <StatsView game={game} backLabel={messages.stats.back} onBack={() => showScreen(PLAY_SCREEN)} />
    );
  }

  return (
    <GameView
      game={game}
      canUndo={canUndo}
      onDart={recordDart}
      onUndo={undo}
      onPlayOn={playOn}
      onShowStandings={showStandings}
      onEndGame={endGame}
      onRematch={rematch}
      onShowStats={() => showScreen({ name: "gameStats" })}
    />
  );
}
