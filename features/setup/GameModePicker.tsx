import { GAME_MODES, type GameMode } from "@/domain/game/gameMode";
import { useMessages } from "@/shared/i18n/useMessages";
import SegmentedControl from "@/shared/ui/SegmentedControl";
import SetupSection from "./SetupSection";

/** X01 | Killer — picks which settings show below it. */
export default function GameModePicker({
  value,
  onChange,
}: {
  value: GameMode;
  onChange: (mode: GameMode) => void;
}) {
  const messages = useMessages();
  const options = GAME_MODES.map((mode) => ({ value: mode, content: messages.modes[mode] }));
  return (
    <SetupSection title={messages.modes.label}>
      <SegmentedControl
        label={messages.modes.label}
        options={options}
        value={value}
        onChange={onChange}
        size="large"
      />
    </SetupSection>
  );
}
