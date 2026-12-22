"use client";

import { useMemo } from "react";
import { groupByDay, summarizeGame, type SavedGame } from "@/domain/history/gameHistory";
import { useMessages } from "@/shared/i18n/useMessages";
import { CARD_CLASS, TOP_BAR_BUTTON_CLASS } from "@/shared/ui/styles";
import { EVENT_TONE_CLASSES } from "@/shared/ui/eventToneClasses";
import HistoryBackup from "./HistoryBackup";
import HistoryGameRow from "./HistoryGameRow";

/** Every finished game saved on this device, grouped by day, plus backup controls. */
export default function HistoryView({
  history,
  hasWriteFailed,
  onOpenGame,
  onDeleteGame,
  onImport,
  onBack,
}: {
  history: SavedGame[];
  hasWriteFailed: boolean;
  onOpenGame: (gameId: string) => void;
  onDeleteGame: (gameId: string) => void;
  onImport: (text: string) => number | null;
  onBack: () => void;
}) {
  const messages = useMessages();
  const days = useMemo(
    () =>
      groupByDay(history).map((day) => ({
        ...day,
        rows: day.games.map((saved) => ({ saved, summary: summarizeGame(saved) })),
      })),
    [history],
  );

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
        <button type="button" onClick={onBack} className={TOP_BAR_BUTTON_CLASS}>
          {messages.history.back}
        </button>
        <span className="tabular-nums">{messages.history.gameCount(history.length)}</span>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">{messages.history.title}</h1>

      {hasWriteFailed && (
        <p role="alert" className={`rounded-xl border px-3 py-2 text-sm ${EVENT_TONE_CLASSES.bust}`}>
          {messages.history.storageWarning}
        </p>
      )}

      {history.length === 0 ? (
        <p className="text-sm text-zinc-500">{messages.history.empty}</p>
      ) : (
        days.map((day) => (
          <section key={day.dayKey} className={`${CARD_CLASS} px-4 pt-3`}>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              {messages.format.day(day.games[0].finishedAt)}
            </h2>
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {day.rows.map(({ saved, summary }) => (
                <HistoryGameRow
                  key={saved.game.id}
                  saved={saved}
                  summary={summary}
                  onOpen={saved.game.mode === "x01" ? () => onOpenGame(saved.game.id) : undefined}
                  onDelete={() => onDeleteGame(saved.game.id)}
                />
              ))}
            </ul>
          </section>
        ))
      )}

      <HistoryBackup history={history} onImport={onImport} />
    </div>
  );
}
