const TAB_CLASS =
  "shrink-0 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors";
const ACTIVE_TAB_CLASS = "border-emerald-600 bg-emerald-600 text-white";
const IDLE_TAB_CLASS =
  "border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

export type Tab = { id: string; label: string };

/** A scrolling row of tabs — one per player, say — that picks what shows below. */
export default function TabPicker({
  tabs,
  selectedId,
  onSelect,
  label,
}: {
  tabs: Tab[];
  selectedId: string;
  onSelect: (tabId: string) => void;
  label?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1.5 overflow-x-auto pb-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={tab.id === selectedId}
          onClick={() => onSelect(tab.id)}
          className={`${TAB_CLASS} ${tab.id === selectedId ? ACTIVE_TAB_CLASS : IDLE_TAB_CLASS}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
