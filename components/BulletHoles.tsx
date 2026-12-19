import type { BulletHole as BulletHoleSpot } from "@/lib/killerShots";
import BulletHole from "./BulletHole";

/** This turn's bullet holes, laid over a card — put it inside the card's `relative` box. */
export default function BulletHoles({ holes }: { holes: BulletHoleSpot[] }) {
  if (holes.length === 0) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {holes.map((hole) => (
        <BulletHole key={hole.id} hole={hole} />
      ))}
    </span>
  );
}
