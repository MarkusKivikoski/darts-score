"use client";

import { useState } from "react";
import { OUT_RULE_LABELS, type OutRule } from "@/lib/darts";
import type { GameConfig, MatchSettings } from "@/lib/dartsGame";
import type { PlayerRef } from "@/lib/players";
import { formatDraftFrom, toMatchFormat } from "@/lib/setupDraft";
import { shuffled, withItemMoved } from "@/lib/utils";
import ChoiceChip from "./ChoiceChip";
import MatchFormatPicker from "./MatchFormatPicker";
import PlayerRoster from "./PlayerRoster";
import SetupSection from "./SetupSection";
import StartScorePicker from "./StartScorePicker";
import ThrowingOrder from "./ThrowingOrder";
import { useMessages } from "@/hooks/useMessages";

const OUT_RULES: OutRule[] = ["double", "single", "master"];

/** Pick players and their throwing order, the starting score, out rule and match format. */
export default function GameSetup({
  roster,
  defaults,
  onAddPlayer,
  onRemovePlayer,
  onStart,
}: {
  roster: PlayerRef[];
  defaults: MatchSettings;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (playerId: string) => void;
  onStart: (config: GameConfig) => void;
}) {
  const messages = useMessages();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [startScore, setStartScore] = useState(defaults.startScore);
  const [outRule, setOutRule] = useState<OutRule>(defaults.outRule);
  const [formatDraft, setFormatDraft] = useState(() => formatDraftFrom(defaults.format));

  // Derived each render, so a player removed from the roster drops out of the order.
  const throwingOrder = selectedIds.flatMap((playerId) =>
    roster.filter((player) => player.id === playerId),
  );
  const throwingOrderIds = throwingOrder.map((player) => player.id);

  function handleToggle(playerId: string) {
    setSelectedIds((current) =>
      current.includes(playerId)
        ? current.filter((selectedId) => selectedId !== playerId)
        : [...current, playerId],
    );
  }

  function handleStart() {
    if (throwingOrder.length === 0) return;
    onStart({ startScore, outRule, format: toMatchFormat(formatDraft), players: throwingOrder });
  }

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

      <SetupSection title={messages.setup.startingScore}>
        <StartScorePicker value={startScore} onChange={setStartScore} />
      </SetupSection>

      <SetupSection title={messages.setup.finishingRule}>
        <div className="flex flex-wrap gap-2">
          {OUT_RULES.map((rule) => (
            <ChoiceChip key={rule} isActive={outRule === rule} onClick={() => setOutRule(rule)}>
              {OUT_RULE_LABELS[rule]}
            </ChoiceChip>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">{messages.setup.outRuleDescriptions[outRule]}</p>
      </SetupSection>

      <SetupSection title={messages.setup.matchFormat}>
        <MatchFormatPicker draft={formatDraft} onChange={setFormatDraft} />
      </SetupSection>

      <button
        type="button"
        onClick={handleStart}
        disabled={throwingOrder.length === 0}
        className="w-full rounded-xl bg-emerald-600 py-3.5 text-base font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600"
      >
        {throwingOrder.length === 0 ? messages.setup.selectPlayers : messages.setup.startGame(throwingOrder.length)}
      </button>
    </div>
  );
}
