import { useEffect, useRef, useState } from "react";
import {
  Check,
  Plus,
  Footprints,
  Undo2,
  X,
  ArrowDown,
  ArrowUp,
  TriangleAlert,
} from "lucide-react";
import { venues, openingPicks, type SetTime } from "./programme";
import { chronological, clock, runningOrder, scale } from "./route";
import { Mark, Poster } from "./Poster";

type Plan = { ids: string[]; accepted: string[] };
const initial: Plan = { ids: openingPicks, accepted: [] };
const venueFor = (set: SetTime) => venues.find((v) => v.id === set.stage)!;
const number = (n: number) => String(n).padStart(2, "0");

export default function Schedule({ programme }: { programme: SetTime[] }) {
  const [history, setHistory] = useState([initial]);
  const plan = history[history.length - 1];
  const sets = chronological(programme);
  const grid = scale(sets);
  const itinerary = (ids: string[]) =>
    runningOrder(sets.filter((s) => ids.includes(s.id)));
  const order = itinerary(plan.ids);
  const clash = order.find(
    (step) => step.missed && !plan.accepted.includes(step.key),
  );
  const warning = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const board = useRef<HTMLHeadingElement>(null);
  const route = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (clash) {
      trigger.current ??= route.current;
      warning.current?.focus();
    } else if (trigger.current) {
      const target = trigger.current;
      if (target.isConnected) target.focus();
      else route.current?.focus();
      trigger.current = null;
    }
  }, [clash?.key, history]);
  function change(ids: string[]) {
    const pairs = itinerary(ids).map((step) => step.key);
    setHistory([
      ...history,
      { ids, accepted: plan.accepted.filter((key) => pairs.includes(key)) },
    ]);
  }
  function toggle(id: string, button: HTMLButtonElement) {
    trigger.current = button;
    change(
      plan.ids.includes(id)
        ? plan.ids.filter((x) => x !== id)
        : [...plan.ids, id],
    );
  }
  function undo() {
    if (history.length === 2 && !clash) route.current?.focus();
    setHistory(history.slice(0, -1));
  }
  const undoButton = (
    <button className="action" onClick={undo} disabled={history.length === 1}>
      <Undo2 size={16} />
      Undo
    </button>
  );
  return (
    <main className="changeover">
      <Poster />
      <div className="wrap">
        <div>
          <div className="toolbar flex flex-wrap items-center gap-4">
            <h2 ref={board} tabIndex={-1}>
              Stage times
            </h2>
            <span className="hint">Pick a set to add or remove it</span>
            <button
              className="action ml-auto"
              onClick={() => {
                route.current?.focus();
                route.current?.closest("section")?.scrollIntoView();
              }}
            >
              My run ({number(order.length)}) <ArrowDown size={16} />
            </button>
          </div>
          {clash && (
            <section
              className="warning"
              role="alert"
              ref={warning}
              tabIndex={-1}
            >
              <div>
                <h3>
                  <TriangleAlert size={20} />{" "}
                  {clash.missed === clash.duration
                    ? "Miss the whole set"
                    : `Miss ${clash.missed} min`}{" "}
                  · {clash.set.name}
                </h3>
                <p>
                  {clash.prev.name} ends at {clash.prev.end}. {clash.walk} min
                  walk → arrive {clock(clash.arrival)} for a {clash.set.start}{" "}
                  start.
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {clash.missed < clash.duration && (
                  <button
                    className="action primary"
                    onClick={() =>
                      setHistory([
                        ...history,
                        { ...plan, accepted: [...plan.accepted, clash.key] },
                      ])
                    }
                  >
                    Keep late arrival
                  </button>
                )}
                <button
                  className="action"
                  onClick={() =>
                    change(plan.ids.filter((id) => id !== clash.prev.id))
                  }
                >
                  Replace {clash.prev.name}
                </button>
                {undoButton}
              </div>
            </section>
          )}
          <section aria-label="Festival programme" className="board">
            <div className="ruler flex justify-between" aria-hidden="true">
              {grid.ticks.map((time) => (
                <span key={time}>{time}</span>
              ))}
            </div>
            <div
              className="lanes"
              style={
                {
                  "--step": 100 / (grid.ticks.length - 1) + "%",
                } as React.CSSProperties
              }
            >
              {venues.map((v, i) => (
                <h3 className="venue" style={{ gridRow: i + 1 }} key={v.id}>
                  <Mark mark={v.mark} />
                  {v.name}
                </h3>
              ))}
              {sets.map((set) => {
                const stage = venueFor(set);
                const pick = order.find((step) => step.set.id === set.id);
                return (
                  <button
                    className="slot"
                    key={set.id}
                    aria-pressed={!!pick}
                    disabled={!!clash}
                    style={{
                      gridRow: venues.indexOf(stage) + 1,
                      left: grid.position(set.start),
                      width: grid.width(set),
                    }}
                    onClick={(e) => toggle(set.id, e.currentTarget)}
                  >
                    {pick && pick.missed > 0 && (
                      <span
                        className="loss"
                        aria-hidden="true"
                        style={{
                          width: (100 * pick.missed) / pick.duration + "%",
                        }}
                      />
                    )}
                    <span className="details">
                      <span className="stamp">
                        <time>{set.start}</time> – <time>{set.end}</time>
                        <span className="stage"> · {stage.name}</span>
                      </span>
                      <span
                        className="name"
                        style={{
                          fontSize: `min(40px, ${Math.min(21, 178 / set.name.length)}cqw)`,
                        }}
                      >
                        {set.name}
                      </span>
                      {pick && pick.missed > 0 && (
                        <span className="late">{pick.missed} min missed</span>
                      )}
                    </span>
                    <span className="pick">{pick ? <Check /> : <Plus />}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
        <section aria-label="My running order" className="run">
          <div className="flex items-center gap-3">
            <h2 ref={route} tabIndex={-1}>
              My run <sup>{number(order.length)}</sup>
            </h2>
            <span className="ml-auto">{!clash && undoButton}</span>
            <button
              className="action"
              onClick={() => {
                board.current?.focus();
                board.current?.closest("main")?.scrollIntoView();
              }}
              aria-label="Back to stage times"
            >
              <ArrowUp size={16} />
            </button>
          </div>
          {!order.length && (
            <p className="py-6">
              Your run is empty. Pick a set above to start.
            </p>
          )}
          <ol>
            {order.map(({ set, prev, walk, arrival, missed }) => (
              <li key={set.id}>
                {prev && (
                  <div className="walk">
                    <Footprints size={17} />
                    {walk ? `${walk} min walk` : "Same stage"}
                  </div>
                )}
                <div className="stop">
                  <Mark mark={venueFor(set).mark} />
                  <div>
                    <div className="stamp">
                      {set.start} – {set.end} · {venueFor(set).name}
                    </div>
                    <strong>{set.name}</strong>
                    {missed > 0 && (
                      <p>
                        Arrive {clock(arrival)} · {missed} min missed
                      </p>
                    )}
                  </div>
                  <button
                    aria-label={`Remove ${set.name}`}
                    disabled={!!clash}
                    onClick={(e) => toggle(set.id, e.currentTarget)}
                  >
                    <X size={17} />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
