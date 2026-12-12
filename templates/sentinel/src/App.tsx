import React, { useState, useEffect, useRef } from "react";
import {
  Network as Nodes,
  ListFilter,
  Server,
  Pause,
  Play,
  ChevronRight,
  ChevronDown,
  Layers,
  Activity,
  Search,
  Radio,
  Inbox,
} from "lucide-react";
import { initial, systems, time, start, type Incident } from "./model";
import { Network } from "./Network";
import { Inspector, Severity } from "./Inspector";
import "./sentinel.css";

const tabs = [
  ["Topology", Nodes],
  ["Incidents", Activity],
  ["Assets", Layers],
] as const;
export default function App() {
  const [page, setPage] = useState("Topology");
  const [now, setNow] = useState(start);
  const [paused, pause] = useState(false);
  const [cases, setCases] = useState(initial);
  const [current, setCurrent] = useState(4);
  const [filter, setFilter] = useState("Open");
  const [query, setQuery] = useState("");
  const inspector = useRef<HTMLElement>(null);
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setNow((t) => t + 1), 1000);
    return () => window.clearInterval(timer);
  }, [paused]);
  const incident = cases.find((c) => c.node === current);
  const open = cases.filter((c) => !c.resolved);
  const visible = cases.filter(
    (c) => filter === "All" || c.resolved === (filter === "Resolved"),
  );
  function choose(node: number) {
    setCurrent(node);
    const panel = inspector.current!;
    if (panel.getBoundingClientRect().top >= window.innerHeight * 0.5) {
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ block: "start" });
    }
  }
  function update(item: Incident) {
    setCases(cases.map((c) => (c.node === item.node ? item : c)));
  }
  const topology = page === "Topology";
  const assets = systems
    .map(([name, role], node) => ({ name, role, node }))
    .filter((a) =>
      (a.name + " " + a.role)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );
  return (
    <main className="sentinel-app">
      <header className="sentinel-header">
        <div className="sentinel-brand">
          <svg
            viewBox="0 0 36 40"
            width="34"
            height="38"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M18 1 34 7v7L18 8 9 11.5v4l16 6v6L18 33l-10-8 10 3 2-2-17-6V7Z" />
            <path d="M11 13.5 18 11l16 6v5q-1 8-16 17Q6 32 3 23l6 3 9 9 10-9v-6Z" />
          </svg>
          Sentinel
        </div>
        <nav aria-label="Sentinel views">
          {tabs.map(([name, Icon]) => (
            <button
              key={name}
              aria-current={page === name ? "page" : undefined}
              onClick={() => setPage(name)}
            >
              <Icon />
              {name}
            </button>
          ))}
        </nav>
        <div className="sentinel-clock">
          <button
            aria-label={paused ? "Resume simulation" : "Pause simulation"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
            {paused ? "Paused" : "Simulation"}
          </button>
          <time>{time(now)} UTC</time>
        </div>
      </header>
      <div className="sentinel-body">
        <div className="sentinel-left">
          {topology && (
            <section className="sentinel-stage">
              <div className="sentinel-heading">
                <h1>Network topology</h1>
                <span>
                  <Radio />
                  {systems.length} nodes
                </span>
              </div>
              <Network
                cases={cases}
                current={current}
                choose={choose}
                paused={paused}
              />
            </section>
          )}
          {page === "Assets" ? (
            <section>
              <div className="sentinel-heading">
                <h1>Assets</h1>
                <label className="sentinel-search">
                  <Search />
                  <input
                    type="search"
                    placeholder="Find asset"
                    aria-label="Find asset"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
              </div>
              {assets.map(({ name, role, node }) => {
                const active = open.find((c) => c.node === node);
                return (
                  <button
                    className="sentinel-asset"
                    aria-pressed={node === current}
                    key={node}
                    onClick={() => choose(node)}
                  >
                    <Server />
                    <b>{name}</b>
                    <span>{role}</span>
                    <em className={active ? "sentinel-warn" : ""}>
                      {active ? "INC-" + active.id : "Healthy"}
                    </em>
                    <ChevronRight />
                  </button>
                );
              })}
              {!assets.length && (
                <p className="sentinel-empty">
                  No matching assets{" "}
                  <button onClick={() => setQuery("")}>Clear search</button>
                </p>
              )}
            </section>
          ) : (
            <section className="sentinel-queue">
              <div className="sentinel-heading">
                <h2>
                  Incidents <span>{visible.length}</span>
                </h2>
                <label className="sentinel-filter">
                  <ListFilter />
                  {filter}
                  <ChevronDown />
                  <select
                    aria-label="Filter incidents"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    {["Open", "Resolved", "All"].map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="sentinel-row sentinel-labels">
                <span>Severity</span>
                <span>Incident</span>
                <span>Source</span>
                <span>Detected (UTC)</span>
              </div>
              {visible.map((c) => (
                <button
                  className="sentinel-row"
                  key={c.id}
                  aria-pressed={current === c.node}
                  onClick={() => choose(c.node)}
                >
                  <Severity item={c} />
                  <b>
                    {c.title}
                    {c.resolved && " · Resolved"}
                  </b>
                  <span>{systems[c.node][0]}</span>
                  <span>{time(c.signals[0].at)}</span>
                  <ChevronRight />
                </button>
              ))}
              {!visible.length && (
                <p className="sentinel-empty">
                  <Inbox /> No {filter.toLowerCase()} incidents{" "}
                  <button onClick={() => setFilter("All")}>View all</button>
                </p>
              )}
            </section>
          )}
        </div>
        <aside
          className="sentinel-panel"
          aria-label="System details"
          tabIndex={-1}
          ref={inspector}
        >
          <Inspector
            key={current}
            node={current}
            item={incident}
            now={now}
            update={update}
          />
        </aside>
      </div>
    </main>
  );
}
