"use client";

import { useRef } from "react";
import type { Dart } from "@/lib/darts";
import { isAcceptingDarts, type X01Game } from "@/lib/dartsGame";
import { ACTIVE_CARD_GAP_PX, SECONDARY_BUTTON_CLASS } from "@/lib/constants";
import { useElementHeight } from "@/hooks/useElementHeight";
import { useMaximumCelebration } from "@/hooks/useMaximumCelebration";
import { useWinImpact } from "@/hooks/useWinImpact";
import { useCheckoutHitImpact } from "@/hooks/useCheckoutHitImpact";
import { useTrebleTwentyImpact } from "@/hooks/useTrebleTwentyImpact";
import { useTumbleweed } from "@/hooks/useTumbleweed";
import BottomPanel from "./BottomPanel";
import GameInfoBar from "./GameInfoBar";
import MatchActions from "./MatchActions";
import NumberPad from "./NumberPad";
import PlayerList from "./PlayerList";
import StatusStrip from "./StatusStrip";
import TumbleweedRoll from "./TumbleweedRoll";
import { useMessages } from "@/hooks/useMessages";

/** Keys stay visible but untouchable while a 180 holds the turn. */
const HELD_KEYPAD_CLASS = "opacity-60 transition-opacity";

export default function X01GameView({
  game,
  canUndo,
  onDart,
  onUndo,
  onPlayOn,
  onShowStandings,
  onEndGame,
  onRematch,
  onShowStats,
}: {
  game: X01Game;
  canUndo: boolean;
  onDart: (dart: Dart) => void;
  onUndo: () => void;
  onPlayOn: () => void;
  onShowStandings: () => void;
  onEndGame: () => void;
  onRematch: () => void;
  onShowStats: () => void;
}) {
  const messages = useMessages();
  const bottomPanelRef = useRef<HTMLDivElement>(null);
  const bottomPanelHeight = useElementHeight(bottomPanelRef);
  // Shown in place of `game` while a 180 is celebrated; actions still go to the real game.
  const { displayGame, impactCue: maximumCue, isHoldingTurn } = useMaximumCelebration(game);
  const winCue = useWinImpact(game);
  const checkoutHitCue = useCheckoutHitImpact(game);
  const trebleTwentyCue = useTrebleTwentyImpact(game);
  // One impact per dart: a win beats a 180, which beats a checkout hit, which beats a T20.
  const impactCue = winCue ?? maximumCue ?? checkoutHitCue ?? trebleTwentyCue;
  const tumbleweedId = useTumbleweed(game);

  return (
    <div className="space-y-3">
      <GameInfoBar
        game={displayGame}
        onEndGame={onEndGame}
        onStopPlayingOn={onShowStandings}
        onShowStats={onShowStats}
      />
      <PlayerList
        game={displayGame}
        impactCue={impactCue}
        scrollMarginBottom={bottomPanelHeight + ACTIVE_CARD_GAP_PX}
      />
      {!isAcceptingDarts(displayGame) && (
        <button type="button" onClick={onShowStats} className={`${SECONDARY_BUTTON_CLASS} w-full`}>
          {messages.stats.matchStats}
        </button>
      )}

      <BottomPanel panelRef={bottomPanelRef} height={bottomPanelHeight}>
        {tumbleweedId && <TumbleweedRoll key={tumbleweedId} />}
        <StatusStrip game={displayGame} />
        {isAcceptingDarts(displayGame) ? (
          <div inert={isHoldingTurn} className={isHoldingTurn ? HELD_KEYPAD_CLASS : undefined}>
            <NumberPad onDart={onDart} onUndo={onUndo} canUndo={canUndo} />
          </div>
        ) : displayGame.phase === "matchWon" ? (
          <MatchActions
            primary={{ label: messages.game.playOnForPlaces, onClick: onPlayOn }}
            secondary={{ label: messages.game.endGame, onClick: onShowStandings }}
            canUndo={canUndo}
            onUndo={onUndo}
          />
        ) : (
          <MatchActions
            primary={{ label: messages.game.rematch, onClick: onRematch }}
            secondary={{ label: messages.game.menu, onClick: onEndGame }}
            canUndo={canUndo}
            onUndo={onUndo}
          />
        )}
      </BottomPanel>
    </div>
  );
}
