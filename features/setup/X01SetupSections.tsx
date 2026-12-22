import { OUT_RULE_LABELS, type OutRule } from "@/domain/x01/x01Rules";
import { useMessages } from "@/shared/i18n/useMessages";
import ChoiceChip from "@/shared/ui/ChoiceChip";
import MatchFormatPicker from "./MatchFormatPicker";
import SetupSection from "./SetupSection";
import StartScorePicker from "./StartScorePicker";
import type { X01Draft } from "./setupDraft";

const OUT_RULES: OutRule[] = ["double", "single", "master"];

/** Starting score, out rule and match format. */
export default function X01SetupSections({
  draft,
  onChange,
}: {
  draft: X01Draft;
  onChange: (draft: X01Draft) => void;
}) {
  const messages = useMessages();
  return (
    <>
      <SetupSection title={messages.setup.startingScore}>
        <StartScorePicker
          value={draft.startScore}
          onChange={(startScore) => onChange({ ...draft, startScore })}
        />
      </SetupSection>

      <SetupSection title={messages.setup.finishingRule}>
        <div className="flex flex-wrap gap-2">
          {OUT_RULES.map((rule) => (
            <ChoiceChip
              key={rule}
              isActive={draft.outRule === rule}
              onClick={() => onChange({ ...draft, outRule: rule })}
            >
              {OUT_RULE_LABELS[rule]}
            </ChoiceChip>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          {messages.setup.outRuleDescriptions[draft.outRule]}
        </p>
      </SetupSection>

      <SetupSection title={messages.setup.matchFormat}>
        <MatchFormatPicker
          draft={draft.formatDraft}
          onChange={(formatDraft) => onChange({ ...draft, formatDraft })}
        />
      </SetupSection>
    </>
  );
}
