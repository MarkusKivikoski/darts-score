import type { ReactNode } from "react";

/** One line on the settings screen: what it is on the left, the control on the right. */
export default function SettingsRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </div>
  );
}
