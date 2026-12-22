import {
  KILLER_VARIANTS,
  ROUND_LIMIT_CHOICES,
  STRICT_LIVES_CHOICES,
} from "@/domain/killer/killerRules";
import { useMessages } from "@/shared/i18n/useMessages";
import ChoiceChip from "@/shared/ui/ChoiceChip";
import NumberChoiceRow from "./NumberChoiceRow";
import SetupSection from "./SetupSection";
import type { KillerSetup } from "./setupDraft";

/** Casual or strict, plus that variant's one number: round limit or lives. */
export default function KillerSetupSections({
  setup,
  onChange,
}: {
  setup: KillerSetup;
  onChange: (setup: KillerSetup) => void;
}) {
  const messages = useMessages();
  return (
    <SetupSection title={messages.killer.rules}>
      <div className="flex flex-wrap gap-2">
        {KILLER_VARIANTS.map((variant) => (
          <ChoiceChip
            key={variant}
            isActive={setup.variant === variant}
            onClick={() => onChange({ ...setup, variant })}
          >
            {messages.killer.variants[variant]}
          </ChoiceChip>
        ))}
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        {messages.killer.variantDescriptions[setup.variant]}
      </p>
      {setup.variant === "casual" ? (
        <NumberChoiceRow
          label={messages.killer.roundLimit}
          choices={ROUND_LIMIT_CHOICES}
          value={setup.roundLimit}
          onChange={(roundLimit) => onChange({ ...setup, roundLimit })}
        />
      ) : (
        <NumberChoiceRow
          label={messages.killer.lives}
          choices={STRICT_LIVES_CHOICES}
          value={setup.lives}
          onChange={(lives) => onChange({ ...setup, lives })}
        />
      )}
      <p className="mt-4 text-xs text-zinc-500">{messages.killer.sectorsDrawn}</p>
    </SetupSection>
  );
}
