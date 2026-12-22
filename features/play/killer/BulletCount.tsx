import { DARTS_PER_TURN } from "@/domain/core/dart";
import { useMessages } from "@/shared/i18n/useMessages";
import PixelBullet from "./PixelBullet";

/** A killer's darts this turn as bullets — one goes with each dart entered. */
export default function BulletCount({ dartsThrown }: { dartsThrown: number }) {
  const messages = useMessages();
  const bulletsLeft = Math.max(0, DARTS_PER_TURN - dartsThrown);
  // Spent bullets go from the left, so the ones left stay beside the dart slots.
  const spentCount = DARTS_PER_TURN - bulletsLeft;
  const bullets = Array.from({ length: DARTS_PER_TURN }, (_, bulletIndex) => bulletIndex < spentCount);
  return (
    <span
      role="img"
      aria-label={messages.killer.bulletsLeft(bulletsLeft)}
      className="flex shrink-0 items-end gap-1"
    >
      {bullets.map((isSpent, bulletIndex) => (
        <PixelBullet key={bulletIndex} isSpent={isSpent} />
      ))}
    </span>
  );
}
