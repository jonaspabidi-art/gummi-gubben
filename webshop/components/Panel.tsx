"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { usePanel, visaPanel, type PanelNamn } from "@/lib/lagring";
import Ikon from "./Ikon";

type Props = { namn: PanelNamn; titel: string; children: ReactNode };

/** Modal panel. Stängs med Esc, kryss, klick utanför eller när man följer en länk. */
export default function Panel({ namn, titel, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const oppen = usePanel() === namn;
  useEffect(() => {
    const d = ref.current;
    if (oppen && !d?.open) d?.showModal();
    if (!oppen && d?.open) d.close();
  }, [oppen]);
  return (
    <dialog
      ref={ref}
      className={`panel panel-${namn}`}
      aria-label={titel}
      onClose={() => { if (oppen) visaPanel(null); }}
      onClick={(e) => {
        const t = e.target as HTMLElement;
        if (t === ref.current || t.closest("a")) visaPanel(null);
      }}
    >
      {oppen && (
        <div className="panelyta">
          <div className="paneltopp">
            <h2>{titel}</h2>
            <button className="ikonknapp" aria-label="Stäng" onClick={() => visaPanel(null)}><Ikon namn="kryss" /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
