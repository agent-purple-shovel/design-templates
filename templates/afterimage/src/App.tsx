import React, {
  useId,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Icon, Wordmark } from "./Lettering";
import { projects, numberOf, wrap } from "./projects";
import { Plates, Print } from "./Prints";
import "./style.css";

function useMotion() {
  const [paused, setPaused] = useState(
    () =>
      typeof window === "undefined" ||
      (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true),
  );
  useEffect(() => {
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const change = () => {
      if (preference?.matches) setPaused(true);
    };
    preference?.addEventListener?.("change", change);
    return () => preference?.removeEventListener?.("change", change);
  }, []);
  return [paused, () => setPaused((value) => !value)] as const;
}

type Position = { x: number; y: number };
type Stamp = Position & { serial: number };
function Gallery({
  id,
  index,
  select,
  open,
  paused,
}: {
  id: string;
  index: number;
  select: (i: number) => void;
  open: (i: number) => void;
  paused: boolean;
}) {
  const [trail, setTrail] = useState<Stamp[]>([]);
  const last = useRef<Position | null>(null);
  const count = useRef(0);
  const drag = useRef<Position | null>(null);
  const handledGesture = useRef(false);
  useEffect(() => {
    if (paused) setTrail([]);
  }, [paused]);
  function scatter(e: React.PointerEvent<HTMLDivElement>) {
    if (paused || e.pointerType === "touch" || e.buttons !== 0) return;
    const { left, top, width } = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - left,
      y = e.clientY - top;
    const previous = last.current;
    if (
      previous &&
      Math.hypot(x - previous.x, y - previous.y) < Math.max(70, width * 0.088)
    )
      return;
    last.current = { x, y };
    if (!previous) return;
    const stamp = { x, y, serial: ++count.current };
    setTrail((old) => [...old.slice(-4), stamp]);
  }
  function choose(i: number) {
    if (i === index) open(i);
    else select(i);
  }
  function finish(e: React.PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - start.y)) {
      handledGesture.current = true;
      select(wrap(index - Math.sign(dx)));
    } else if (e.pointerType === "touch") {
      // A browser can omit the synthetic click immediately after a swipe.
      handledGesture.current = true;
      const sheet = (e.target as Element).closest<HTMLButtonElement>(
        ".afterimage-sheet",
      );
      if (sheet && Math.hypot(dx, e.clientY - start.y) < 12)
        choose(Number(sheet.dataset.project));
    }
  }
  const active = projects[index];
  return (
    <section aria-label="Selected work" className="afterimage-gallery">
      <Wordmark />
      <div
        className="afterimage-stage"
        onPointerMove={scatter}
        onPointerLeave={() => {
          last.current = null;
        }}
        onPointerDown={(e) => {
          handledGesture.current = false;
          drag.current = e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
        }}
        onPointerUp={finish}
        onPointerCancel={() => {
          drag.current = null;
          handledGesture.current = true;
        }}
      >
        {projects.map((project, i) => {
          const offset = wrap(i - index + 2) - 2;
          const centre = offset === 0;
          return (
            <button
              key={i}
              data-place={offset}
              data-project={i}
              className="afterimage-sheet"
              tabIndex={centre ? 0 : -1}
              aria-label={(centre ? "View " : "Select ") + project.name}
              onClick={(e) => {
                if (handledGesture.current && e.detail !== 0) return;
                choose(i);
              }}
            >
              <Print id={id} index={i} />
            </button>
          );
        })}
        {!paused &&
          trail.map(({ x, y, serial }) => (
            <span
              key={serial}
              aria-hidden="true"
              className="afterimage-stamp"
              style={{
                left: x,
                top: y,
                rotate: (serial % 2 ? 1 : -1) * (9 + (serial % 10)) + "deg",
              }}
              onAnimationEnd={() =>
                setTrail((old) => old.filter((s) => s.serial !== serial))
              }
            >
              <Print id={id} index={wrap(serial)} />
            </span>
          ))}
      </div>
      <footer className="afterimage-controls">
        <div className="afterimage-count">
          <span>Selected work</span>{" "}
          <span>
            {numberOf(index)} <span className="afterimage-slash">/</span>{" "}
            {numberOf(projects.length - 1)}
          </span>
        </div>
        <div className="afterimage-switch">
          <button
            className="afterimage-round"
            aria-label="Previous project"
            onClick={() => select(wrap(index - 1))}
          >
            <Icon name="ArrowLeft" />
          </button>
          <button
            className="afterimage-caption"
            onClick={() => open(index)}
            aria-live="polite"
          >
            <strong>
              {active.name} <Icon name="ArrowUpRight" size={21} />
            </strong>
            <span>
              {active.type}, {active.year}
            </span>
          </button>
          <button
            className="afterimage-round"
            aria-label="Next project"
            onClick={() => select(wrap(index + 1))}
          >
            <Icon name="ArrowRight" />
          </button>
        </div>
        <div className="afterimage-hint">
          <span>
            <Icon name="MousePointer2" size={18} />
            {paused ? "Select a print" : "Move to scatter"}
          </span>
          <span>
            <Icon name="MoveHorizontal" size={20} />
            Swipe to browse
          </span>
        </div>
      </footer>
    </section>
  );
}

type Page = "Work" | "Index" | "Studio" | "Project";
export default function App() {
  const id = "afterimage-" + useId();
  const [page, setPage] = useState<Page>("Work");
  const [index, setIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [paused, toggle] = useMotion();
  const from = useRef<Page>("Work");
  const origin = useRef(0);
  const body = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  const focusPage = useRef(false);
  function visit(next: Page, restore = false) {
    if (next === page) return;
    focusPage.current = true;
    restoreFocus.current = restore;
    setPage(next);
  }
  function open(i: number) {
    from.current = page;
    origin.current = i;
    visit("Project");

    setIndex(i);
  }
  const back = () => {
    setIndex(origin.current);
    visit(from.current, true);
  };
  const current = projects[index];
  const results = projects
    .map((p, i) => ({ ...p, i }))
    .filter((p) =>
      [p.name, p.type, p.year]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );
  const key = page === "Project" ? page + index : page;
  useLayoutEffect(() => {
    if (!focusPage.current) return;
    focusPage.current = false;
    const area = body.current;
    const target = restoreFocus.current
      ? area?.querySelector<HTMLButtonElement>(
          `[data-project="${origin.current}"]`,
        )
      : null;
    if (target) target.focus();
    else {
      area?.focus({ preventScroll: true });
      area?.parentElement?.scrollIntoView?.({ block: "start" });
    }
  }, [key, page]);
  return (
    <main
      className="afterimage"
      data-paused={paused}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "Escape") {
          if (page === "Project") back();
          else if (page === "Index" && query) setQuery("");
          else if (page !== "Work") visit("Work");
        }
        if (page !== "Work" || !["ArrowLeft", "ArrowRight"].includes(e.key))
          return;
        e.preventDefault();
        const next = wrap(index + (e.key === "ArrowRight" ? 1 : -1));
        setIndex(next);
        if ((e.target as HTMLElement).closest(".afterimage-sheet"))
          body.current
            ?.querySelector<HTMLButtonElement>(`[data-project="${next}"]`)
            ?.focus({ preventScroll: true });
      }}
    >
      <Plates id={id} />
      <header className="afterimage-header">
        <div className="afterimage-brand">
          <svg
            viewBox="-24 -24 48 48"
            width="46"
            height="46"
            aria-hidden="true"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse
                key={i}
                fill="currentColor"
                cy="-13"
                rx="4.3"
                ry="11"
                transform={`rotate(${30 * i}) rotate(24 0 -13)`}
              />
            ))}
          </svg>
          <span>
            Independent design studio
            <br />
            Melbourne, Australia
          </span>
        </div>
        <nav aria-label="Portfolio">
          {(["Work", "Index", "Studio"] as const).map((name) => (
            <button
              key={name}
              onClick={() => visit(name)}
              aria-current={page === name ? "page" : undefined}
            >
              {name}
            </button>
          ))}
        </nav>
        <button
          className="afterimage-motion"
          onClick={toggle}
          aria-label={paused ? "Play motion" : "Pause motion"}
        >
          {paused ? (
            <Icon name="Play" size={14} fill="currentColor" />
          ) : (
            <Icon name="Pause" size={14} fill="currentColor" />
          )}
          <span>Motion {paused ? "off" : "on"}</span>
        </button>
      </header>
      <div
        className="afterimage-body"
        key={key}
        ref={body}
        tabIndex={-1}
        role="region"
        aria-label={page === "Project" ? current.name : page}
      >
        {page === "Work" && (
          <Gallery
            id={id}
            index={index}
            select={setIndex}
            open={open}
            paused={paused}
          />
        )}
        {page === "Index" && (
          <section className="afterimage-content">
            <div className="afterimage-tools">
              <h1>Index</h1>
              <div className="afterimage-search">
                <Icon name="Search" size={20} />
                <input
                  aria-label="Search projects"
                  placeholder="Project, discipline or year"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                  >
                    <Icon name="X" />
                  </button>
                )}
              </div>
            </div>
            {results.map((p) => (
              <button
                className="afterimage-row"
                key={p.name}
                data-project={p.i}
                aria-label={p.name}
                onClick={() => open(p.i)}
              >
                <span>{numberOf(p.i)}</span>
                <Print id={id} index={p.i} />
                <strong>{p.name}</strong>
                <span>{p.type}</span>
                <span>{p.year}</span>
                <Icon name="ArrowUpRight" />
              </button>
            ))}
            {!results.length && (
              <div className="afterimage-empty">
                <p role="status">No projects match that search.</p>
                <button onClick={() => setQuery("")}>
                  Show all projects <Icon name="ArrowRight" />
                </button>
              </div>
            )}
          </section>
        )}
        {page === "Studio" && (
          <section className="afterimage-content">
            <h1>Afterimage</h1>
            <div className="afterimage-about">
              <div>
                <p>
                  We’re an independent Melbourne design studio working across
                  music, sport and the arts.
                </p>
                <p>
                  Our projects start at the print table. We cut shapes, pull ink
                  and build identities that travel from record sleeves to
                  festival stages.
                </p>
                <button onClick={() => visit("Index")}>
                  Project index <Icon name="ArrowRight" />
                </button>
              </div>
              <div className="afterimage-samples">
                {projects.map((p, i) => (
                  <button
                    key={p.name}
                    data-project={i}
                    aria-label={p.name}
                    onClick={() => open(i)}
                  >
                    <Print id={id} index={i} detail />
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
        {page === "Project" && (
          <article
            className="afterimage-case"
            style={{
              backgroundColor: current.ink,
              color: index === 1 ? "white" : "#111",
            }}
          >
            <div className="afterimage-copy">
              <button onClick={back}>
                <Icon name="ArrowLeft" /> Back to {from.current.toLowerCase()}
              </button>
              <h1>{current.name}</h1>
              <span>
                {current.type} / {current.year}
              </span>
              <h2>{current.title}</h2>
              <p>{current.brief}</p>
              <p>{current.process}</p>
              <dl>
                <dt>Client</dt>
                <dd>{current.client}</dd>
                <dt>Scope</dt>
                <dd>{current.formats}</dd>
              </dl>
              <button
                onClick={() => {
                  focusPage.current = true;
                  setIndex(wrap(index + 1));
                }}
              >
                Next project <Icon name="ArrowRight" />
              </button>
            </div>
            <div className="afterimage-proof">
              <Print id={id} index={index} />
              <figure>
                <Print id={id} index={index} detail />
                <figcaption>{current.detail}</figcaption>
              </figure>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
