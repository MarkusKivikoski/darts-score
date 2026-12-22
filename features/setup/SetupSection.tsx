import type { ReactNode } from "react";
import { CARD_CLASS } from "@/shared/ui/styles";

/** A titled card on the setup screen. */
export default function SetupSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={`${CARD_CLASS} p-5`}>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">{title}</h2>
      {children}
    </section>
  );
}
