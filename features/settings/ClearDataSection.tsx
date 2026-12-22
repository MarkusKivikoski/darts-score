"use client";

import { useState } from "react";
import { useConfirmStep } from "@/shared/hooks/useConfirmStep";
import { useMessages } from "@/shared/i18n/useMessages";
import { CLEARABLE_STORAGE_KEYS } from "@/shared/storage/storageKeys";
import { clearStoredData } from "@/shared/storage/useLocalStorageState";
import { CARD_CLASS, DANGER_BUTTON_CLASS, TOP_BAR_BUTTON_CLASS } from "@/shared/ui/styles";

/** How long "Clear all data" waits for the second, confirming tap. */
const CLEAR_DATA_CONFIRM_TIMEOUT_MS = 5000;

type ClearResult = "cleared" | "failed";

/** Wipe everything the app saved on this device, behind an "are you sure?" second tap. */
export default function ClearDataSection() {
  const messages = useMessages();
  const { isConfirming, requestConfirm, cancel } = useConfirmStep(CLEAR_DATA_CONFIRM_TIMEOUT_MS);
  const [result, setResult] = useState<ClearResult | null>(null);

  function handleRequestClear() {
    setResult(null);
    requestConfirm();
  }

  function handleConfirmClear() {
    cancel();
    setResult(clearStoredData(CLEARABLE_STORAGE_KEYS) ? "cleared" : "failed");
  }

  return (
    <section className={`${CARD_CLASS} p-4`}>
      <h2 className="text-sm font-semibold">{messages.settings.clearDataTitle}</h2>
      <p className="mt-0.5 text-xs text-zinc-400">{messages.settings.clearDataHint}</p>
      {isConfirming ? (
        <div className="mt-3 space-y-2 text-xs">
          <p role="alert" className="font-medium text-red-700 dark:text-red-300">
            {messages.settings.clearDataQuestion}
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={handleConfirmClear} className={DANGER_BUTTON_CLASS}>
              {messages.settings.confirmClearData}
            </button>
            <button type="button" onClick={cancel} className={TOP_BAR_BUTTON_CLASS}>
              {messages.settings.cancelClearData}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 text-xs">
          <button type="button" onClick={handleRequestClear} className={DANGER_BUTTON_CLASS}>
            {messages.settings.clearData}
          </button>
        </div>
      )}
      {result && (
        <p role="status" className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
          {result === "cleared" ? messages.settings.dataCleared : messages.settings.clearDataFailed}
        </p>
      )}
    </section>
  );
}
