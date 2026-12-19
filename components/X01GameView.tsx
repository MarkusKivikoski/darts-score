"use client";

import { useRef } from "react";
import type { Dart } from "@/lib/darts";
import { isAcceptingDarts, type X01Game } from "@/lib/dartsGame";
import { ACTIVE_CARD_GAP_PX, SECONDARY_BUTTON_CLASS } from "@/lib/constants";
import { useElementHeight } from "@/hooks/useElementHeight";
import BottomPanel from "./BottomPanel";
import GameInfoBar from "./GameInfoBar";
import MatchActions from "./MatchActions";
import NumberPad from "./NumberPad";
import PlayerList from "./PlayerList";
import StatusStrip from "./StatusStrip";
import { useMessages } from "@/hooks/useMessages";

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

  return (
    <div className="space-y-3">
      <GameInfoBar
        game={game}
        onEndGame={onEndGame}
        onStopPlayingOn={onShowStandings}
        onShowStats={onShowStats}
      />
      <PlayerList game={game} scrollMarginBottom={bottomPanelHeight + ACTIVE_CARD_GAP_PX} />
      {!isAcceptingDarts(game) && (
        <button type="button" onClick={onShowStats} className={`${SECONDARY_BUTTON_CLASS} w-full`}>
          {messages.stats.matchStats}
        </button>
      )}

      <BottomPanel panelRef={bottomPanelRef} height={bottomPanelHeight}>
        <StatusStrip game={game} />
        {isAcceptingDarts(game) ? (
          <NumberPad onDart={onDart} onUndo={onUndo} canUndo={canUndo} />
        ) : game.phase === "matchWon" ? (
          <MatchActions
            primary={{ label: messages.game.playOnForPlaces, onClick: onPlayOn }}
            secondary={{ label: messages.game.endGame, onClick: onShowStandings }}
            canUndo={canUndo}
            onUndo={onUndo}
          />
        ) : (
          <MatchActions
            primary={{ label: messages.game.rematch, onClick: onRematch }}
            secondary={{ label: messages.game.newGame, onClick: onEndGame }}
            canUndo={canUndo}
            onUndo={onUndo}
          />
        )}
      </BottomPanel>
    </div>
  );
}
