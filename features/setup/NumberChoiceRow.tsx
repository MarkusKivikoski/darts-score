import ChoiceChip from "@/shared/ui/ChoiceChip";

/** A labelled row of number chips, e.g. lives or a round limit. */
export default function NumberChoiceRow({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: number[];
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="mt-4">
      <h3 className="mb-2 text-sm text-zinc-700 dark:text-zinc-300">{label}</h3>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => (
          <ChoiceChip key={choice} isActive={value === choice} onClick={() => onChange(choice)}>
            {choice}
          </ChoiceChip>
        ))}
      </div>
    </div>
  );
}
