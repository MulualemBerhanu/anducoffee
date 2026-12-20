import { useState } from "react";
import { Link } from "react-router-dom";
import type { Lot } from "../data/content";
import { Arrow } from "./Marks";

export default function LotLedger({
  lots,
  layout = "list",
  activeId,
  onActivate,
}: {
  lots: Lot[];
  layout?: "list" | "sheet";
  activeId?: string;
  onActivate?: (id: string) => void;
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({});

  if (lots.length === 0) {
    return <p className="empty">No lot sits at that crossing.</p>;
  }

  return (
    <div className={layout === "sheet" ? "ledger offer-sheet" : "ledger"}>
      {lots.map((lot) => {
        const isOpen = Boolean(open[lot.id]);
        const panelId = `lot-panel-${lot.id}`;
        const buttonId = `lot-btn-${lot.id}`;
        return (
          <article
            key={lot.id}
            id={lot.id}
            className={["lot", isOpen ? "is-open" : "", lot.id === activeId ? "is-current" : ""].filter(Boolean).join(" ")}
          >
            <button
              id={buttonId}
              className="lot-main"
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => {
                onActivate?.(lot.id);
                setOpen((current) => ({ ...current, [lot.id]: !current[lot.id] }));
              }}
            >
              <span className="lot-code">{lot.code}</span>
              <span className="lot-score">
                <span className="vh">Cupping score </span>
                {lot.score.toFixed(2)}
              </span>
              <span className="lot-name">{lot.name}</span>
              <span className="lot-meta">
                {lot.region} · {lot.process} · {lot.altitude.toLocaleString("en-US")} m · {lot.status}
              </span>
              <span className="lot-action">{isOpen ? "Close" : "Open"}</span>
            </button>
            {isOpen ? (
              <div className="lot-more" id={panelId} role="region" aria-labelledby={buttonId}>
                <p>{lot.profile}</p>
                <ul className="notes">
                  {lot.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
                <p className="fine">
                  {lot.place} · {lot.variety} · {lot.bags} bags · harvest {lot.harvest} · {lot.source} lot
                </p>
                <Link className="link-arrow" to={`/samples?lot=${lot.id}`}>
                  Request this lot <Arrow />
                </Link>
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
