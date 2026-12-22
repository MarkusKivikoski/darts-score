"use client";

import { useState } from "react";
import type { PlayerRef } from "@/domain/core/players";
import { canStartWith, type GameMode } from "@/domain/game/gameMode";
import { MAX_KILLER_PLAYERS, MIN_KILLER_PLAYERS } from "@/domain/killer/killerRules";
import { useMessages } from "@/shared/i18n/useMessages";
import { shuffled, withItemMoved } from "@/shared/lib/arrays";
import GameModePicker from "./GameModePicker";
import KillerSetupSections from "./KillerSetupSections";
import PlayerRoster from "./PlayerRoster";
import SetupSection from "./SetupSection";
import ThrowingOrder from "./ThrowingOrder";
import X01SetupSections from "./X01SetupSections";
import type { SetupDefaults } from "./setupDefaults";
import { toMatchSettings, x01DraftFrom } from "./setupDraft";

/** Pick players and their throwing order, then the game mode and its settings. */
export default function GameSetup({
  roster,
  defaults,
  onAddPlayer,
  onRemovePlayer,
  onStart,
}: {
  roster: PlayerRef[];
  defaults: SetupDefaults;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (playerId: string) => void;
  onStart: (setup: SetupDefaults, players: PlayerRef[]) => void;
}) {
  const messages = useMessages();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [mode, setMode] = useState<GameMode>(defaults.mode);
  const [x01Draft, setX01Draft] = useState(() => x01DraftFrom(defaults));
  const [killerSetup, setKillerSetup] = useState(defaults.killer);

  // Derived each render, so a player removed from the roster drops out of the order.
  const throwingOrder = selectedIds.flatMap((playerId) =>
    roster.filter((player) => player.id === playerId),
  );
  const throwingOrderIds = throwingOrder.map((player) => player.id);
  const canStart = canStartWith(mode, throwingOrder.length);

  function handleToggle(playerId: string) {
    setSelectedIds((current) =>
      current.includes(playerId)
        ? current.filter((selectedId) => selectedId !== playerId)
        : [...current, playerId],
    );
  }

  function handleStart() {
    if (!canStart) return;
    onStart({ ...toMatchSettings(x01Draft), mode, killer: killerSetup }, throwingOrder);
  }

  const startLabel =
    throwingOrder.length === 0
      ? messages.setup.selectPlayers
      : canStart
        ? messages.setup.startGame(throwingOrder.length)
        : messages.killer.needsPlayers(MIN_KILLER_PLAYERS, MAX_KILLER_PLAYERS);

  return (
    <div className="space-y-4">
      <SetupSection title={messages.setup.players}>
        <PlayerRoster
          roster={roster}
          selectedIds={throwingOrderIds}
          onToggle={handleToggle}
          onAdd={onAddPlayer}
          onRemove={onRemovePlayer}
        />
        {throwingOrder.length > 0 && (
          <ThrowingOrder
            players={throwingOrder}
            onMove={(index, offset) => setSelectedIds(withItemMoved(throwingOrderIds, index, offset))}
            onRandomize={() => setSelectedIds(shuffled(throwingOrderIds))}
          />
        )}
      </SetupSection>

      <GameModePicker value={mode} onChange={setMode} />
      {mode === "x01" ? (
        <X01SetupSections draft={x01Draft} onChange={setX01Draft} />
      ) : (
        <KillerSetupSections setup={killerSetup} onChange={setKillerSetup} />
      )}

      <button
        type="button"
        onClick={handleStart}
        disabled={!canStart}
        className="w-full rounded-xl bg-emerald-600 py-3.5 text-base font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600"
      >
        {startLabel}
      </button>
    </div>
  );
}
