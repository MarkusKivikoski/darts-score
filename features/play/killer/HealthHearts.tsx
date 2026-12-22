import { useMessages } from "@/shared/i18n/useMessages";
import PixelHeart from "./PixelHeart";

/** One pixel heart per point of health, red up to the player's current health. */
export default function HealthHearts({ health, max }: { health: number; max: number }) {
  const messages = useMessages();
  const hearts = Array.from({ length: max }, (_, heartIndex) => heartIndex < health);
  return (
    <span
      role="img"
      aria-label={messages.killer.health(health, max)}
      className="flex shrink-0 items-center gap-1"
    >
      {hearts.map((isFilled, heartIndex) => (
        <PixelHeart key={heartIndex} isFilled={isFilled} />
      ))}
    </span>
  );
}
