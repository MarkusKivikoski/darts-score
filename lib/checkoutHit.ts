// Did the dart just thrown hit what the checkout hint was suggesting? The
// hint (see `CheckoutHint`) shows up to CHECKOUT_ROUTE_LIMIT routes for the
// score left and the darts left in the turn; a dart that lands on the first
// target of any of them counts, and how far that route was from done drives
// the build-up of the impact on the thrower's card.

import { checkoutRoutes, dartScore, DARTS_PER_TURN, type Dart } from "@/lib/darts";
import { CHECKOUT_ROUTE_LIMIT } from "@/lib/constants";
import type { X01Game } from "@/lib/dartsGame";

export type CheckoutHit = {
  playerIndex: number;
  /** Darts the route still needed when this one hit, itself included — 1 is the finish. */
  dartsToFinish: number;
};

/** The latest dart, who threw it, and the score and darts they had just before. */
type DartJustThrown = {
  dart: Dart;
  playerIndex: number;
  remainingBefore: number;
  dartsLeftBefore: number;
};

function dartJustThrown(game: X01Game): DartJustThrown | null {
  const midTurnDart = game.currentDarts.at(-1);
  if (midTurnDart) {
    return {
      dart: midTurnDart,
      playerIndex: game.currentPlayer,
      remainingBefore: game.players[game.currentPlayer].remaining + dartScore(midTurnDart),
      dartsLeftBefore: DARTS_PER_TURN - game.currentDarts.length + 1,
    };
  }
  // Otherwise the latest dart ended a turn — unless nothing has been thrown yet.
  const lastTurn = game.turns.at(-1);
  const turnEndingDart = lastTurn?.darts.at(-1);
  if (!lastTurn || !turnEndingDart || lastTurn.isBust) return null;
  const thrower = game.players[lastTurn.playerIndex];
  // A checkout leaves the thrower on 0 — or, once the leg is over, already reset for the next.
  const hasCheckedOut = thrower.remaining === 0 || lastTurn.legNumber !== game.legNumber;
  return {
    dart: turnEndingDart,
    playerIndex: lastTurn.playerIndex,
    remainingBefore: hasCheckedOut
      ? dartScore(turnEndingDart)
      : thrower.remaining + dartScore(turnEndingDart),
    dartsLeftBefore: DARTS_PER_TURN - lastTurn.darts.length + 1,
  };
}

const isSameDart = (first: Dart, second: Dart): boolean =>
  first.value === second.value && first.multiplier === second.multiplier;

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
