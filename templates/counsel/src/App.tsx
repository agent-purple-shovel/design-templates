import { useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Columns2,
  FileText,
  List,
  PanelLeft,
  Scale,
  Undo2,
  X,
} from "lucide-react";
import { clauses, changes, type Clause } from "./agreement";
import "./counsel.css";

const views = ["Original", "Redline", "Revised"] as const;
type View = (typeof views)[number];
type Decision = { index: number; accepted: boolean };

function Wording({
  clause,
  view,
  decision,
}: {
  clause: Clause;
  view: View;
  decision?: Decision;
}) {
  const edit = clause.change;
  if (!edit) return <>{clause.text}</>;
  const useRevision =
    view === "Redline" ? decision?.accepted : view === "Revised";
  return (
    <>
      {clause.text}
      {useRevision === undefined ? (
        <>
          <del>{edit.from}</del> <ins>{edit.to}</ins>
        </>
      ) : useRevision ? (
        edit.to
      ) : (
        edit.from
      )}
      {edit.after}
    </>
  );
}

function Brand() {
  return (
    <div className="counsel-brand">
      <svg
        width="32"
        height="34"
        viewBox="0 0 32 34"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M1 8 16 1l15 7v1H1zM3 11h26v2H3zM4 15h5l-1 1v10l1 1H4l1-1V16zm9.5 0h5l-1 1v10l1 1h-5l1-1V16zM23 15h5l-1 1v10l1 1h-5l1-1V16zM3 29h26v1.5H3zM1 32h30v1.5H1z" />
      </svg>
      Counsel
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<View>("Redline");
  const [history, setHistory] = useState<Decision[]>([]);
  const [active, setActive] = useState(0);
  const [outline, setOutline] = useState(true);
  const rows = useRef<(HTMLElement | null)[]>([]);
  const start = useRef<HTMLDivElement>(null);
  const reviewing = view === "Redline";
  const pending = changes.filter(
    (index) => !history.some((d) => d.index === index),
  );

  function go(index: number) {
    setActive(index);
    window.requestAnimationFrame(() => {
      const row = rows.current[index];
      row?.focus({ preventScroll: true });
      row?.scrollIntoView({ block: "nearest" });
    });
  }
  function next(forward: boolean) {
    const order = forward ? pending : [...pending].reverse();
    const index =
      order.find((i) => (forward ? i > active : i < active)) ?? order[0];
    if (index !== undefined) go(index);
  }
  function decide(index: number, accepted: boolean) {
    setHistory([...history, { index, accepted }]);
    const remaining = pending.filter((i) => i !== index);
    go(remaining.find((i) => i > index) ?? remaining[0] ?? index);
  }
  function undo() {
    const last = history.at(-1);
    if (!last) return;
    setView("Redline");
    setHistory(history.slice(0, -1));
    go(last.index);
  }
  function switchView(value: View) {
    setView(value);
    if (value === "Redline") setActive(pending[0] ?? 0);
    else setActive(0);
    start.current?.scrollIntoView({ block: "start" });
  }
  const last = history.at(-1);
  return (
    <div className="counsel-app" ref={start}>
      <div className="counsel-top">
        <header className="counsel-header">
          <Brand />
          <div className="counsel-file">
            <FileText size={16} />
            Master Services Agreement
          </div>
          <button className="counsel-undo" disabled={!last} onClick={undo}>
            <Undo2 size={17} />
            Undo
          </button>
          <span className="counsel-avatar" aria-label="Evelyn Chen">
            EC
          </span>
        </header>
        <div className="counsel-tools">
          <button
            className="counsel-toggle"
            aria-expanded={outline}
            onClick={() => setOutline(!outline)}
          >
            <PanelLeft size={17} />
            Outline
          </button>
          <label className="counsel-jump">
            <List size={21} />
            <select
              aria-label="Jump to clause"
              value=""
              onChange={(e) => go(Number(e.target.value))}
            >
              <option value="" disabled>
                Jump to clause
              </option>
              {clauses.map((c, i) => (
                <option key={c.title} value={i}>
                  {i + 1}. {c.title}
                </option>
              ))}
            </select>
          </label>
          <div
            className="counsel-modes"
            role="group"
            aria-label="Compare revisions"
          >
            {views.map((v) => (
              <button
                key={v}
                aria-pressed={v === view}
                onClick={() => switchView(v)}
              >
                {v === "Redline" && <Columns2 size={15} />}
                {v}
              </button>
            ))}
          </div>
          <div className="counsel-navigation">
            {reviewing ? (
              <>
                <span
                  role="status"
                  className={
                    pending.length ? "counsel-remaining" : "counsel-done"
                  }
                >
                  {pending.length ? (
                    <>
                      {pending.length}{" "}
                      <span className="counsel-long">
                        change{pending.length !== 1 ? "s" : ""}{" "}
                      </span>
                      left
                    </>
                  ) : (
                    "Reviewed"
                  )}
                </span>
                {pending.length > 0 && (
                  <>
                    <button
                      aria-label="Previous pending change"
                      onClick={() => next(false)}
                    >
                      <ChevronUp size={18} />
                    </button>
                    <button
                      aria-label="Next pending change"
                      onClick={() => next(true)}
                    >
                      <ChevronDown size={18} />
                    </button>
                  </>
                )}
              </>
            ) : (
              <span>{view === "Original" ? "v1 · 12 May" : "v2 · 14 May"}</span>
            )}
          </div>
        </div>
      </div>
      <div className="counsel-layout">
        {outline && (
          <aside className="counsel-sidebar">
            <nav aria-label="Clauses">
              <h2>Clauses</h2>
              {clauses.map((c, i) => (
                <button
                  key={c.title}
                  aria-current={active === i ? "location" : undefined}
                  onClick={() => go(i)}
                >
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {c.title}
                  {reviewing &&
                    c.change &&
                    (pending.includes(i) ? (
                      <i aria-label="Pending" />
                    ) : (
                      <Check size={14} aria-label="Reviewed" />
                    ))}
                </button>
              ))}
            </nav>
            <div className="counsel-revisions">
              <h2>Revisions</h2>
              <button onClick={() => switchView("Revised")}>
                <span>v2</span>
                <div>
                  Amelia Hart<small>14 May 2026</small>
                </div>
              </button>
              <button onClick={() => switchView("Original")}>
                <span>v1</span>
                <div>
                  Evelyn Chen<small>12 May 2026</small>
                </div>
              </button>
            </div>
          </aside>
        )}
        <main className="counsel-desk">
          <article
            className={
              reviewing ? "counsel-paper" : "counsel-paper counsel-copy"
            }
          >
            {reviewing && (
              <nav className="counsel-index" aria-label="Change index">
                <h2>Change index</h2>
                {changes.map((i) => {
                  const edit = clauses[i].change!;
                  const decision = history.find((d) => d.index === i);
                  return (
                    <button
                      key={i}
                      onClick={() => go(i)}
                      aria-label={`Clause ${i + 1}, ${edit.from} to ${edit.to}, ${decision ? (decision.accepted ? "accepted" : "rejected") : "pending"}`}
                    >
                      <span>§ {i + 1}</span>
                      {edit.from}
                      <ArrowRight size={14} />
                      {edit.to}
                      {decision &&
                        (decision.accepted ? (
                          <Check size={16} />
                        ) : (
                          <X size={16} />
                        ))}
                    </button>
                  );
                })}
              </nav>
            )}
            <div className="counsel-intro">
              <div className="counsel-folio">
                <span>MSA–026</span>
                <span>{view === "Original" ? "12" : "14"} May 2026</span>
              </div>
              <div className="counsel-seal">
                <Scale size={32} strokeWidth={1.3} />
              </div>
              <h1>Master Services Agreement</h1>
              <p>
                This Agreement is made between{" "}
                <strong>Westhaven Group Pty Ltd</strong> (the <em>Client</em>)
                and <strong>Folio Studio Pty Ltd</strong> (the{" "}
                <em>Consultant</em>).
              </p>
            </div>
            {clauses.map((c, i) => {
              const decision = history.find((d) => d.index === i);
              return (
                <section
                  ref={(el) => {
                    rows.current[i] = el;
                  }}
                  tabIndex={-1}
                  aria-label={c.title}
                  key={c.title}
                  className="counsel-row"
                >
                  <div className="counsel-clause">
                    <h2>
                      <span>{i + 1}.</span>
                      {c.title}
                    </h2>
                    <p>
                      <Wording clause={c} view={view} decision={decision} />
                    </p>
                  </div>
                  {reviewing && c.change && (
                    <aside
                      className="counsel-note"
                      data-current={active === i && !decision}
                      aria-label={"Review " + c.title}
                    >
                      <div className="counsel-author">
                        <span>AH</span>Amelia Hart<small>14 May</small>
                      </div>
                      {decision ? (
                        <div className="counsel-result">
                          {decision.accepted ? (
                            <Check size={16} />
                          ) : (
                            <X size={16} />
                          )}
                          {decision.accepted ? "Accepted" : "Rejected"}
                          {decision === last && (
                            <button onClick={undo}>
                              <Undo2 size={14} /> Undo
                            </button>
                          )}
                        </div>
                      ) : (
                        <>
                          <p>{c.change.note}</p>
                          <div className="counsel-actions">
                            <button onClick={() => decide(i, true)}>
                              <Check size={16} />
                              Accept
                            </button>
                            <button onClick={() => decide(i, false)}>
                              <X size={16} />
                              Reject
                            </button>
                          </div>
                        </>
                      )}
                    </aside>
                  )}
                </section>
              );
            })}
            <div className="counsel-end">◆</div>
          </article>
        </main>
      </div>
    </div>
  );
}
