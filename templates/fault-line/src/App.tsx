import { Fragment, useState, useEffect } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { incident, regions } from "./incident";
import {
  series,
  clock,
  compare,
  readTime,
  type Range,
  type Failure,
} from "./model";
import Timeline from "./Timeline";
import { styles } from "./styles";

const traces = regions.map(series);
const initial: Range = [20, 40];

function WindowControls({
  range,
  change,
  reset,
}: {
  range: Range;
  change: (range: Range) => void;
  reset: () => void;
}) {
  const [start, end] = range;
  const [draft, setDraft] = useState([clock(start), clock(end)]);
  const [invalid, setInvalid] = useState(false);
  const width = end - start;
  useEffect(() => {
    setDraft([clock(start), clock(end)]);
    setInvalid(false);
  }, [start, end]);
  function step(direction: number) {
    const next = Math.min(60 - width, Math.max(0, start + width * direction));
    change([next, next + width]);
  }
  return (
    <form
      className="fl-controls relative flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const [a, b] = draft.map(readTime);
        if (a < 0 || b <= a) {
          setInvalid(true);
          return;
        }
        change([a, b]);
        setInvalid(false);
      }}
    >
      <div className="fl-time flex items-center">
        <button
          type="button"
          aria-label="Previous window"
          disabled={!start}
          onClick={() => step(-1)}
        >
          <ChevronLeft size={16} />
        </button>
        {draft.map((value, i) => (
          <Fragment key={i}>
            {i === 1 && <span>–</span>}
            <input
              aria-label={i ? "End time" : "Start time"}
              aria-invalid={invalid}
              value={value}
              maxLength={5}
              onFocus={(e) => e.currentTarget.select()}
              onInput={(e) => {
                const next = draft.slice();
                next[i] = e.currentTarget.value;
                setDraft(next);
                setInvalid(false);
              }}
            />
          </Fragment>
        ))}
        <button
          type="button"
          aria-label="Next window"
          disabled={end === 60}
          onClick={() => step(1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <button
        className="fl-apply"
        aria-label="Apply time window"
        title="Apply time window"
      >
        Apply
      </button>
      <button
        type="button"
        aria-label="Reset view"
        title="Reset view"
        onClick={() => {
          reset();
          setDraft([clock(initial[0]), clock(initial[1])]);
          setInvalid(false);
        }}
      >
        <RotateCcw size={16} />
      </button>
      {invalid && (
        <p role="alert">
          Enter increasing times from {clock(0)} to {clock(60)}.
        </p>
      )}
    </form>
  );
}

function EventLog({
  events,
  range,
  selected,
  select,
  missing,
}: {
  events: Failure[];
  range: Range;
  selected?: string;
  select: (id?: string) => void;
  missing: boolean;
}) {
  return (
    <section className="fl-log">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-3">
          Event log <span aria-live="polite">{events.length}</span>
        </h2>
        <span className="font-mono text-xs">
          {clock(range[0])} – {clock(range[1])} UTC
        </span>
      </div>
      <div className="fl-entry fl-caption">
        <span>Time (UTC)</span>
        <span>Region</span>
        <span>Response</span>
        <span>Request</span>
        <span>Duration</span>
      </div>
      {!events.length && (
        <p role="status" className="py-8 text-center">
          {missing
            ? "No reporting data in this window."
            : "No failures recorded in this window."}{" "}
          Try another window or reset the view.
        </p>
      )}
      {events.map((e) => {
        const open = e.id === selected;
        return (
          <div key={e.id}>
            <button
              className="fl-entry w-full text-left"
              aria-expanded={open}
              onClick={() => select(open ? undefined : e.id)}
            >
              <time>{e.time}</time>
              <span>{e.region}</span>
              <span className="flex items-center gap-2">
                <b>{e.status}</b>
                <span>{e.label}</span>
              </span>
              <code>{e.path}</code>
              <span>{e.duration} ms</span>
              <ChevronDown size={16} />
            </button>
            {open && (
              <div className="fl-detail">
                <strong>{e.label}</strong> · {e.message}
                <div className="flex flex-wrap gap-x-6 gap-y-1 mt-2 font-mono text-xs">
                  <span>{e.path}</span>
                  <span>{e.duration} ms</span>
                  <span>Trace {e.id}</span>
                  <span>
                    {e.minute < incident.release ? "Before" : "After"} release{" "}
                    {incident.version}
                  </span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
export default function App() {
  const [range, setRange] = useState<Range>(initial);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [selected, select] = useState<string>();
  const rows = traces.map((t) => compare(t, range));
  const visible = rows.filter((r) => !excluded.includes(r.trace.name));
  const events = visible
    .flatMap((r) => r.events)
    .sort((a, b) => a.minute - b.minute);
  function toggle(name: string) {
    setExcluded(
      excluded.includes(name)
        ? excluded.filter((n) => n !== name)
        : [...excluded, name],
    );
    if (events.find((e) => e.id === selected)?.region === name)
      select(undefined);
  }
  function change(r: Range) {
    setRange(r);
    const active = events.find((e) => e.id === selected);
    if (active && (active.minute < r[0] || active.minute >= r[1]))
      select(undefined);
  }
  return (
    <main className="fault min-h-screen">
      <style>{styles}</style>
      <header>
        <div className="fl-wrap flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg
              width="33"
              height="32"
              viewBox="0 0 33 32"
              aria-hidden="true"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="3.3"
              strokeLinecap="round"
            >
              <path d="M2 17v3m6-10v16M14 4v17m6-11v18m6-21v14m5-9v3" />
            </svg>
            <h1>Fault Line</h1>
            <span className="fl-service">{incident.service}</span>
          </div>
          <div className="flex items-center gap-5">
            <span className="fl-env flex items-center gap-2">
              <i />
              Production
            </span>
            <span className="fl-date hidden md:flex items-center gap-2">
              <CalendarDays size={15} />
              {incident.date} · UTC
            </span>
          </div>
        </div>
      </header>
      <div className="fl-wrap">
        <div className="flex justify-between pt-5 text-xs md:hidden">
          <span>{incident.service}</span>
          <span>{incident.date} · UTC</span>
        </div>
        <div className="fl-tools flex items-center flex-wrap justify-between gap-4">
          <div className="flex items-center flex-wrap gap-x-7 gap-y-3">
            <h2>Regional latency</h2>
            <div className="fl-key flex items-center gap-5">
              <span>
                <svg width="20" height="12" aria-hidden="true">
                  <path
                    d="M0 8h5l3-5 4 7 3-5h5"
                    fill="none"
                    stroke="var(--signal)"
                    strokeWidth="1.8"
                  />
                </svg>
                p95
              </span>
              <span>
                <i />
                Failure
              </span>
              <span>
                <i className="fl-gap" />
                No data
              </span>
            </div>
          </div>
          <WindowControls
            range={range}
            change={change}
            reset={() => {
              setRange(initial);
              setExcluded([]);
              select(undefined);
            }}
          />
        </div>
        <Timeline
          rows={rows}
          range={range}
          change={change}
          excluded={excluded}
          toggle={toggle}
          selected={selected}
        />
        <EventLog
          range={range}
          events={events}
          selected={selected}
          select={select}
          missing={visible.every((r) => r.peak === null)}
        />
      </div>
    </main>
  );
}
