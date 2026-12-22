"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { createBackup, type SavedGame } from "@/domain/history/gameHistory";
import { useMessages } from "@/shared/i18n/useMessages";
import { downloadTextFile } from "@/shared/lib/browser";
import { dateStamp } from "@/shared/lib/formatting";
import { CARD_CLASS, TOP_BAR_BUTTON_CLASS } from "@/shared/ui/styles";

const BACKUP_FILE_PREFIX = "darts-history-";
const BACKUP_MIME_TYPE = "application/json";
const BACKUP_FILE_ACCEPT = "application/json,.json";

/** Export the history as a file, or merge one back in. */
export default function HistoryBackup({
  history,
  onImport,
}: {
  history: SavedGame[];
  onImport: (text: string) => number | null;
}) {
  const messages = useMessages();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  function handleExport() {
    downloadTextFile(
      `${BACKUP_FILE_PREFIX}${dateStamp()}.json`,
      createBackup(history, new Date().toISOString()),
      BACKUP_MIME_TYPE,
    );
  }

  async function handleFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const addedCount = onImport(await file.text());
    setMessage(addedCount === null ? messages.history.importFailed : messages.history.imported(addedCount));
    input.value = ""; // lets the same file be chosen again
  }

  return (
    <section className={`${CARD_CLASS} p-4`}>
      <h2 className="text-sm font-semibold">{messages.history.backupTitle}</h2>
      <p className="mt-0.5 text-xs text-zinc-400">{messages.history.backupHint}</p>
      <div className="mt-3 flex gap-2 text-xs">
        <button
          type="button"
          onClick={handleExport}
          disabled={history.length === 0}
          className={`${TOP_BAR_BUTTON_CLASS} disabled:opacity-40`}
        >
          {messages.history.exportBackup}
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={TOP_BAR_BUTTON_CLASS}
        >
          {messages.history.importBackup}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept={BACKUP_FILE_ACCEPT}
          onChange={handleFileChosen}
          className="hidden"
        />
      </div>
      {message && (
        <p role="status" className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
          {message}
        </p>
      )}
    </section>
  );
}
