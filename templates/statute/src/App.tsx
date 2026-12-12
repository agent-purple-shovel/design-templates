import { MatrixRow } from "./MatrixRow";
import React, { useState } from "react";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Database,
  Fingerprint,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  controls,
  domains,
  owners,
  frameworks,
  matches,
  statusOf,
  type Control,
  type Mapping,
} from "./matrix";
import { Dialog, Inspector } from "./Dialog";
import { Range } from "./Range";
import "./statute.css";

const sections = ["Control matrix", "Evidence", "Audit log"];
const tabs = ["All controls", "Gaps", "In review", "Covered"];
const symbols = [Fingerprint, Database, ShieldCheck];
type Panel = "audit" | "filters" | Control;
const empty = { owner: "", domain: "" };
function Brand() {
  return (
    <div className="statute-brand">
      <svg
        width="34"
        height="34"
        viewBox="0 0 32 32"
        aria-hidden="true"
        fill="currentColor"
      >
        <path d="M10 1h21l-5 6H5zm-6 8h22l-5 6H0zm7 8h21l-4 6H6zm-5 8h21l-5 6H1z" />
      </svg>
      Statute
    </div>
  );
}
export default function App() {
  const [rows, setRows] = useState<Record<string, Mapping[]>>(() =>
    Object.fromEntries(controls.map((c) => [c.id, c.initial])),
  );
  const [view, setView] = useState(0);
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [returnToAudit, setReturn] = useState(false);
  const [filters, setFilters] = useState(empty);
  const [signed, setSigned] = useState(false);
  const [history, setHistory] = useState([
    "Eleanor Kim opened the Q3 2026 audit",
  ]);
  const library = view === 1;
  const log = view === 2;
  const state = (c: Control) => statusOf(rows[c.id]);
  const remaining = controls.filter((c) => state(c) !== "Covered");
  const done = controls.length - remaining.length;
  const clear = () => {
    setTab(0);
    setQuery("");
    setFilters(empty);
    setCollapsed([]);
  };
  function record(event: string) {
    setHistory([event, ...history]);
  }
  function close() {
    setPanel(returnToAudit ? "audit" : null);
    setReturn(false);
  }
  const found = controls.filter(
    (c) =>
      matches(c, query) &&
      (!filters.owner || filters.owner === c.owner) &&
      (!filters.domain || filters.domain === c.domain),
  );
  const inTab = (c: Control, index: number) =>
    [
      true,
      state(c) === "Gap",
      state(c) === "In review",
      state(c) === "Covered",
    ][index];
  const visible = found.filter((c) => inTab(c, tab));
  const filterCount = Object.values(filters).filter(Boolean).length;
  return (
    <main className="statute-app">
      <header className="statute-header">
        <div className="statute-wrap">
          <Brand />
          <nav aria-label="Audit workspace">
            {sections.map((s, i) => (
              <button
                key={s}
                aria-current={view === i ? "page" : undefined}
                onClick={() => {
                  setView(i);
                  clear();
                }}
              >
                {s}
              </button>
            ))}
          </nav>
          <div className="statute-account">
            <Building2 size={17} /> Northbank{" "}
            <span title="Eleanor Kim">EK</span>
          </div>
        </div>
      </header>
      <div className="statute-wrap">
        <section className="statute-banner">
          <Range />
          <div>
            <h1>{sections[view]}</h1>
            <div className="statute-period">
              <CalendarDays size={16} />
              Q3 2026 audit <span className="statute-separator" />
              <span aria-live="polite">
                {signed
                  ? "Signed off"
                  : done + " of " + controls.length + " covered"}
              </span>
              <span className="statute-meter" aria-hidden="true">
                {controls.map((c, i) => (
                  <i key={c.id} className={i < done ? "statute-fill" : ""} />
                ))}
              </span>
            </div>
          </div>
        </section>
        <div className="statute-tools">
          {!log ? (
            <>
              <div className="statute-tabs">
                {tabs.map((t, i) => (
                  <button
                    key={t}
                    aria-pressed={tab === i}
                    onClick={() => {
                      setTab(i);
                      setCollapsed([]);
                    }}
                  >
                    {i === 0 && library ? "All files" : t}{" "}
                    <span>{found.filter((c) => inTab(c, i)).length}</span>
                  </button>
                ))}
              </div>
              <div className="statute-search">
                <Search size={17} />
                <input
                  type="search"
                  placeholder={library ? "Search evidence" : "Search controls"}
                  aria-label={library ? "Search evidence" : "Search controls"}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setCollapsed([]);
                  }}
                />
              </div>
              <button
                className="statute-button statute-filter"
                aria-label={
                  "Filters" + (filterCount ? " (" + filterCount + ")" : "")
                }
                onClick={() => setPanel("filters")}
              >
                <SlidersHorizontal size={16} />
                <span>Filters</span>
                {filterCount || null}
              </button>
            </>
          ) : (
            <strong>Activity this session</strong>
          )}
          <button
            className="statute-button statute-primary"
            onClick={() => setPanel("audit")}
          >
            {signed ? "View audit" : "Review audit"}
            <ArrowUpRight size={17} />
          </button>
        </div>
        {log ? (
          <ol className="statute-log">
            {history.map((event, i) => (
              <li key={history.length - i}>
                <code>{String(history.length - i).padStart(2, "0")}</code>
                {event}
              </li>
            ))}
          </ol>
        ) : (
          <>
            {filterCount > 0 && (
              <div className="statute-active">
                {Object.values(filters).filter(Boolean).join(" · ")}
                <button onClick={() => setFilters(empty)}>
                  Clear filters <X size={14} />
                </button>
              </div>
            )}
            {!visible.length ? (
              <div className="statute-empty">
                <h2>No matches</h2>
                <button className="statute-button" onClick={clear}>
                  Reset search and filters
                </button>
              </div>
            ) : (
              <div className="statute-grid">
                <div className="statute-line statute-head">
                  <span>{library ? "Evidence file" : "Control"}</span>
                  <span>{library ? "Collected" : "Owner"}</span>
                  {frameworks.map((f) => (
                    <span key={f}>{f}</span>
                  ))}
                  <span>{library ? "Control" : "Evidence"}</span>
                  <span>Status</span>
                </div>
                {domains.map((domain, i) => {
                  const members = visible.filter((c) => c.domain === domain);
                  const Icon = symbols[i];
                  const folded = collapsed.includes(domain);
                  return members.length ? (
                    <section key={domain}>
                      <h2>
                        <button
                          className="statute-group"
                          aria-expanded={!folded}
                          onClick={() =>
                            setCollapsed(
                              folded
                                ? collapsed.filter((d) => d !== domain)
                                : [...collapsed, domain],
                            )
                          }
                        >
                          {folded ? (
                            <ChevronRight size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )}
                          <Icon size={18} />
                          {domain}
                          <span>
                            {
                              members.filter((c) => state(c) === "Covered")
                                .length
                            }
                            /{members.length} covered
                          </span>
                        </button>
                      </h2>
                      {!folded &&
                        members.map((c) => (
                          <MatrixRow
                            key={c.id}
                            c={c}
                            row={rows[c.id]}
                            open={() => setPanel(c)}
                            library={library}
                          />
                        ))}
                    </section>
                  ) : null;
                })}
              </div>
            )}
          </>
        )}
      </div>
      {panel && (
        <Dialog
          key={typeof panel === "string" ? panel : panel.id}
          title={
            panel === "audit"
              ? "Q3 2026 audit"
              : panel === "filters"
                ? "Filters"
                : panel.name
          }
          close={close}
        >
          {panel === "filters" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                setFilters({
                  owner: String(data.get("owner")),
                  domain: String(data.get("domain")),
                });
                setCollapsed([]);
                close();
              }}
            >
              <label>
                Owner
                <select name="owner" defaultValue={filters.owner}>
                  <option value="">All owners</option>
                  {owners.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
              <label>
                Domain
                <select name="domain" defaultValue={filters.domain}>
                  <option value="">All domains</option>
                  {domains.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
              <footer>
                <button
                  className="statute-button"
                  type="button"
                  onClick={() => {
                    setFilters(empty);
                    close();
                  }}
                >
                  Clear filters
                </button>
                <button className="statute-button statute-primary">
                  Apply filters
                </button>
              </footer>
            </form>
          ) : panel === "audit" ? (
            <>
              <p>
                {done} of {controls.length} controls covered across{" "}
                {frameworks.join(", ")}.
              </p>
              {remaining.length ? (
                <>
                  <p>
                    Resolve all gaps and approve outstanding evidence to sign
                    off.
                  </p>
                  {remaining.map((c) => (
                    <button
                      key={c.id}
                      className="statute-review"
                      onClick={() => {
                        setReturn(true);
                        setPanel(c);
                      }}
                    >
                      {c.name}
                      <span>{state(c)}</span>
                      <ChevronRight size={16} />
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <p className="statute-success">
                    <CircleCheck size={20} />
                    {signed
                      ? "Signed off by Eleanor Kim"
                      : "All evidence approved"}
                  </p>
                  <p>
                    {signed
                      ? "Reopen the audit to change evidence mappings."
                      : "Confirm that you have reviewed all control mappings. Signing off locks this audit until it is reopened."}
                  </p>
                  <footer>
                    <button
                      className="statute-button statute-primary"
                      onClick={() => {
                        setSigned(!signed);
                        record(
                          "Eleanor Kim " +
                            (signed ? "reopened" : "signed off") +
                            " the Q3 2026 audit",
                        );
                      }}
                    >
                      {signed ? "Reopen audit" : "Sign off audit"}
                    </button>
                  </footer>
                </>
              )}
            </>
          ) : (
            <Inspector
              control={panel}
              locked={signed}
              row={rows[panel.id]}
              close={close}
              save={(next) => {
                setRows({ ...rows, [panel.id]: next });
                record(
                  panel.id +
                    " · " +
                    panel.name +
                    " · " +
                    next
                      .flatMap((v, i) =>
                        v === rows[panel.id][i]
                          ? []
                          : [frameworks[i] + " · " + v],
                      )
                      .join(", "),
                );
                close();
              }}
            />
          )}
        </Dialog>
      )}
    </main>
  );
}
