import { useState, useEffect, useRef } from "react";
import {
  ArrowDown,
  ArrowUp,
  AudioLines,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Square,
  Pause,
  Play,
  Plus,
  X,
} from "lucide-react";
import { sets, usePreview } from "./audio";
import { Sculpture } from "./Sculpture";

const setHours = 2;
const days = ["Fri 12 Mar", "Sat 13 Mar"];
const order = sets
  .map((_, i) => i)
  .sort((a, b) => sets[a].day - sets[b].day || sets[a].start - sets[b].start);

function useMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const [paused, setPaused] = useState(
    () => window.matchMedia?.(query).matches ?? false,
  );
  useEffect(() => {
    const media = window.matchMedia?.(query);
    function change() {
      if (media.matches) setPaused(true);
    }
    media?.addEventListener?.("change", change);
    return () => media?.removeEventListener?.("change", change);
  }, []);
  return { paused, toggle: () => setPaused(!paused) };
}

function Mark() {
  return (
    <svg className="frequency-mark" viewBox="0 0 76 44" aria-hidden="true">
      {[13, 23, 33, 43, 53, 63].map((x, i) => (
        <path
          key={x}
          transform="translate(7 0) skewX(-16)"
          stroke="currentColor"
          strokeWidth="7"
          d={`M${x - 3} ${[16, 7, 0, 12, 4, 16][i]}V${[30, 40, 32, 44, 35, 28][i]}`}
        />
      ))}
    </svg>
  );
}

export function Festival() {
  const { selected, playing, error, preview, analyser } = usePreview();
  const { paused, toggle } = useMotion();
  const [day, setDay] = useState(0);
  const [plan, setPlan] = useState<number[]>([]);
  const [expanded, expand] = useState(false);
  const schedule = useRef<HTMLDialogElement>(null);
  const lineup = useRef<HTMLHeadingElement>(null);
  const hero = useRef<HTMLElement>(null);
  const artist = sets[selected];
  function skip(delta: number) {
    void preview((selected + delta + sets.length) % sets.length, playing);
  }
  function jump() {
    schedule.current?.close();
    lineup.current?.focus({ preventScroll: true });
    lineup.current?.scrollIntoView({ block: "start" });
  }
  function switchPlan(i: number) {
    if (schedule.current?.open && selected === i && playing)
      void preview(i, false);
    setPlan((previous) =>
      previous.includes(i)
        ? previous.filter((item) => item !== i)
        : [...previous, i],
    );
  }
  function conflicts(i: number) {
    return plan.filter(
      (j) =>
        i !== j &&
        sets[i].day === sets[j].day &&
        Math.abs(sets[i].start - sets[j].start) < setHours,
    );
  }
  function row(i: number) {
    const set = sets[i];
    const active = selected === i && playing;
    const saved = plan.includes(i);
    const clash = conflicts(i);
    return (
      <li key={i} className="frequency-row">
        <button
          className="frequency-circle"
          aria-label={(active ? "Stop " : "Play ") + set.name}
          aria-pressed={active}
          onClick={() => preview(i, !active)}
        >
          {active ? (
            <Square size={17} fill="currentColor" />
          ) : (
            <Play size={17} fill="currentColor" />
          )}
        </button>
        <div className="frequency-act">
          <strong>{set.name}</strong>
          <small>
            {set.style} / {set.bpm} BPM
          </small>
        </div>
        <div className="frequency-time">
          {set.start}:00–{set.start + setHours}:00
          <small>{set.stage} stage</small>
        </div>
        <button
          className="frequency-circle"
          aria-label={
            (saved ? "Remove " : "Add ") +
            set.name +
            (saved ? " from" : " to") +
            " my plan"
          }
          aria-pressed={saved}
          onClick={() => switchPlan(i)}
        >
          {saved ? <Check /> : <Plus />}
        </button>
        {clash.length > 0 && (
          <span className="frequency-clash">
            {saved ? "Clashes" : "Overlaps"} with{" "}
            {clash.map((j) => sets[j].name).join(", ")}
          </span>
        )}
      </li>
    );
  }
  function planButton() {
    return (
      <button
        className="frequency-plan"
        onClick={() => schedule.current?.showModal()}
      >
        <CalendarDays size={17} />
        My plan <b>{plan.length}</b>
      </button>
    );
  }
  function message() {
    return error ? (
      <p className="frequency-error" role="status">
        Audio unavailable. Visuals still work.
      </p>
    ) : null;
  }
  return (
    <div
      className="frequency"
      onKeyDown={(e) => {
        if (e.key === "Escape") expand(false);
      }}
    >
      <header
        ref={hero}
        className={
          expanded ? "frequency-hero frequency-expanded" : "frequency-hero"
        }
      >
        <nav aria-label="Festival">
          <div className="frequency-brand">
            <Mark />
            <span>
              Electronic
              <br />
              Music Festival
            </span>
          </div>
          <div className="frequency-date">
            12–13 Mar 2027 <span>✳</span> Melbourne, AU
          </div>
          <div className="frequency-nav">
            <button className="frequency-link" onClick={jump}>
              Lineup <ArrowDown size={16} />
            </button>
            {planButton()}
          </div>
        </nav>
        <h1>
          <svg viewBox="0 0 1000 167" role="img" aria-label="Frequency">
            <text
              x="-5"
              y="146"
              dx="0 0 6"
              textLength="1003"
              lengthAdjust="spacingAndGlyphs"
              fontWeight="1000"
              fontFamily="Arial, sans-serif"
              fontSize="197"
              letterSpacing="1"
              stroke="currentColor"
              strokeWidth="8"
              fill="currentColor"
            >
              FREQUENCY
            </text>
          </svg>
        </h1>
        <div className="frequency-art">
          <Sculpture paused={paused} selected={selected} analyser={analyser} />
        </div>
        <div className="frequency-cross" aria-hidden="true">
          <span>+</span>
          <span>+</span>
        </div>
        <div className="frequency-player">
          <div className="frequency-label">
            <AudioLines size={19} />
            Set preview{" "}
            <span>
              0{selected + 1} / 0{sets.length}
            </span>
          </div>
          <div aria-live="polite">
            <h2>{artist.name}</h2>
            <p>
              {artist.style} <span>/</span> {artist.bpm} BPM
            </p>
          </div>
          <div className="frequency-transport">
            <button
              className="frequency-play"
              onClick={() => preview(selected, !playing)}
            >
              {playing ? (
                <>
                  <span className="frequency-square" />
                  Stop set
                </>
              ) : (
                <>
                  <Play size={17} fill="currentColor" />
                  Play set
                </>
              )}
            </button>
            <button
              className="frequency-circle"
              aria-label="Previous set"
              onClick={() => skip(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="frequency-circle"
              aria-label="Next set"
              onClick={() => skip(1)}
            >
              <ChevronRight />
            </button>
          </div>
          {message()}
        </div>
        <div className="frequency-tools">
          <button
            className="frequency-link"
            aria-label={paused ? "Resume visuals" : "Pause visuals"}
            onClick={toggle}
          >
            {paused ? (
              <Play size={15} fill="currentColor" />
            ) : (
              <Pause size={15} fill="currentColor" />
            )}
            {paused ? "Resume" : "Pause"} visuals
          </button>
          <button
            className="frequency-circle"
            aria-label={expanded ? "Exit immersive view" : "Expand visualiser"}
            onClick={() => {
              expand(!expanded);
              hero.current?.scrollIntoView();
            }}
          >
            {expanded ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>
      </header>
      {!expanded && (
        <>
          <div className="frequency-strip" aria-hidden="true">
            {sets.map((set) => (
              <span key={set.name}>
                {set.name}
                <svg viewBox="0 0 32 32">
                  {Array.from({ length: 6 }, (_, i) => (
                    <path
                      key={i}
                      d="M16 0V32"
                      transform={`rotate(${i * 30} 16 16)`}
                      stroke="currentColor"
                      strokeWidth="3.5"
                    />
                  ))}
                </svg>
              </span>
            ))}
          </div>
          <main className="frequency-lineup">
            <div className="frequency-heading">
              <h2 ref={lineup} tabIndex={-1}>
                Lineup
              </h2>
              <div className="frequency-days">
                {days.map((label, i) => (
                  <button
                    key={label}
                    aria-pressed={day === i}
                    onClick={() => setDay(i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <p className="frequency-hint">
              Preview a set or press + to add it to your plan. All times local
              to Melbourne.
            </p>
            {message()}
            <ul>{order.filter((i) => sets[i].day === day).map(row)}</ul>
            <footer>
              <button
                className="frequency-link"
                onClick={() => {
                  hero.current?.scrollIntoView();
                  hero.current
                    ?.querySelector("button")
                    ?.focus({ preventScroll: true });
                }}
              >
                Visualiser <ArrowUp size={17} />
              </button>
              {planButton()}
            </footer>
          </main>
          <dialog
            className="frequency-dialog"
            aria-label="My plan"
            ref={schedule}
          >
            <div className="frequency-heading">
              <h2>My plan</h2>
              <button
                className="frequency-circle"
                onClick={() => schedule.current?.close()}
                aria-label="Close plan"
              >
                <X />
              </button>
            </div>
            <div aria-live="polite">
              {plan.length === 0 ? (
                <p>Your plan is empty. Add sets with + in the lineup.</p>
              ) : (
                days.map((label, i) => {
                  const saved = order.filter(
                    (j) => sets[j].day === i && plan.includes(j),
                  );
                  return saved.length ? (
                    <section key={label}>
                      <h3>{label}</h3>
                      <ul>{saved.map(row)}</ul>
                    </section>
                  ) : null;
                })
              )}
            </div>
            {message()}
            <p className="frequency-hint">Your plan resets on reload.</p>
            <button className="frequency-play" onClick={jump}>
              Browse lineup <ArrowDown size={16} />
            </button>
          </dialog>
        </>
      )}
    </div>
  );
}
