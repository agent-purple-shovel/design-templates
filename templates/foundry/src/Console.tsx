import React, { useState, useRef, useLayoutEffect } from "react";
import {
  Factory,
  Sun,
  Pause,
  Play,
  Minus,
  Plus,
  Scan,
  ChevronLeft,
  ChevronRight,
  CalendarClock,
  X,
  Undo2,
  Clock3,
  Wrench,
  ArrowRight,
} from "lucide-react";
import Floor from "./Floor";
import {
  machines,
  code,
  lineOf,
  clock,
  now,
  shift,
  restart,
  initial,
  end,
  forecast,
  total,
  conflict,
  type Job,
} from "./plan";

const hours = Array.from({ length: 8 }, (_, i) => clock(i * 60));
const percent = (n: number) => (n / shift) * 100 + "%";
function Throughput({ line, jobs }: { line: string; jobs: Job[] }) {
  const values = forecast(jobs, line);
  return (
    <div className="foundry-output">
      <div className="foundry-between">
        <h3>Line {line} throughput</h3>
        <span>Shift forecast</span>
      </div>
      <div aria-live="polite">
        <strong>{total(values)}</strong> units
      </div>
      <div
        className="foundry-chart"
        role="img"
        aria-label={values
          .map((n, i) => hours[i] + ", " + n + " units")
          .join(". ")}
      >
        {values.map((n, i) => (
          <div key={i}>
            <span style={{ height: n / 1.6 + "%" }} data-actual={i * 60 < now}>
              {n > 0 && <b>{n}</b>}
            </span>
            <small>{hours[i].slice(0, 2)}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
function Schedule({
  jobs,
  open,
  undo,
}: {
  jobs: Job[];
  open: (j: Job) => void;
  undo?: () => void;
}) {
  return (
    <section className="foundry-schedule">
      <div className="foundry-between">
        <h2>Shift schedule</h2>
        {undo ? (
          <button className="foundry-undo" onClick={undo}>
            <Undo2 size={16} /> Undo move
          </button>
        ) : (
          <span>
            <Clock3 size={15} />
            06:00 – 14:00
          </span>
        )}
      </div>
      <div className="foundry-scroll">
        <div className="foundry-timeline">
          <div className="foundry-times">
            {hours.map((h) => (
              <span key={h}>{h}</span>
            ))}
            <span>14:00</span>
          </div>
          {["A", "B"].map((line) => (
            <div className="foundry-row" key={line}>
              <b>Line {line}</b>
              {jobs
                .filter((j) => j.line === line)
                .sort((a, b) => a.start - b.start)
                .map((j) => (
                  <button
                    key={j.id}
                    title={
                      j.name + " · " + clock(j.start) + " – " + clock(end(j))
                    }
                    style={{
                      left: percent(j.start),
                      width: percent(Math.min(shift - j.start, j.duration)),
                      order: j.start,
                    }}
                    data-state={
                      end(j) <= now
                        ? "past"
                        : j.start <= now
                          ? "current"
                          : "future"
                    }
                    aria-label={
                      j.name +
                      ", Line " +
                      line +
                      ", " +
                      clock(j.start) +
                      " to " +
                      clock(end(j))
                    }
                    onClick={() => open(j)}
                  >
                    <time>{clock(j.start)}</time>
                    <span>#{j.id}</span> {j.name}
                  </button>
                ))}
              {line === "B" && (
                <span
                  className="foundry-service"
                  style={{ left: percent(180), width: percent(restart - 180) }}
                  title="Service until 09:45"
                >
                  <time>09:00</time>
                  <Wrench size={15} /> Service
                </span>
              )}
            </div>
          ))}
          <span className="foundry-now" style={{ left: percent(now) }}>
            <b>{clock(now)}</b>
          </span>
        </div>
      </div>
    </section>
  );
}
function JobEditor({
  job,
  jobs,
  close,
  save,
}: {
  job: Job;
  jobs: Job[];
  close: () => void;
  save: (next: Job[]) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const [start, setStart] = useState(job.start);
  const error = conflict(jobs, job, start);
  const next = jobs.map((j) => (j === job ? { ...j, start } : j));
  const editable = job.start > now;
  const before = forecast(jobs, job.line),
    after = forecast(next, job.line);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      className="foundry-dialog"
      aria-labelledby="foundry-title"
    >
      <div className="foundry-between">
        Line {job.line} / #{job.id}
        <button aria-label="Close" onClick={close}>
          <X size={20} />
        </button>
      </div>
      <h2 id="foundry-title">{job.name}</h2>
      <p>
        {clock(job.start)} – {clock(end(job))} ·{" "}
        {(job.duration * job.rate) / 60} units
      </p>
      {editable ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!error && job.start !== start) save(next);
          }}
        >
          <label>
            New start time
            <select
              value={start}
              onChange={(e) => setStart(Number(e.target.value))}
            >
              {Array.from(
                { length: (shift - now) / 15 - 1 },
                (_, i) => now + 15 * (i + 1),
              ).map((t) => (
                <option key={t} value={t}>
                  {clock(t)}
                </option>
              ))}
            </select>
          </label>
          {error ? (
            <p role="alert">{error}</p>
          ) : (
            <div role="status">
              <p>
                Finishes at {clock(start + job.duration)}
                {start + job.duration > shift
                  ? " · Continues into next shift"
                  : ""}
              </p>
              <div className="foundry-between">
                Shift output{" "}
                <b>
                  {total(before)} <ArrowRight size={15} /> {total(after)} units
                </b>
              </div>
              {after.map(
                (n, i) =>
                  n !== before[i] && (
                    <div className="foundry-between" key={i}>
                      {hours[i]} <span>{n} units</span>
                    </div>
                  ),
              )}
            </div>
          )}
          <button
            className="foundry-action"
            disabled={!!error || start === job.start}
          >
            Save schedule
          </button>
        </form>
      ) : (
        <p>
          {end(job) <= now ? "Completed" : "In progress"}. Only upcoming jobs
          can move.
        </p>
      )}
    </dialog>
  );
}
export default function Console() {
  const [selected, select] = useState(1);
  const [paused, pause] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [jobs, update] = useState(initial);
  const [editing, open] = useState<Job | null>(null);
  const [last, remember] = useState<Job[]>();
  const [notice, announce] = useState("");
  const line = lineOf(selected),
    machine = machines[selected];
  const upcoming = jobs
    .filter((j) => j.line === line && j.start > now)
    .sort((a, b) => a.start - b.start)[0];
  const viewport = useRef<HTMLDivElement>(null);
  function choose(i: number) {
    select(i);
    if (zoom > 100)
      viewport.current
        ?.querySelectorAll("button")
        [i].scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function scale(z: number) {
    setZoom(z);
    requestAnimationFrame(() => {
      const el = viewport.current;
      if (el) {
        el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
        el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
      }
    });
  }
  function save(next: Job[]) {
    if (!editing) return;
    remember(jobs);
    update(next);
    open(null);
    if (editing.line !== line) choose(editing.line === "A" ? 1 : 4);
    announce(
      "#" +
        editing.id +
        " moved to " +
        clock(next.find((j) => j.id === editing.id)!.start),
    );
  }
  return (
    <main className="foundry-root" data-paused={paused}>
      <header className="foundry-top">
        <div className="foundry-brand">
          <svg
            width="38"
            height="34"
            viewBox="0 0 38 34"
            aria-hidden="true"
            fill="currentColor"
          >
            <path d="M9 1h29l-5 8H4zM3 13h26l-5 8H13L6 33H0V18z" />
            <path d="M16 25h7l-5 8h-7z" />
          </svg>
          <b>FOUNDRY</b>
        </div>
        <span className="foundry-site">
          <Factory size={18} />
          Geelong Works <em>/</em> Hall 01
        </span>
        <span className="foundry-shift">
          <Sun size={17} />
          Day shift
        </span>
        <time>
          {clock(now)} <small>AEST</small>
        </time>
        <span className="foundry-avatar" aria-label="Alex Morgan">
          AM
        </span>
      </header>
      <div className="foundry-workspace">
        <section className="foundry-floor">
          <div className="foundry-between foundry-toolbar">
            <h1>Production floor</h1>
            <button
              onClick={() => pause(!paused)}
              aria-label={paused ? "Resume animation" : "Pause animation"}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}{" "}
              {paused ? "Resume" : "Pause"}
            </button>
          </div>
          <div className="foundry-viewport" ref={viewport}>
            <Floor selected={selected} choose={choose} zoom={zoom} />
          </div>
          <div className="foundry-between foundry-bottom">
            <div className="foundry-legend">
              {["Running", "Idle", "Service"].map((s) => (
                <span key={s}>
                  <i className={"foundry-dot foundry-" + s} />
                  {s}
                </span>
              ))}
            </div>
            <div className="foundry-controls">
              <button
                aria-label="Zoom out"
                disabled={zoom === 100}
                onClick={() => scale(zoom - 25)}
              >
                <Minus size={17} />
              </button>
              <button
                aria-label="Fit floor"
                disabled={zoom === 100}
                onClick={() => scale(100)}
              >
                <Scan size={17} />
              </button>
              <button
                aria-label="Zoom in"
                disabled={zoom === 200}
                onClick={() => scale(zoom + 25)}
              >
                <Plus size={17} />
              </button>
            </div>
          </div>
        </section>
        <aside className="foundry-info">
          <div className="foundry-machine">
            <div className="foundry-between">
              <span>
                <b>{code(selected)}</b> Line {line}
              </span>
              <div className="foundry-controls">
                <button
                  aria-label="Previous machine"
                  onClick={() => choose((selected + 5) % 6)}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  aria-label="Next machine"
                  onClick={() => choose((selected + 1) % 6)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
            <h2 aria-live="polite">{machine.name}</h2>
            <span>
              <i className={"foundry-dot foundry-" + machine.status} />
              {machine.status}
              <em>/</em>
              {machine.detail}
            </span>
            <div className="foundry-readings">
              <div>
                Temperature<strong>{machine.temp}°C</strong>
              </div>
              <div>
                Machine load<strong>{machine.load}%</strong>
              </div>
            </div>
          </div>
          <Throughput line={line} jobs={jobs} />
          <div className="foundry-next">
            <div className="foundry-between">
              <h3>Next job</h3>
              <span>#{upcoming.id}</span>
            </div>
            <strong>{upcoming.name}</strong>
            <span>
              {clock(upcoming.start)} – {clock(end(upcoming))} <em>/</em>{" "}
              {(upcoming.duration * upcoming.rate) / 60} units
            </span>
            <button className="foundry-action" onClick={() => open(upcoming)}>
              <CalendarClock size={18} />
              Reschedule job
            </button>
            <div role="status">{notice}</div>
          </div>
        </aside>
      </div>
      <Schedule
        jobs={jobs}
        open={open}
        undo={
          last
            ? () => {
                update(last);
                remember(undefined);
                announce("Schedule restored");
              }
            : undefined
        }
      />
      {editing && (
        <JobEditor
          job={editing}
          jobs={jobs}
          save={save}
          close={() => open(null)}
        />
      )}
    </main>
  );
}
