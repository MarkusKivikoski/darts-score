"use client";

import { useState, type ReactNode } from "react";
import { gameConfigFrom, isVictoryEvent, type SetupDefaults } from "@/lib/gameMode";
import type { PlayerRef } from "@/lib/players";
import { useDartsGame } from "@/hooks/useDartsGame";
import { useGameHistory } from "@/hooks/useGameHistory";
import { usePersistedDartsSetup } from "@/hooks/usePersistedDartsSetup";
import { useMessages } from "@/hooks/useMessages";
import AppHeader from "./AppHeader";
import GameSetup from "./GameSetup";
import GameView from "./GameView";
import HistoryView from "./HistoryView";
import LifetimeStatsView from "./LifetimeStatsView";
import SettingsView from "./SettingsView";
import StatsView from "./StatsView";
import VictoryFireworks from "./VictoryFireworks";

/**
 * "play" is the setup screen or, during a game, the game itself. The other
 * screens swap in place rather than on their own pages, so the game's
 * in-memory undo stack survives a look at the stats.
 */
type Screen =
  | { name: "play" }
  | { name: "gameStats" }
  | { name: "history" }
  | { name: "savedGameStats"; gameId: string }
  | { name: "lifetimeStats" }
  | { name: "settings" };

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

  function handleStart(setup: SetupDefaults, players: PlayerRef[]) {
    saveSettings(setup);
    startGame(gameConfigFrom(setup, players));
    setScreen(PLAY_SCREEN);
  }

  /** The screen itself, without the overlay that plays over every screen. */
  function renderScreen(): ReactNode {
    if (screen.name === "settings") {
      return <SettingsView onBack={() => showScreen(PLAY_SCREEN)} />;
    }

    if (screen.name === "lifetimeStats") {
      return <LifetimeStatsView history={history} onBack={() => showScreen(PLAY_SCREEN)} />;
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
      if (saved?.game.mode === "x01") {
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
          <AppHeader
            onOpenSettings={() => showScreen({ name: "settings" })}
            onOpenHistory={() => showScreen({ name: "history" })}
            onOpenLifetimeStats={() => showScreen({ name: "lifetimeStats" })}
          />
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

    if (screen.name === "gameStats" && game.mode === "x01") {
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

  if (!hydrated) {
    return <div className="text-sm text-zinc-500">{messages.loading}</div>;
  }

  return (
    <>
      {renderScreen()}
      {/* Back to the main menu (no game) clears the sky at once; rematch and
          the stats screen let rockets already up finish. */}
      {game && <VictoryFireworks isCelebrating={isVictoryEvent(game)} />}
    </>
  );
}
