import React, { useLayoutEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  Columns3,
  Ellipsis,
  Plus,
  Search,
  Users,
  ArrowDownWideNarrow,
  List,
  Undo2,
  X,
  BriefcaseBusiness,
  Building2,
  History,
} from "lucide-react";
import { initial, day, money, owners, stages, total, type Deal } from "./model";
import { Mark, Portrait } from "./Art";
import Dialog, { Choice } from "./Dialog";
import "./pipeline.css";

const views = ["Deals", "Companies", "Activity"];
const icons = [BriefcaseBusiness, Building2, History];
type Change = { deal: Deal; to: number | null };
export default function App() {
  const [deals, setDeals] = useState(initial);
  const [history, setHistory] = useState<Change[]>([]);
  const [view, setView] = useState(0);
  const [owner, setOwner] = useState(0);
  const [sort, setSort] = useState(0);
  const [query, setQuery] = useState("");
  const [list, setList] = useState(false);
  const [modal, setModal] = useState<{ stage: number; deal?: Deal } | null>(
    null,
  );
  const [drag, setDrag] = useState<Deal | null>(null);
  const [over, setOver] = useState(-1);
  const board = useRef<HTMLDivElement>(null);
  const last = history[0];
  const visible = deals
    .filter(
      (d) =>
        (!owner || d.owner === owner - 1) &&
        [d.company, d.project, d.contact].some((s) =>
          s.toLowerCase().includes(query.trim().toLowerCase()),
        ),
    )
    .sort((a, b) =>
      view === 1
        ? a.company.localeCompare(b.company)
        : sort
          ? b.value - a.value
          : a.date.localeCompare(b.date),
    );
  const byId = new Map(visible.map((deal) => [deal.id, deal]));
  const activity = view === 2 ? history.filter((h) => byId.has(h.deal.id)) : [];
  // A narrow board can hide the only search result several stages away.
  useLayoutEffect(() => {
    const track = board.current?.querySelector<HTMLElement>(".pipeline-board");
    const first = track?.querySelector<HTMLElement>(
      ".pipeline-column:has(.pipeline-card)",
    );
    if (track && first)
      track.scrollLeft =
        first.offsetLeft - (track.children[0] as HTMLElement).offsetLeft;
  }, [query, owner]);
  function reveal(id: number) {
    requestAnimationFrame(() => {
      const node = board.current?.querySelector<HTMLButtonElement>(
        '[data-deal="' + id + '"]',
      );
      node?.focus({ preventScroll: true });
      node?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  }
  function move(deal: Deal, to: number) {
    setModal(null);
    if (deal.stage === to) return;
    setHistory([{ deal, to }, ...history]);
    setDeals(deals.map((d) => (d.id === deal.id ? { ...d, stage: to } : d)));
    reveal(deal.id);
  }
  function undo() {
    setHistory(history.slice(1));
    setDeals(
      last.to === null
        ? deals.filter((d) => d.id !== last.deal.id)
        : deals.map((d) => (d.id === last.deal.id ? last.deal : d)),
    );
    if (last.to !== null) reveal(last.deal.id);
  }
  function card(d: Deal, row = false) {
    return (
      <button
        key={d.id}
        data-deal={d.id}
        className={row ? "pipeline-row" : "pipeline-card"}
        draggable={!row}
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", d.company);
          setDrag(d);
        }}
        onDragEnd={() => {
          setDrag(null);
          setOver(-1);
        }}
        onClick={() => setModal({ deal: d, stage: d.stage })}
      >
        <span className="pipeline-identity">
          <Mark id={d.id} />
          <span>
            <b>{d.company}</b>
            <small>{d.project}</small>
          </span>
        </span>
        {row && (
          <span className="pipeline-stage">
            <span className={"pipeline-pie pipeline-s" + d.stage} />
            {stages[d.stage]}
          </span>
        )}
        <strong>{money(d.value)}</strong>
        <span className="pipeline-date">
          {d.stage === 4 ? <Check size={15} /> : <CalendarDays size={14} />}
          {day(d.date)}
        </span>
        <span className="pipeline-assignee">
          <Portrait owner={d.owner} />
          {row && owners[d.owner]}
        </span>
        <Ellipsis className="pipeline-more" size={18} />
      </button>
    );
  }
  return (
    <div className="pipeline-app">
      <header className="pipeline-header">
        <div className="pipeline-logo">
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="currentColor"
            aria-hidden="true"
          >
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                transform={"translate(" + i * 10 + " " + (10 - i * 5) + ")"}
                d="M1 5 9 0v17l-8 5z"
              />
            ))}
          </svg>
          Pipeline
        </div>
        <nav aria-label="Workspace">
          {views.map((name, i) => {
            const Icon = icons[i];
            return (
              <button
                key={name}
                aria-current={view === i ? "page" : undefined}
                onClick={() => setView(i)}
              >
                <Icon size={17} />
                {name}
              </button>
            );
          })}
        </nav>
        <div className="pipeline-search">
          <Search size={17} />
          <input
            aria-label="Search deals"
            placeholder="Search deals…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
          />
          {query && (
            <button aria-label="Clear search" onClick={() => setQuery("")}>
              <X size={16} />
            </button>
          )}
        </div>
        <Portrait owner={0} />
      </header>
      <main className="pipeline-main">
        <div className="pipeline-heading">
          <h1>{view === 0 ? "Sales pipeline" : views[view]}</h1>
          {view !== 2 && (
            <span className="pipeline-count">
              {visible.length} {visible.length === 1 ? "deal" : "deals"}
            </span>
          )}
          <button
            className="pipeline-primary"
            onClick={() => setModal({ stage: 0 })}
          >
            <Plus size={18} />
            New deal
          </button>
        </div>
        <div className="pipeline-tools">
          {!view && (
            <div className="pipeline-toggle">
              {["Board", "List"].map((name, i) => (
                <button
                  key={name}
                  aria-label={name}
                  aria-pressed={list === !!i}
                  onClick={() => setList(!!i)}
                >
                  {i ? <List size={17} /> : <Columns3 size={16} />}
                  <span>{name}</span>
                </button>
              ))}
            </div>
          )}
          <Choice
            label="Filter by owner"
            options={["All owners", ...owners]}
            value={owner}
            onChange={setOwner}
          >
            <Users size={16} />
          </Choice>
          {!view && (
            <Choice
              label="Sort by"
              options={["Close date", "Highest value"]}
              value={sort}
              onChange={setSort}
            >
              <ArrowDownWideNarrow size={16} />
            </Choice>
          )}
          {view !== 2 && (
            <div className="pipeline-summary">
              Open <b>{total(visible.filter((d) => d.stage !== 4))}</b>
              <span />
              Won <b>{total(visible.filter((d) => d.stage === 4))}</b>
            </div>
          )}
        </div>
        <div role="status">
          {last && (
            <div className="pipeline-undo">
              <span>
                {last.deal.company}{" "}
                {last.to === null ? "created" : "moved to " + stages[last.to]}
              </span>
              <button onClick={undo}>
                <Undo2 size={16} />
                Undo
              </button>
            </div>
          )}
        </div>
        <div ref={board}>
          {!(view === 2 ? activity : visible).length ? (
            <div className="pipeline-empty">
              <h2>
                {view === 2 && !history.length
                  ? "No changes yet"
                  : "No matching deals"}
              </h2>
              {view === 2 && !history.length ? (
                <p>New deals and stage changes will appear here.</p>
              ) : (
                <button
                  onClick={() => {
                    setOwner(0);
                    setQuery("");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : view === 2 ? (
            <div className="pipeline-table">
              {activity.map(({ deal, to }, i) => {
                const current = byId.get(deal.id);
                return (
                  current && (
                    <button
                      key={i}
                      className="pipeline-event"
                      data-deal={deal.id}
                      onClick={() =>
                        setModal({ deal: current, stage: current.stage })
                      }
                    >
                      <Mark id={deal.id} />
                      <b>{deal.company}</b>
                      {to === null
                        ? "Created in " + stages[deal.stage]
                        : stages[deal.stage] + " → " + stages[to]}
                    </button>
                  )
                );
              })}
            </div>
          ) : list || view === 1 ? (
            <div className="pipeline-table">
              {visible.map((d) => card(d, true))}
            </div>
          ) : (
            <div className="pipeline-board">
              {stages.map((name, i) => {
                const group = visible.filter((d) => d.stage === i);
                return (
                  <section
                    key={name}
                    aria-label={name}
                    className={
                      "pipeline-column pipeline-s" +
                      i +
                      (over === i ? " pipeline-over" : "")
                    }
                    onDragOver={(e) => {
                      if (drag) {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = "move";
                        setOver(i);
                      }
                    }}
                    onDragLeave={(e) => {
                      if (
                        !e.currentTarget.contains(
                          e.relatedTarget as Node | null,
                        )
                      )
                        setOver(-1);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (drag) move(drag, i);
                      setOver(-1);
                      setDrag(null);
                    }}
                  >
                    <div className="pipeline-head">
                      <h2>
                        <span className="pipeline-pie" />
                        {name}
                        <span>{group.length}</span>
                      </h2>
                      <button
                        className="pipeline-icon"
                        aria-label={"Add deal to " + name}
                        onClick={() => setModal({ stage: i })}
                      >
                        <Plus size={17} />
                      </button>
                      <strong>{total(group)}</strong>
                    </div>
                    {group.map((d) => card(d))}
                    {!group.length && (
                      <button
                        className="pipeline-vacant"
                        onClick={() => setModal({ stage: i })}
                      >
                        No deals here
                        <br />+ Add deal
                      </button>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </main>
      {modal && (
        <Dialog
          {...modal}
          owner={Math.max(0, owner - 1)}
          close={() => setModal(null)}
          move={(to) => move(modal.deal!, to)}
          add={(data) => {
            const deal = { ...data, id: deals.length };
            setDeals([...deals, deal]);
            setHistory([{ deal, to: null }, ...history]);
            setModal(null);
            setQuery("");
            if (owner) setOwner(data.owner + 1);
            setView(0);
            reveal(deal.id);
          }}
        />
      )}
    </div>
  );
}
