import { gameStatus } from "@/domain/game/gameCopy";
import { isVictoryEvent, type Game } from "@/domain/game/gameMode";
import { useMessages } from "@/shared/i18n/useMessages";
import { EVENT_TONE_CLASSES } from "@/shared/ui/eventToneClasses";

/**
 * One fixed-height line above the keypad: the latest event (bust, hit, leg
 * won, …) or whose throw it is. Fixed height so the keypad never jumps.
 * Gone while a win is announced — `WinnerBanner` shows that big instead.
 */
export default function StatusStrip({ game }: { game: Game }) {
  const messages = useMessages();
  if (isVictoryEvent(game)) return null;
  const { tone, text } = gameStatus(game, messages);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mb-2 truncate rounded-xl border px-3 py-2 text-sm font-medium ${EVENT_TONE_CLASSES[tone]}`}
    >
      {text}
    </div>
  );
}
