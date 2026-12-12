import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  type PointerEvent,
} from "react";
import { works, expose } from "./landscapes";

const count = works.length;
const wrap = (n: number) => ((n % count) + count) % count;
const number = (n: number) => String(n).padStart(2, "0");
const icons = {
  left: "M21 12H3m7-7-7 7 7 7",
  right: "M3 12h18m-7-7 7 7-7 7",
  expand: "M5 19 19 5M5 5h14v14",
  save: "M5 3h14v18l-7-5-7 5Z",
  play: "M6 4v16l13-8Z",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  close: "M5 5l14 14M5 19 19 5",
  drag: "M1 12h22m-5-5 5 5-5 5M6 7l-5 5 5 5",
};
function Icon({
  name,
  fill = false,
}: {
  name: keyof typeof icons;
  fill?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill={fill ? "currentColor" : "none"}
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
function Print({
  id,
  source,
  small = false,
}: {
  id: number;
  source?: HTMLCanvasElement;
  small?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const work = works[id];
  useLayoutEffect(() => {
    const target = ref.current;
    if (!source || !target) return;
    target.width = small ? 144 : source.width;
    target.height = small ? 96 : source.height;
    target
      .getContext("2d")
      ?.drawImage(source, 0, 0, target.width, target.height);
  }, [source, small]);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{
        background: source
          ? undefined
          : "linear-gradient(" +
            [...work.sky, work.base, work.base].join(",") +
            ")",
      }}
    />
  );
}
function usePrints() {
  const [prints, set] = useState<Record<number, HTMLCanvasElement>>({});
  useEffect(() => {
    if (!window.CanvasRenderingContext2D) return;
    const order = [
      0,
      count - 1,
      ...works.slice(1, -1).map((_, index) => index + 1),
    ];
    let timer: number;
    let step = 0;
    let job: ReturnType<typeof expose> | undefined;
    function render() {
      const id = order[step % count];
      try {
        job ??= expose(id, step < count ? 360 : 1440);
        const result = job.next();
        if (!result.done) {
          timer = window.setTimeout(render, 0);
          return;
        }
        job = undefined;
        const source = result.value;
        if (!source) return;
        set((previous) => ({ ...previous, [id]: source }));
      } catch {
        // Keep the colour study for an unavailable print and continue.
        job = undefined;
      }
      step++;
      if (step < count * 2)
        timer = window.setTimeout(render, step < count ? 10 : 120);
    }
    timer = window.setTimeout(render, 0);
    return () => window.clearTimeout(timer);
  }, []);
  return prints;
}
function useReducedMotion() {
  const [reduced, set] = useState(
    () =>
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  );
  useEffect(() => {
    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => set(query.matches);
    query?.addEventListener?.("change", update);
    return () => query?.removeEventListener?.("change", update);
  }, []);
  return reduced;
}
type Page = "Gallery" | "Index" | "Shortlist";
type Gesture = {
  pointer: number;
  origin: number;
  start: number;
  step: number;
  moved: boolean;
};
export function Gallery() {
  const prints = usePrints();
  const reduced = useReducedMotion();
  const [playing, play] = useState(false);
  const [page, show] = useState<Page>("Gallery");
  const [saved, save] = useState<number[]>([]);
  const [detail, expand] = useState(false);
  const [position, setPosition] = useState(0);
  const [goal, setGoal] = useState(0);
  const [dragging, drag] = useState(false);
  const gesture = useRef<Gesture | null>(null);
  const suppress = useRef(false);
  const current = wrap(goal);
  const work = works[current];
  const active = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const returning = useRef(false);
  const gallery = page === "Gallery";

  function go(next: number) {
    play(false);
    setGoal(next);
  }
  function select(id: number) {
    const target = goal + wrap(id - current + count / 2) - count / 2;
    if (!gallery) setPosition(target);
    go(target);
  }
  function navigate(to: Page) {
    gesture.current = null;
    drag(false);
    show(to);
    expand(false);
    play(false);
  }
  function open() {
    play(false);
    expand(true);
  }
  useLayoutEffect(() => {
    if (detail) {
      close.current?.focus();
      returning.current = true;
    } else if (returning.current) {
      active.current?.focus();
      returning.current = false;
    }
  }, [detail]);
  useLayoutEffect(() => {
    if (
      document.activeElement?.closest(".obscura-stage") ===
        active.current?.parentElement &&
      active.current
    )
      active.current.focus({ preventScroll: true });
  }, [current]);
  useEffect(() => {
    if (reduced) play(false);
  }, [reduced]);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setGoal((n) => n + 1), 5200);
    return () => window.clearInterval(timer);
  }, [playing]);
  useLayoutEffect(() => {
    if (dragging || position === goal) return;
    if (reduced || !window.requestAnimationFrame) {
      setPosition(goal);
      return;
    }
    let frame = 0;
    let previous = performance.now(),
      value = position;
    function tick(now: number) {
      value =
        goal + (value - goal) * Math.exp(-Math.min(60, now - previous) / 105);
      previous = now;
      if (Math.abs(goal - value) < 0.001) {
        setPosition(goal);
        return;
      }
      setPosition(value);
      frame = window.requestAnimationFrame(tick);
    }
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
    // The loop owns intermediate positions until the target or gesture changes.
  }, [goal, dragging, reduced]);

  function start(e: PointerEvent<HTMLDivElement>) {
    if (
      gesture.current ||
      e.button !== 0 ||
      (e.isPrimary === false && e.pointerType === "touch")
    )
      return;
    suppress.current = false;
    const button = (e.target as Element).closest("button");
    if (!button) return;
    button.setPointerCapture?.(e.pointerId);
    const step =
      button.offsetWidth * (detail ? 1 : 0.93) +
      parseFloat(
        window
          .getComputedStyle(e.currentTarget)
          .getPropertyValue("--obscura-gap") || "0",
      );
    gesture.current = {
      pointer: e.pointerId,
      origin: e.clientX,
      start: position,
      step: step || 1,
      moved: false,
    };
    play(false);
    drag(true);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.pointer !== e.pointerId) return;
    const distance = g.origin - e.clientX;
    if (Math.abs(distance) > 5) g.moved = true;
    if (g.moved) setPosition(g.start + distance / g.step);
  }
  function finish(e: PointerEvent<HTMLDivElement>, cancel = false) {
    const g = gesture.current;
    if (!g || g.pointer !== e.pointerId) return;
    gesture.current = null;
    drag(false);
    suppress.current = g.moved || cancel;
    if (g.moved && !cancel) {
      const delta = (g.origin - e.clientX) / g.step;
      go(
        Math.round(
          g.start +
            delta +
            Math.sign(delta) * Math.min(0.32, Math.abs(delta) * 2),
        ),
      );
    }
  }
  function bookmark(id: number) {
    const on = saved.includes(id);
    return (
      <button
        className="obscura-save"
        aria-label={(on ? "Remove " : "Save ") + works[id].name}
        aria-pressed={on}
        onClick={() =>
          save((s) => (on ? s.filter((n) => n !== id) : [...s, id]))
        }
      >
        <Icon name="save" fill={on} />
      </button>
    );
  }
  const arrows = (
    <div className="obscura-arrows">
      <button aria-label="Previous work" onClick={() => go(goal - 1)}>
        <Icon name="left" />
      </button>
      <button aria-label="Next work" onClick={() => go(goal + 1)}>
        <Icon name="right" />
      </button>
      <span>
        {number(current + 1)} <i>/</i> {number(count)}
      </span>
    </div>
  );
  return (
    <section
      className={"obscura" + (detail ? " obscura-detail" : "")}
      aria-label="Obscura photography"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (detail) expand(false);
          else navigate("Gallery");
        }
        if (
          gallery &&
          !gesture.current &&
          (e.key === "ArrowLeft" || e.key === "ArrowRight")
        ) {
          e.preventDefault();
          go(goal + (e.key === "ArrowLeft" ? -1 : 1));
        }
      }}
    >
      <header>
        <button
          className="obscura-logo"
          aria-label="Obscura gallery"
          onClick={() => {
            navigate("Gallery");
            go(0);
          }}
        >
          <svg aria-hidden="true" width="36" height="36" viewBox="0 0 40 40">
            {Array.from({ length: 9 }, (_, i) => (
              <path
                key={i}
                fill="currentColor"
                transform={"rotate(" + i * 40 + " 20 20)"}
                d="M20 1A19 19 0 0 1 31 4.5L17 14 11 14Z"
              />
            ))}
          </svg>
          Obscura
        </button>
        {detail ? (
          <button
            ref={close}
            className="obscura-close"
            onClick={() => expand(false)}
          >
            Close <Icon name="close" />
          </button>
        ) : (
          <>
            <nav aria-label="Portfolio">
              {(["Gallery", "Index"] as const).map((p) => (
                <button
                  key={p}
                  aria-current={p === page ? "page" : undefined}
                  onClick={() => navigate(p)}
                >
                  {p}
                </button>
              ))}
            </nav>
            <button
              className="obscura-list"
              aria-current={page === "Shortlist" ? "page" : undefined}
              onClick={() =>
                navigate(page === "Shortlist" ? "Gallery" : "Shortlist")
              }
            >
              <Icon name="save" fill={page === "Shortlist"} />
              Shortlist <span>{number(saved.length)}</span>
            </button>
          </>
        )}
      </header>
      {gallery ? (
        <>
          <div
            className="obscura-stage"
            data-drag={dragging}
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={(e) => finish(e)}
            onPointerCancel={(e) => finish(e, true)}
            onLostPointerCapture={(e) => finish(e, true)}
          >
            {works.map((item, id) => {
              const offset = wrap(id - position + count / 2) - count / 2;
              const selected = current === id;
              return (
                <button
                  key={id}
                  className="obscura-frame"
                  ref={selected ? active : undefined}
                  tabIndex={selected && !detail ? 0 : -1}
                  aria-hidden={!selected}
                  aria-label={
                    selected
                      ? (detail ? "Close " : "View ") + item.name
                      : item.name
                  }
                  aria-description={item.alt}
                  style={{
                    transform:
                      "translateX(calc(" +
                      offset +
                      (detail
                        ? " * (100% + var(--obscura-gap)))) scale("
                        : " * (93% + var(--obscura-gap)))) scale(") +
                      (detail ? 1 : 1 - Math.min(1, Math.abs(offset)) * 0.14) +
                      ")",
                    visibility: Math.abs(offset) > 1.95 ? "hidden" : "visible",
                  }}
                  onClick={(e) => {
                    if (e.detail && suppress.current) {
                      suppress.current = false;
                      return;
                    }
                    if (!selected) select(id);
                    else if (detail) expand(false);
                    else open();
                  }}
                >
                  <Print id={id} source={prints[id]} />
                </button>
              );
            })}
          </div>
          <div className="obscura-caption">
            {arrows}
            <div aria-live="polite">
              <h1>{work.name}</h1>
              <p>
                {work.place} <b>·</b> {work.year}
              </p>
            </div>
            <div className="obscura-actions">
              {!detail && (
                <button onClick={open}>
                  View work <Icon name="expand" />
                </button>
              )}
              {bookmark(current)}
            </div>
          </div>
          {!detail && (
            <footer>
              <span>
                <Icon name="drag" />
                Drag to explore
              </span>
              <div className="obscura-strip">
                {works.map((item, id) => (
                  <button
                    key={id}
                    aria-label={"Show " + item.name}
                    aria-current={current === id ? "true" : undefined}
                    onClick={() => select(id)}
                  >
                    <Print id={id} small source={prints[id]} />
                  </button>
                ))}
              </div>
              <button onClick={() => play(!playing)}>
                <Icon name={playing ? "pause" : "play"} fill />
                {playing ? "Pause" : "Slideshow"}
              </button>
            </footer>
          )}
        </>
      ) : (
        <div className="obscura-index">
          <h1>{page}</h1>
          {page === "Shortlist" && !saved.length ? (
            <div className="obscura-empty">
              <p>Bookmark a work to keep it here until you reload.</p>
              <button onClick={() => navigate("Index")}>
                Browse all works <Icon name="right" />
              </button>
            </div>
          ) : (
            <div className="obscura-grid">
              {works.map((item, id) =>
                page === "Index" || saved.includes(id) ? (
                  <article key={id}>
                    <button
                      onClick={() => {
                        select(id);
                        navigate("Gallery");
                        open();
                      }}
                    >
                      <Print id={id} source={prints[id]} />
                      <strong>{item.name}</strong>
                      <p>
                        {item.place} · {item.year}
                      </p>
                    </button>
                    {bookmark(id)}
                  </article>
                ) : null,
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
