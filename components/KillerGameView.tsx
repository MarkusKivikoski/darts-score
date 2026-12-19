"use client";

import { useRef } from "react";
import type { Dart } from "@/lib/darts";
import { sectorOwnerNames, type KillerGame } from "@/lib/killerGame";
import { ACTIVE_CARD_GAP_PX } from "@/lib/constants";
import { useElementHeight } from "@/hooks/useElementHeight";
import { useKillerShotImpact } from "@/hooks/useKillerShotImpact";
import { useWinImpact } from "@/hooks/useWinImpact";
import { useTumbleweed } from "@/hooks/useTumbleweed";
import BottomPanel from "./BottomPanel";
import KillerInfoBar from "./KillerInfoBar";
import KillerPlayerList from "./KillerPlayerList";
import MatchActions from "./MatchActions";
import NumberPad from "./NumberPad";
import StatusStrip from "./StatusStrip";
import TumbleweedRoll from "./TumbleweedRoll";
import { useMessages } from "@/hooks/useMessages";

/** A Killer game: everyone's number and health, with the keypad labelled by owner. */
export default function KillerGameView({
  game,
  canUndo,
  onDart,
  onUndo,
  onEndGame,
  onRematch,
}: {
  game: KillerGame;
  canUndo: boolean;
  onDart: (dart: Dart) => void;
  onUndo: () => void;
  onEndGame: () => void;
  onRematch: () => void;
}) {
  const messages = useMessages();
  const bottomPanelRef = useRef<HTMLDivElement>(null);
  const bottomPanelHeight = useElementHeight(bottomPanelRef);
  const winImpact = useWinImpact(game);
  const shotImpact = useKillerShotImpact(game);
  const impactCue = winImpact ?? shotImpact;
  const tumbleweedId = useTumbleweed(game);

  return (
    <div className="space-y-3">
      <KillerInfoBar game={game} onEndGame={onEndGame} />
      <KillerPlayerList
        game={game}
        impactCue={impactCue}
        scrollMarginBottom={bottomPanelHeight + ACTIVE_CARD_GAP_PX}
      />

      <BottomPanel panelRef={bottomPanelRef} height={bottomPanelHeight}>
        {tumbleweedId && <TumbleweedRoll key={tumbleweedId} />}
        <StatusStrip game={game} />
        {game.phase === "playing" ? (
          <NumberPad
            onDart={onDart}
            onUndo={onUndo}
            canUndo={canUndo}
            keyCaptions={sectorOwnerNames(game)}
          />
        ) : (
          <MatchActions
            primary={{ label: messages.game.rematch, onClick: onRematch }}
            secondary={{ label: messages.game.backToMenu, onClick: onEndGame }}
            canUndo={canUndo}
            onUndo={onUndo}
          />
        )}
      </BottomPanel>
    </div>
  );
}
