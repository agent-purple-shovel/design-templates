import React, { useState, useEffect, useRef } from "react";
import {
  Map as MapIcon,
  Route,
  Send,
  Search,
  ChevronRight,
  ArrowLeft,
  MapPin,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Pause,
  ChevronUp,
  X,
  ArrowUpRight,
  Navigation,
  Truck,
  RotateCcw,
} from "lucide-react";
import { fleet, status, initial, VehicleArt } from "./fleet";
import { MapView, overview, focus } from "./Map";

import { Dispatch } from "./Dispatch";
import "./style.css";

const tabs = ["Fleet map", "Routes", "Dispatch"];
const groups = ["All", "Moving", "Idle", "Offline"];
const indices = fleet.map((_, i) => i);
const moving = indices.filter((i) => fleet[i].speed > 0);

export default function App() {
  const [tab, setTab] = useState(0);
  const [group, setGroup] = useState(0);
  const [query, search] = useState("");
  const [selected, select] = useState(0);
  const [detail, showRoute] = useState(false);
  const [collapsed, collapse] = useState(false);
  const [open, sheet] = useState(false);
  const [roster, change] = useState(initial);
  const [camera, move] = useState(overview);
  const [second, seek] = useState(60);
  const [playing, play] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!playing) return;
    if (second === 60) {
      play(false);
      return;
    }
    const timer = setTimeout(() => seek(second + 1), 150);
    return () => clearTimeout(timer);
  }, [playing, second]);
  const match = indices.filter((i) =>
    [fleet[i].driver, fleet[i].id, fleet[i].destination]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const shown =
    tab === 1
      ? moving
      : tab === 2
        ? indices
        : match.filter((i) => !group || status(fleet[i]) === groups[group]);
  const active = shown.includes(selected) ? selected : (shown[0] ?? -1);
  const v = fleet[active];
  useEffect(() => {
    if (open && !collapsed) panel.current?.focus({ preventScroll: true });
  }, [tab, open, collapsed, detail]);
  function navigate(n: number) {
    setTab(n);
    showRoute(false);
    collapse(false);
    sheet(true);
    move(overview);
  }
  function inspect(i: number) {
    select(i);
    move(focus(i, second));
    close();
  }
  function route(i: number) {
    navigate(1);
    select(i);
    showRoute(true);
  }
  function close() {
    sheet(false);
    toggle.current?.focus();
  }
  const clock =
    second === 60 ? "10:42:00" : "10:41:" + String(second).padStart(2, "0");
  return (
    <main
      className="meridian-app"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (query && tab === 0) {
            search("");
            return;
          }
          if (open) close();
          if (detail) {
            showRoute(false);
            move(overview);
          }
        }
        if (e.key === "/" && tab === 0 && e.target !== input.current) {
          e.preventDefault();
          collapse(false);
          sheet(true);
          requestAnimationFrame(() => input.current?.focus());
        }
      }}
    >
      <header className="meridian-head">
        <div className="meridian-brand">
          <svg width="38" height="34" viewBox="0 0 40 34" aria-hidden="true">
            <path
              fill="#1056ff"
              d="M0 30L11 4H18L21 12L13 30H6L14 11L6 30ZM16 30L27 4H34L40 30H32L29 15L23 30Z"
            />
            <path fill="#7ca9ff" d="M11 4H18L21 12L17 21Z" />
          </svg>
          Meridian
        </div>
        <nav aria-label="Workspace">
          {[MapIcon, Route, Send].map((Icon, i) => (
            <button
              key={i}
              aria-pressed={tab === i}
              onClick={() => navigate(i)}
            >
              <Icon size={18} />
              {tabs[i]}
            </button>
          ))}
        </nav>
        <span className="meridian-location">
          <MapPin size={16} />
          Melbourne, VIC
        </span>
        <button
          className="meridian-clock"
          title={
            playing
              ? "Pause replay"
              : second === 60
                ? "Replay last minute at 6.7× speed"
                : "Resume replay"
          }
          onClick={() => {
            if (second === 60) seek(0);
            play(!playing);
          }}
        >
          {playing ? (
            <Pause size={14} fill="currentColor" />
          ) : second === 60 ? (
            <RotateCcw size={15} />
          ) : (
            <Play size={14} fill="currentColor" />
          )}
          {clock}
        </button>
        <span className="meridian-avatar">JD</span>
      </header>
      <section className="meridian-work">
        <div
          className={
            "meridian-canvas" +
            (open && detail ? " meridian-preview" : "") +
            (collapsed ? " meridian-full" : "")
          }
        >
          <MapView
            camera={camera}
            move={move}
            visible={shown}
            selected={active}
            second={second}
            detail={detail}
            onSelect={inspect}
          />
          {v && !detail && (
            <div className="meridian-strip">
              <div className="meridian-route-icon">
                <Navigation size={21} fill="currentColor" />
              </div>
              <div>
                <strong>
                  {v.id} <ChevronRight size={15} />
                  {v.destination}
                </strong>
                <small>
                  {v.speed > 0
                    ? `${v.km} km left · ETA ${v.arrival}`
                    : v.driver + " · " + status(v)}
                </small>
              </div>
              <button
                className="meridian-primary"
                onClick={() => (v.speed > 0 ? route(active) : navigate(2))}
              >
                {v.speed > 0 ? "View route" : "Dispatch"}
                <ArrowUpRight size={16} />
              </button>
            </div>
          )}
        </div>
        {collapsed && (
          <button
            className="meridian-expand"
            title="Show panel"
            onClick={() => collapse(false)}
          >
            <PanelLeftOpen size={19} />
            {tabs[tab]}
          </button>
        )}
        <button
          ref={toggle}
          className="meridian-toggle"
          aria-expanded={open}
          onClick={() => {
            sheet(!open);
            collapse(false);
          }}
        >
          <Truck size={18} />
          {tab === 0 ? "Fleet (" + shown.length + ")" : tabs[tab]}
          <ChevronUp size={17} />
        </button>
        <aside
          tabIndex={-1}
          ref={panel}
          className={
            "meridian-panel" +
            (collapsed ? " meridian-collapsed" : "") +
            (open ? " meridian-open" : "")
          }
          aria-label={tabs[tab]}
        >
          <div className="meridian-title">
            <h2>
              {tab === 0 ? "Fleet" : tabs[tab]}
              {!detail && tab !== 2 && <span>{shown.length}</span>}
            </h2>
            <button
              title="Hide panel"
              onClick={() => {
                collapse(true);
                sheet(false);
              }}
            >
              <PanelLeftClose size={18} />
            </button>
            <button title="Close panel" onClick={close}>
              <X size={21} />
            </button>
          </div>
          {tab === 0 && (
            <>
              <div className="meridian-search">
                <Search size={17} />
                <input
                  ref={input}
                  aria-label="Search fleet"
                  placeholder="Search vehicle or driver"
                  value={query}
                  onChange={(e) => {
                    search(e.target.value);
                    move(overview);
                  }}
                />
                {query ? (
                  <button
                    title="Clear search"
                    onClick={() => {
                      search("");
                      input.current?.focus();
                    }}
                  >
                    <X size={16} />
                  </button>
                ) : (
                  <kbd>/</kbd>
                )}
              </div>
              <div className="meridian-filters">
                {groups.map((name, i) => (
                  <button
                    key={i}
                    aria-pressed={i === group}
                    onClick={() => {
                      setGroup(i);
                      move(overview);
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="meridian-list">
            {tab === 2 ? (
              <Dispatch roster={roster} change={change} />
            ) : detail ? (
              <div className="meridian-box">
                <button className="meridian-back" onClick={() => navigate(1)}>
                  <ArrowLeft size={16} /> All routes
                </button>
                <h3>{v.destination}</h3>
                <p>
                  {v.id} · {v.driver}
                </p>
                <ol>
                  <li>{v.origin}</li>
                  <li>
                    {v.via}
                    <small>Next stop</small>
                  </li>
                  <li>
                    {v.destination}
                    <small>ETA {v.arrival}</small>
                  </li>
                </ol>
                <p>
                  {v.km} km remaining · {v.speed} km/h
                </p>
                <button
                  className="meridian-primary"
                  onClick={() => {
                    inspect(active);
                  }}
                >
                  Track vehicle <Navigation size={15} />
                </button>
              </div>
            ) : shown.length ? (
              shown.map((i) => {
                const item = fleet[i];
                return (
                  <button
                    className="meridian-row"
                    key={i}
                    aria-pressed={i === active}
                    onClick={() => (tab === 1 ? route(i) : inspect(i))}
                  >
                    {tab === 1 ? <Route size={20} /> : <VehicleArt v={item} />}
                    <span>
                      <strong>{tab === 1 ? item.destination : item.id}</strong>
                      <small>
                        {tab === 1
                          ? item.id + " · " + item.arrival
                          : item.driver}
                      </small>
                    </span>
                    {tab === 1 ? (
                      <ChevronRight size={17} />
                    ) : (
                      <span
                        className={"meridian-speed meridian-" + status(item)}
                      >
                        <i />
                        {item.speed > 0 ? item.speed + " km/h" : status(item)}
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="meridian-empty" role="status">
                No vehicles found
                <button
                  onClick={() => {
                    search("");
                    setGroup(0);
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </aside>
      </section>
    </main>
  );
}
