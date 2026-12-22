"use client";

import { useState } from "react";
import type { PlayerRef } from "@/domain/core/players";
import { useMessages } from "@/shared/i18n/useMessages";

const SELECTED_PLAYER_CLASS =
  "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300";
const IDLE_PLAYER_CLASS =
  "border-zinc-300 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200";

/** The saved players as toggleable chips, plus a field to add a new one. */
export default function PlayerRoster({
  roster,
  selectedIds,
  onToggle,
  onAdd,
  onRemove,
}: {
  roster: PlayerRef[];
  selectedIds: string[];
  onToggle: (playerId: string) => void;
  onAdd: (name: string) => void;
  onRemove: (playerId: string) => void;
}) {
  const messages = useMessages();
  const [name, setName] = useState("");

  function handleSubmit() {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName("");
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={name}
          placeholder={messages.setup.addPlayerPlaceholder}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleSubmit();
            }
          }}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-base focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-900"
        />
        <button
          type="button"
          onClick={handleSubmit}
          className="shrink-0 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
        >
          {messages.setup.add}
        </button>
      </div>

      {roster.length === 0 ? (
        <p className="text-sm text-zinc-500">{messages.setup.noPlayers}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {roster.map((player) => {
            const isSelected = selectedIds.includes(player.id);
            return (
              <span
                key={player.id}
                className={`inline-flex items-center gap-1.5 rounded-full border py-1.5 pl-3 pr-1.5 text-sm transition-colors ${
                  isSelected ? SELECTED_PLAYER_CLASS : IDLE_PLAYER_CLASS
                }`}
              >
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onToggle(player.id)}
                  className="font-medium"
                >
                  {isSelected ? "✓ " : ""}
                  {player.name}
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(player.id)}
                  aria-label={messages.setup.removePlayer(player.name)}
                  className="flex h-5 w-5 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-200 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
