"use client";

import { useRef } from "react";
import type { Dart } from "@/domain/core/dart";
import { isAcceptingDarts, type X01Game } from "@/domain/x01/x01Game";
import { useElementHeight } from "@/shared/hooks/useElementHeight";
import { useMessages } from "@/shared/i18n/useMessages";
import { SECONDARY_BUTTON_CLASS } from "@/shared/ui/styles";
import BottomPanel from "@/features/play/common/BottomPanel";
import MatchActions from "@/features/play/common/MatchActions";
import NumberPad from "@/features/play/common/NumberPad";
import StatusStrip from "@/features/play/common/StatusStrip";
import { ACTIVE_CARD_GAP_PX } from "@/features/play/common/playLayout";
import TumbleweedRoll from "@/features/play/effects/TumbleweedRoll";
import { useTumbleweed } from "@/features/play/effects/useTumbleweed";
import { useWinImpact } from "@/features/play/effects/useWinImpact";
import X01InfoBar from "./X01InfoBar";
import X01PlayerList from "./X01PlayerList";
import { useCheckoutHitImpact } from "./useCheckoutHitImpact";
import { useMaximumCelebration } from "./useMaximumCelebration";
import { useTrebleTwentyImpact } from "./useTrebleTwentyImpact";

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
      <X01InfoBar
        game={displayGame}
        onEndGame={onEndGame}
        onStopPlayingOn={onShowStandings}
        onShowStats={onShowStats}
      />
      <X01PlayerList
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
