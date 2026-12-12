import React, { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Dumbbell,
  Layers,
  Plus,
  Zap,
  ChevronDown,
  RotateCcw,
  Weight,
  Activity,
  BicepsFlexed,
} from "lucide-react";
import {
  date,
  groups,
  initialSessions,
  monday,
  number,
  today,
  volume,
  type Session,
} from "./model";
import Iron, { Mark } from "./Iron";
import Chart from "./Chart";
import Workout from "./Workout";
import "./tempo.css";

function Week({
  sessions,
  day,
  pick,
}: {
  sessions: Session[];
  day: number;
  pick: (d: number) => void;
}) {
  const start = monday(day);
  const week = sessions.filter((s) => monday(s.day) === start);
  const done = week.filter((s) => s.complete).length;
  return (
    <section className="tempo-panel tempo-week">
      <div className="tempo-between">
        <h2>
          {start === 0 ? "This week" : date(start) + " – " + date(start + 6)}
        </h2>
        <div className="tempo-controls">
          <button
            aria-label="Previous week"
            disabled={start <= -84}
            onClick={() => pick(day - 7)}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label="Next week"
            disabled={start >= 28}
            onClick={() => pick(day + 7)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="tempo-days">
        {Array.from({ length: 7 }, (_, i) => {
          const d = start + i;
          const plan = week.find((s) => s.day === d);
          return (
            <button
              key={d}
              onClick={() => pick(d)}
              aria-pressed={day === d}
              aria-label={
                date(d) +
                ", " +
                (plan?.title ?? "Rest day") +
                (plan?.complete ? ", complete" : "")
              }
            >
              {date(d, { weekday: "short" })}
              <b>{date(d, { day: "numeric" })}</b>
              {plan?.complete ? (
                <Check size={14} strokeWidth={3} />
              ) : (
                <i className={plan ? "tempo-dot" : ""} />
              )}
            </button>
          );
        })}
      </div>
      <div className="tempo-between tempo-goal">
        <div>
          <p>Weekly goal</p>
          <strong>
            {done}
            <small> / 5</small>
          </strong>{" "}
          sessions
        </div>
        <svg viewBox="0 0 100 100" width="86" aria-hidden="true">
          {Array.from({ length: 40 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + 9 * i + " 50 50)"}
              strokeWidth="4.1"
              stroke={i < done * 8 ? "currentColor" : "#373936"}
              d="M50 2V15"
            />
          ))}
          <Zap x="34" y="34" width="32" height="32" fill="currentColor" />
        </svg>
      </div>
    </section>
  );
}
const pages = ["Overview", "Progress", "History"] as const;
type Page = (typeof pages)[number];
export default function App() {
  const [sessions, setSessions] = useState(initialSessions);
  const [page, setPage] = useState<Page>("Overview");
  const [day, setDay] = useState(today);
  const [editor, setEditor] = useState<{
    initial: Session;
    building: boolean;
  } | null>(null);
  const [undo, setUndo] = useState<{ old: Session[]; message: string } | null>(
    null,
  );
  const [limit, setLimit] = useState(10);
  const top = useRef<HTMLDivElement>(null);
  const selected = sessions.find((s) => s.day === day);
  const pending = sessions.find((s) => s.day === day && !s.complete);
  const history = sessions.filter((s) => s.complete);
  const recent = page !== "History";
  function resetFocus() {
    top.current?.focus();
    top.current?.scrollIntoView?.({ block: "nearest" });
  }
  function navigate(next: Page) {
    setPage(next);
    setLimit(10);
    resetFocus();
  }
  function open(initial: Session, building = false) {
    setEditor({ initial, building });
    resetFocus();
  }
  function create(d: number) {
    open(
      { day: d, id: sessions.length, title: "", rows: [], complete: false },
      true,
    );
  }
  function save(session: Session) {
    const updated = [
      session,
      ...sessions.filter((s) => s.id !== session.id),
    ].sort((a, b) => b.day - a.day);
    setUndo({
      old: sessions,
      message: !session.complete
        ? "Workout planned"
        : editor?.initial.complete
          ? "Session updated"
          : "Session complete · " + number(volume(session.rows)) + " kg",
    });
    setSessions(updated);
    setDay(session.day);
    setEditor(null);
    resetFocus();
  }
  const build = (
    <button className="tempo-primary" onClick={() => create(today)}>
      <Plus size={18} strokeWidth={2.5} />
      Build workout
    </button>
  );
  return (
    <div className="tempo-app">
      <div ref={top} tabIndex={-1} className="tempo-anchor" />
      <header>
        <div className="tempo-wrap tempo-bar">
          <div className="tempo-brand">
            <Mark />
            TEMPO
          </div>
          {!editor && (
            <nav aria-label="Training">
              {pages.map((p) => (
                <button
                  key={p}
                  aria-current={page === p ? "page" : undefined}
                  onClick={() => navigate(p)}
                >
                  {p}
                </button>
              ))}
            </nav>
          )}
          <div className="tempo-profile">
            <span>Alex Morgan</span>
            <b>AM</b>
          </div>
        </div>
      </header>
      {editor ? (
        <Workout
          {...editor}
          cancel={() => {
            setEditor(null);
            resetFocus();
          }}
          save={save}
        />
      ) : (
        <main className="tempo-wrap">
          <div className="tempo-between tempo-heading">
            <div>
              <p>
                {date(today, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <h1>{page === "Overview" ? "Training hub" : page}</h1>
            </div>
            {build}
          </div>
          {undo && (
            <div role="status" className="tempo-between tempo-toast">
              {undo.message}
              <button
                className="tempo-link"
                onClick={() => {
                  setSessions(undo.old);
                  setUndo(null);
                }}
              >
                <RotateCcw size={14} />
                Undo
              </button>
            </div>
          )}
          <div className={page === "History" ? "" : "tempo-grid"}>
            {page === "Overview" && (
              <>
                <section className="tempo-panel tempo-hero">
                  <Iron />
                  <div className="tempo-kicker">
                    <i />
                    {day === today
                      ? "Today’s workout"
                      : date(day, {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })}
                    {selected?.complete ? " · Done" : ""}
                  </div>
                  <h2>{selected?.title ?? "Rest day"}</h2>
                  <div className="tempo-details">
                    {selected ? (
                      <>
                        <span>
                          <Dumbbell />
                          {groups(selected.rows).length}{" "}
                          {groups(selected.rows).length === 1
                            ? "exercise"
                            : "exercises"}
                        </span>
                        <span>
                          <Layers />
                          {selected.rows.length}{" "}
                          {selected.rows.length === 1 ? "set" : "sets"}
                        </span>
                        {!selected.complete && (
                          <span>
                            <Clock3 />
                            {Math.round(selected.rows.length * 2.5)} min
                          </span>
                        )}
                      </>
                    ) : (
                      "No session scheduled"
                    )}
                  </div>
                  <button
                    className="tempo-primary"
                    onClick={() =>
                      selected ? open(selected, day > today) : create(day)
                    }
                  >
                    {selected
                      ? selected.complete
                        ? "Edit session"
                        : day > today
                          ? "Edit workout"
                          : "Start workout"
                      : day > today
                        ? "Plan workout"
                        : "Log workout"}
                    <ArrowRight size={19} />
                  </button>
                  {pending && selected?.complete && (
                    <button
                      className="tempo-link"
                      onClick={() => open(pending)}
                    >
                      Start {pending.title}
                      <ArrowRight size={15} />
                    </button>
                  )}
                </section>
                <Week sessions={sessions} day={day} pick={setDay} />
              </>
            )}
            {recent && (
              <Chart
                key={page}
                sessions={sessions}
                explore={page === "Progress"}
              />
            )}
            <section className="tempo-panel tempo-history">
              <div className="tempo-between">
                <h2>{recent ? "Recent sessions" : "All sessions"}</h2>
                {recent && (
                  <button
                    className="tempo-link"
                    onClick={() => navigate("History")}
                  >
                    View all
                    <ArrowUpRight size={15} />
                  </button>
                )}
              </div>
              {history.slice(0, recent ? 3 : limit).map((s) => {
                const Icon =
                  s.title === "Pull day"
                    ? BicepsFlexed
                    : s.title === "Lower body"
                      ? Weight
                      : s.title === "Push day"
                        ? Activity
                        : Dumbbell;
                return (
                  <button
                    className="tempo-entry"
                    key={s.id}
                    onClick={() => open(s)}
                  >
                    <i>
                      <Icon size={22} />
                    </i>
                    <span>
                      <b>{s.title}</b>
                      <small>
                        {date(s.day)} · {s.rows.length}{" "}
                        {s.rows.length === 1 ? "set" : "sets"}
                      </small>
                    </span>
                    <strong>{number(volume(s.rows))} kg</strong>
                    <ChevronRight size={16} />
                  </button>
                );
              })}
              {!recent && limit < history.length && (
                <button
                  className="tempo-link"
                  onClick={() => setLimit(limit + 10)}
                >
                  Show more
                  <ChevronDown size={16} />
                </button>
              )}
            </section>
          </div>
        </main>
      )}
    </div>
  );
}
