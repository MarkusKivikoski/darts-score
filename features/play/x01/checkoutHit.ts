// Did the dart just thrown hit what the checkout hint was suggesting? The
// hint (see `CheckoutHint`) shows up to CHECKOUT_ROUTE_LIMIT routes for the
// score left and the darts left in the turn; a dart that lands on the first
// target of any of them counts, and how far that route was from done drives
// the build-up of the impact on the thrower's card.

import { isSameDart } from "@/domain/core/dart";
import type { X01Game } from "@/domain/x01/x01Game";
import { checkoutRoutes, CHECKOUT_ROUTE_LIMIT } from "@/domain/x01/x01Rules";
import { dartJustThrown } from "./latestDart";

export type CheckoutHit = {
  playerIndex: number;
  /** Darts the route still needed when this one hit, itself included — 1 is the finish. */
  dartsToFinish: number;
};

/** The latest dart, if it hit the next target of a checkout the hint was showing. */
export function latestCheckoutHit(game: X01Game): CheckoutHit | null {
  const thrown = dartJustThrown(game);
  if (!thrown) return null;
  const routes = checkoutRoutes(
    thrown.remainingBefore,
    thrown.dartsLeftBefore,
    game.outRule,
    CHECKOUT_ROUTE_LIMIT,
  );
  const hitRoutes = routes.filter((route) => isSameDart(route[0], thrown.dart));
  if (hitRoutes.length === 0) return null;
  const dartsToFinish = Math.min(...hitRoutes.map((route) => route.length));
  return { playerIndex: thrown.playerIndex, dartsToFinish };
}
