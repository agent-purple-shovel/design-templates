import { memo, useRef, useState } from "react";
import {
  CalendarDays,
  MapPin,
  Plus,
  Ellipsis,
  Footprints,
  Route,
  Wallet,
  Maximize2,
  ArrowUpRight,
  Undo2,
  TriangleAlert,
  ListChecks,
  Sunset,
  Pencil,
  Users,
} from "lucide-react";
import { Coast } from "./Coast";
import { RouteMap, Scene, Travellers } from "./Scenes";
import { Editor, Sheet } from "./Editor";
import {
  initial,
  towns,
  dates,
  clock,
  money,
  onDay,
  walk,
  gap,
  resolve,
  reorder,
  replace,
  newStop,
  position,
} from "./trip";
import type { Trip, Stop } from "./trip";
import "./roam.css";
const Panorama = memo(Coast);

function Budget({
  planned,
  trip,
  open,
  openLabel,
}: {
  planned: number;
  trip: Trip;
  open: () => void;
  openLabel: string;
}) {
  const spent = trip.stops.reduce((n, s) => n + (s.paid ? s.cost : 0), 0);

  const remaining = trip.budget - spent;
  return (
    <section className="roam-card roam-budget">
      <div className="roam-row">
        <h3>
          <Wallet /> Trip budget
        </h3>
        <button aria-label={openLabel} onClick={open}>
          <ArrowUpRight />
        </button>
      </div>
      <p>
        <strong>{money(spent)}</strong> spent of {money(trip.budget)}
      </p>
      <div className="roam-track">
        <div
          style={{ width: Math.min(100, (100 * spent) / trip.budget) + "%" }}
        />
      </div>
      <div className="roam-row">
        <span className={remaining < 0 ? "roam-negative" : ""}>
          {money(Math.abs(remaining))} {remaining < 0 ? "over budget" : "left"}
        </span>
        <span>{Math.round((100 * spent) / trip.budget)}% spent</span>
      </div>
      {planned > trip.budget && (
        <p className="roam-negative">
          Including unpaid stops, you’re {money(planned - trip.budget)} over
          budget.
        </p>
      )}
    </section>
  );
}
export default function App() {
  const budgetTab = useRef<HTMLButtonElement>(null);
  const [trip, setTrip] = useState(initial);
  const [day, setDay] = useState(1);
  const [history, setHistory] = useState<{
    trip: Trip;
    day: number;
    label: string;
  } | null>(null);
  const [panel, setPanel] = useState<"map" | "budget" | "clash" | Stop | null>(
    null,
  );
  const [ledger, setLedger] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [error, setError] = useState("");
  const list = onDay(trip.stops, day);
  const index =
    typeof panel === "object" && panel
      ? list.findIndex((s) => s.id === panel.id)
      : -1;
  const clash = list.findIndex((s, i) => i > 0 && gap(list[i - 1], s) < 0);
  const fixed = resolve(list);
  const minutes = list.reduce(
    (n, s, i) => (i ? n + walk(list[i - 1], s) : n),
    0,
  );
  const caption =
    list.length +
    " " +
    (list.length === 1 ? "stop" : "stops") +
    " · " +
    minutes +
    " min walking";
  function close() {
    setPanel(null);
  }
  function commit(next: Trip, label: string, target = day) {
    setHistory({ trip, day, label });
    setTrip(next);
    setDay(target);
    setError("");
    close();
  }
  function update(changes: Stop[], label: string, target = day) {
    commit({ ...trip, stops: replace(trip.stops, changes) }, label, target);
  }
  function move(from: number, to: number) {
    const next = reorder(list, from, to);
    if (next.some((s) => s.start + s.duration > 1440)) {
      close();
      setError(
        "This move would finish after midnight. Edit the time or duration first.",
      );
      return;
    }
    update(next, "Route reordered");
  }
  function tab(budget: boolean) {
    setLedger(budget);
    if (budget) budgetTab.current?.focus();
    setError("");
  }
  const route = (
    <>
      <RouteMap list={list} />
      <p className="roam-caption">
        <Footprints />
        {caption}
      </p>
    </>
  );
  const planned = trip.stops.reduce((n, s) => n + s.cost, 0);
  const budget = (
    <Budget
      planned={planned}
      trip={trip}
      openLabel={ledger ? "Change trip limit" : "View trip budget"}
      open={() => (ledger ? setPanel("budget") : tab(true))}
    />
  );
  return (
    <div className="roam-app">
      <header className="roam-wrap">
        <div className="roam-brand">
          <Sunset />
          Roam
        </div>
        <nav aria-label="Trip views">
          <button aria-pressed={!ledger} onClick={() => tab(false)}>
            <ListChecks />
            Itinerary
          </button>
          <button
            ref={budgetTab}
            aria-pressed={ledger}
            onClick={() => tab(true)}
          >
            <Wallet />
            Budget
          </button>
        </nav>
        <Travellers />
      </header>
      <div className="roam-hero">
        <Panorama />
        <div className="roam-wrap">
          <div className="roam-country">
            <span />
            Italy
          </div>
          <h1>Amalfi Coast</h1>
          <div className="roam-details">
            <CalendarDays />
            12–16 June 2027
            <i />
            <Users />2 travellers
          </div>
        </div>
      </div>
      <main className="roam-wrap">
        {!ledger && (
          <div className="roam-days">
            {dates.map((date, i) => (
              <button
                key={date}
                aria-pressed={day === i}
                onClick={() => {
                  setDay(i);
                  setError("");
                }}
              >
                <span>Day {i + 1}</span>
                <small>{date}</small>
              </button>
            ))}
          </div>
        )}
        {history && (
          <div role="status" className="roam-notice">
            {history.label}
            <button
              onClick={() => {
                setTrip(history.trip);
                setDay(history.day);
                setHistory(null);
                setError("");
              }}
            >
              <Undo2 />
              Undo
            </button>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        {ledger ? (
          <div className="roam-layout roam-ledger">
            <section>
              <div className="roam-row">
                <h2>Trip spending</h2>
                <button
                  className="roam-primary"
                  onClick={() => setPanel("budget")}
                >
                  <Pencil />
                  Edit budget
                </button>
              </div>
              <p>Tick a cost when you’ve paid it.</p>
              {towns.map((town, i) => (
                <section key={town}>
                  <h3>
                    {dates[i]} · {town}
                  </h3>
                  {onDay(trip.stops, i)
                    .filter((s) => s.cost > 0)
                    .map((s) => (
                      <label key={s.id} className="roam-row">
                        <input
                          type="checkbox"
                          checked={s.paid}
                          onChange={() =>
                            update(
                              [{ ...s, paid: !s.paid }],
                              s.paid ? "Marked unpaid" : "Marked paid",
                            )
                          }
                        />
                        {s.title}
                        <b>{money(s.cost)}</b>
                      </label>
                    ))}
                  {!trip.stops.some((s) => s.day === i && s.cost > 0) && (
                    <p>No costs planned.</p>
                  )}
                </section>
              ))}
            </section>
            <aside>
              {budget}
              <p>
                Total planned, including paid costs <b>{money(planned)}</b>
              </p>
            </aside>
          </div>
        ) : (
          <div className="roam-layout">
            <section>
              <div className="roam-row roam-head">
                <h2>{towns[day]}</h2>
                <button
                  className="roam-primary"
                  onClick={() => setPanel(newStop(trip, day))}
                >
                  <Plus />
                  Add stop
                </button>
              </div>
              {!list.length && (
                <div className="roam-card roam-empty">
                  Your day is open. Add a first stop to start a route.
                </div>
              )}
              <ol>
                {list.map((s, i) => (
                  <li
                    key={s.id}
                    onDragOver={(e) => {
                      if (drag !== null) e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (drag !== null && drag !== i) move(drag, i);
                      setDrag(null);
                    }}
                  >
                    {i > 0 && (
                      <div className="roam-leg">
                        <Footprints />
                        {walk(list[i - 1], s)} min walk
                        {clash === i && (
                          <button onClick={() => setPanel("clash")}>
                            <TriangleAlert />
                            Resolve clash
                          </button>
                        )}
                      </div>
                    )}
                    <div className="roam-stop">
                      <span className="roam-number">{i + 1}</span>
                      <time>{clock(s.start)}</time>
                      <button
                        className="roam-card roam-edit"
                        aria-label={"Edit " + s.title}
                        onClick={() => setPanel(s)}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", String(s.id));
                          setDrag(i);
                        }}
                        onDragEnd={() => setDrag(null)}
                      >
                        <Scene kind={s.kind} />
                        <span className="roam-copy">
                          <b>{s.title}</b>
                          <small>
                            <MapPin />
                            {s.place || towns[day]}
                          </small>
                        </span>
                        <span className="roam-price">
                          {s.cost ? money(s.cost) : "Free"}
                        </span>
                        <Ellipsis />
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
            <aside>
              <section className="roam-card roam-route">
                <div className="roam-row">
                  <h3>
                    <Route />
                    Day route
                  </h3>
                  <button
                    aria-label="Expand route"
                    onClick={() => setPanel("map")}
                  >
                    <Maximize2 />
                  </button>
                </div>
                {route}
              </section>
              {budget}
            </aside>
          </div>
        )}
      </main>
      {typeof panel === "object" && panel && (
        <Editor
          item={panel}
          index={index}
          count={list.length}
          close={close}
          save={(s) =>
            update(
              [position(trip.stops, s)],
              s.day !== day
                ? "Moved to " + dates[s.day]
                : index < 0
                  ? "Stop added"
                  : "Stop updated",
              s.day,
            )
          }
          remove={() =>
            commit(
              { ...trip, stops: trip.stops.filter((s) => s.id !== panel.id) },
              "Stop removed",
            )
          }
          shift={(by) => move(index, index + by)}
        />
      )}
      {panel === "map" && (
        <Sheet title={towns[day] + " route"} close={close}>
          {route}
          <p>Illustrative route with estimated walking times.</p>
          {list.map((s, i) => (
            <button
              className="roam-step"
              key={s.id}
              onClick={() => setPanel(s)}
            >
              {i + 1}. {clock(s.start)} · {s.title}
            </button>
          ))}
        </Sheet>
      )}
      {panel === "clash" && clash > 0 && (
        <Sheet title="Resolve clash" close={close}>
          <p>
            Allowing for the walk from {list[clash - 1].title}, you’ll be{" "}
            {-gap(list[clash - 1], list[clash])} minutes late for{" "}
            {list[clash].title}.
          </p>
          {fixed ? (
            <>
              {fixed.map(
                (s, i) =>
                  s.start !== list[i].start && (
                    <p key={s.id}>
                      {s.title} · {clock(list[i].start)} →{" "}
                      <b>{clock(s.start)}</b>
                    </p>
                  ),
              )}
              <button
                className="roam-primary"
                onClick={() => update(fixed, "Clash resolved")}
              >
                Adjust times
              </button>
            </>
          ) : (
            <p>
              There isn’t enough time before midnight. Shorten a visit or move a
              stop to another day.
            </p>
          )}
          <button className="roam-step" onClick={() => setPanel(list[clash])}>
            Edit stop instead
          </button>
        </Sheet>
      )}
      {panel === "budget" && (
        <Sheet title="Edit trip budget" close={close}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commit(
                {
                  ...trip,
                  budget: Number(new FormData(e.currentTarget).get("budget")),
                },
                "Budget updated",
              );
            }}
          >
            <label>
              Budget for both travellers (€)
              <input
                type="number"
                name="budget"
                min={1}
                max={999999}
                required
                defaultValue={trip.budget}
              />
            </label>
            <button className="roam-primary">Save budget</button>
          </form>
        </Sheet>
      )}
    </div>
  );
}
