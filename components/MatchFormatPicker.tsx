import { MIN_FORMAT_COUNT, type FormatDraft } from "@/lib/setupDraft";
import ChoiceChip from "./ChoiceChip";
import NumberStepper from "./NumberStepper";
import { useMessages } from "@/hooks/useMessages";

const FORMAT_CHOICES: {
  kind: FormatDraft["kind"];
  labelKey: "singleLeg" | "firstToLegs" | "legsAndSets";
}[] = [
  { kind: "single", labelKey: "singleLeg" },
  { kind: "legs", labelKey: "firstToLegs" },
  { kind: "sets", labelKey: "legsAndSets" },
];

/** Single leg, first to N legs, or legs & sets — with the counts each needs. */
export default function MatchFormatPicker({
  draft,
  onChange,
}: {
  draft: FormatDraft;
  onChange: (draft: FormatDraft) => void;
}) {
  const messages = useMessages();
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {FORMAT_CHOICES.map((choice) => (
          <ChoiceChip
            key={choice.kind}
            isActive={draft.kind === choice.kind}
            onClick={() => onChange({ ...draft, kind: choice.kind })}
          >
            {messages.setup[choice.labelKey]}
          </ChoiceChip>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {draft.kind === "legs" && (
          <NumberStepper
            label={messages.setup.legsToWinMatch}
            value={draft.legsToWin}
            min={MIN_FORMAT_COUNT}
            onChange={(legsToWin) => onChange({ ...draft, legsToWin })}
          />
        )}
        {draft.kind === "sets" && (
          <>
            <NumberStepper
              label={messages.setup.legsToWinSet}
              value={draft.legsPerSet}
              min={MIN_FORMAT_COUNT}
              onChange={(legsPerSet) => onChange({ ...draft, legsPerSet })}
            />
            <NumberStepper
              label={messages.setup.setsToWinMatch}
              value={draft.setsToWin}
              min={MIN_FORMAT_COUNT}
              onChange={(setsToWin) => onChange({ ...draft, setsToWin })}
            />
          </>
        )}
      </div>
    </>
  );
}
