import React, { useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Ticket,
  MapPin,
  Check,
  Drama,
} from "lucide-react";
import { programme, rows, type Performance } from "./programme";
import { layout, offers, highlights, section, type Pair } from "./booking";
import { Plan } from "./Plan";
import { View } from "./View";
import "./house.css";

const plan = layout(rows);
const viewName = (pair: Pair) =>
  pair.seats.some((s) => s.row.restricted !== pair.restricted)
    ? "Rail at " + pair.seats.find((s) => s.row.restricted)?.id + " only"
    : pair.restricted
      ? "Restricted view"
      : "Clear view";
export default function App({ shows = programme }: { shows?: Performance[] }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState(0);
  const [consent, setConsent] = useState(false);
  const [held, setHeld] = useState(false);
  const show = shows[index];
  if (!show)
    return <main className="house p-8">No performances scheduled.</main>;
  const list = offers(plan, show.open);
  const pair = list[choice];
  function select(i: number) {
    setChoice(i);
    setConsent(false);
  }
  function locate(id: string) {
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "center" });
  }
  const alternative = pair
    ? -1
    : shows.findIndex(
        (s) => plan.filter((seat) => s.open.includes(seat.id)).length >= 2,
      );
  const picks = highlights(list, choice);
  return (
    <main className="house min-h-screen">
      <header>
        <div className="wrap flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Drama aria-hidden size={28} />
            <span className="brand">Larkspur Theatre</span>
          </div>
          <span className="cap inline-flex items-center gap-2">
            <Ticket aria-hidden size={18} /> Box office
          </span>
        </div>
      </header>
      <div className="wrap">
        <div className="headline flex flex-wrap items-center justify-between gap-3">
          <h1>{show.title}</h1>
          <div className="flex flex-wrap items-center gap-3">
            <label className="picker">
              <CalendarDays aria-hidden size={17} />
              {show.date}
              <ChevronDown size={16} aria-hidden />
              <select
                id="performance"
                disabled={held}
                aria-label="Performance"
                value={index}
                onChange={(e) => {
                  setIndex(Number(e.target.value));
                  select(0);
                }}
              >
                {shows.map((s, i) => (
                  <option key={i} value={i}>
                    {s.date}
                  </option>
                ))}
              </select>
            </label>
            <span className="count">
              {pair && !pair.split ? "2 together" : "2 seats"}
            </span>
          </div>
        </div>
        <div className="layout">
          <section
            className="ticket"
            id="selection"
            tabIndex={-1}
            aria-label="Pair selection"
          >
            {pair ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h2>
                    {held
                      ? "Seats held"
                      : pair.split
                        ? "Split seats"
                        : "Best pairs"}
                  </h2>
                  {!held && list.length > 1 && (
                    <label className="picker small">
                      All pairs ({list.length}){" "}
                      <ChevronDown aria-hidden size={15} />
                      <select
                        aria-label="All pairs"
                        value={choice}
                        onChange={(e) => select(Number(e.target.value))}
                      >
                        {list.map((p, i) => (
                          <option key={p.label} value={i}>
                            {p.label} · {section(p)} · {viewName(p)} · $
                            {p.price}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
                {pair.split && (
                  <p className="mt-2 text-sm">
                    No adjacent seats remain. These seats are apart.
                  </p>
                )}
                <div className="grid gap-2 my-3">
                  {(held ? [pair] : picks).map((p) => (
                    <button
                      className="offer"
                      key={p.label}
                      disabled={held}
                      aria-pressed={p === pair}
                      onClick={() => select(list.indexOf(p))}
                    >
                      <span className="radio">
                        {p === pair && (
                          <Check size={13} strokeWidth={3} aria-hidden />
                        )}
                      </span>
                      <span>
                        <strong>
                          {section(p)} · {p.label}
                        </strong>
                        <small>{viewName(p)}</small>
                      </span>
                      <b className="ml-auto">${p.price}</b>
                    </button>
                  ))}
                </div>
                <button className="locate" onClick={() => locate("plan")}>
                  <MapPin size={15} aria-hidden />
                  Locate {pair.label} on plan
                </button>
                <div aria-live="polite">
                  <h3 className="cap my-3">View from {pair.label}</h3>
                  <View restricted={pair.restricted} />
                  <p className="note">
                    {pair.restricted
                      ? "The balcony rail obscures the front of the stage."
                      : "Uninterrupted view of the full stage."}
                  </p>
                  <div className="tear" />
                  <div className="flex justify-between items-center mb-3">
                    <span>{held ? "Held locally" : "Total"} · 2 seats</span>
                    <strong className="total">${pair.price}</strong>
                  </div>
                </div>
                {pair.split && !held && (
                  <label className="flex gap-2 items-center mb-3 text-sm">
                    <input
                      id="consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                    />
                    I agree to sit apart.
                  </label>
                )}
                <button
                  id="hold"
                  disabled={!held && pair.split && !consent}
                  onClick={() => {
                    if (held && pair.split) locate("selection");
                    setHeld(!held);
                    setConsent(false);
                  }}
                >
                  <Ticket aria-hidden size={19} />
                  {held ? "Release hold" : "Hold these seats"}
                </button>
                <p className="text-center mt-2 text-xs">
                  {held
                    ? "Release to change seats or performance."
                    : "Local hold only · Resets on reload"}
                </p>
              </>
            ) : (
              <>
                <h2>
                  {plan.some((seat) => show.open.includes(seat.id))
                    ? "Only one seat left"
                    : "No seats left"}
                </h2>
                {alternative >= 0 && (
                  <>
                    <p className="my-4">
                      Choose another performance for two seats.
                    </p>
                    <button
                      className="offer"
                      onClick={() => {
                        document.getElementById("performance")?.focus();
                        setIndex(alternative);
                        select(0);
                      }}
                    >
                      Try {shows[alternative].date}
                    </button>
                  </>
                )}
              </>
            )}
          </section>
          <Plan
            plan={plan}
            open={show.open}
            pair={pair}
            held={held}
            list={list}
            onPick={select}
            onReturn={() => locate("selection")}
          />
        </div>
      </div>
    </main>
  );
}
