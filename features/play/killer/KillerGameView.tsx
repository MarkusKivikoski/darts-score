"use client";

import { useRef } from "react";
import type { Dart } from "@/domain/core/dart";
import { sectorOwnerNames, type KillerGame } from "@/domain/killer/killerGame";
import { useElementHeight } from "@/shared/hooks/useElementHeight";
import { useMessages } from "@/shared/i18n/useMessages";
import BottomPanel from "@/features/play/common/BottomPanel";
import MatchActions from "@/features/play/common/MatchActions";
import NumberPad from "@/features/play/common/NumberPad";
import StatusStrip from "@/features/play/common/StatusStrip";
import { ACTIVE_CARD_GAP_PX } from "@/features/play/common/playLayout";
import TumbleweedRoll from "@/features/play/effects/TumbleweedRoll";
import { useTumbleweed } from "@/features/play/effects/useTumbleweed";
import { useWinImpact } from "@/features/play/effects/useWinImpact";
import KillerInfoBar from "./KillerInfoBar";
import KillerPlayerList from "./KillerPlayerList";
import { useKillerShotImpact } from "./useKillerShotImpact";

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
            secondary={{ label: messages.game.menu, onClick: onEndGame }}
            canUndo={canUndo}
            onUndo={onUndo}
          />
        )}
      </BottomPanel>
    </div>
  );
}
