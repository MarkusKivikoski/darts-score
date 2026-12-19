"use client";

import { useState, type ReactNode } from "react";
import type { GameConfig } from "@/lib/dartsGame";
import { COPY } from "@/lib/copy";
import { useDartsGame } from "@/hooks/useDartsGame";
import { usePersistedDartsSetup } from "@/hooks/usePersistedDartsSetup";
import GameSetup from "./GameSetup";
import GameView from "./GameView";
import StatsView from "./StatsView";

/**
 * Setup screen until a game starts, then the game view (or its stats).
 * `intro` (the page's title and description) only shows on the setup screen,
 * so a game in progress gets the whole screen. Stats swap in place of the game
 * rather than on their own page, so the in-memory undo history survives.
 */
export default function DartsTracker({ intro }: { intro: ReactNode }) {
  const { roster, settings, addPlayer, removePlayer, saveSettings } = usePersistedDartsSetup();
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
  } = useDartsGame();

  const [isShowingStats, setIsShowingStats] = useState(false);

  function handleStart(config: GameConfig) {
    saveSettings(config);
    startGame(config);
    setIsShowingStats(false); // in case another tab ended the game while stats were open
  }

  function handleShowStats() {
    setIsShowingStats(true);
    window.scrollTo({ top: 0 });
  }

  if (!hydrated) {
    return <div className="text-sm text-zinc-500">{COPY.loading}</div>;
  }

  if (!game) {
    return (
      <>
        {intro}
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

  if (isShowingStats) {
    return <StatsView game={game} onBack={() => setIsShowingStats(false)} />;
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
      onShowStats={handleShowStats}
    />
  );
}
