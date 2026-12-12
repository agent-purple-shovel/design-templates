import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  Pause,
  Play,
  Plus,
  X,
} from "lucide-react";
import Drawing from "./Drawing";
import Plan, { floors } from "./Plan";
import "./strata.css";

function Brand() {
  return (
    <div className="strata-logo">
      <svg viewBox="0 0 40 36" aria-hidden="true">
        {[0, 8, 16].map((i) => (
          <path
            key={i}
            transform={`translate(0 ${i})`}
            d="M0 10 20 0 40 10 20 20Z"
            stroke="var(--strata-paper)"
            fill="currentColor"
            strokeWidth="1.5"
          />
        ))}
      </svg>
      Strata
    </div>
  );
}
function useModel() {
  const scroll = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const direction = useRef(1);
  const expectedScroll = useRef<number | null>(null);
  const [amount, setAmount] = useState(0);
  const [playing, play] = useState(false);
  const [reduced, reduce] = useState(false);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    function change() {
      reduce(!!media?.matches || !window.requestAnimationFrame);
      play(false);
    }
    change();
    media?.addEventListener?.("change", change);
    return () => media?.removeEventListener?.("change", change);
  }, []);
  function update(value: number) {
    position.current = value;
    if (value === 0) direction.current = 1;
    if (value === 100) direction.current = -1;
    setAmount(value);
  }
  function set(value: number) {
    const el = scroll.current;
    if (el) el.scrollTop = (value / 100) * (el.scrollHeight - el.clientHeight);
    expectedScroll.current = el?.scrollTop ?? null;
    update(value);
  }
  function manual(value: number) {
    play(false);
    set(value);
  }
  function sync() {
    const el = scroll.current;
    if (!el || el.scrollHeight <= el.clientHeight || playing) return;
    if (el.scrollTop === expectedScroll.current) return;
    expectedScroll.current = null;
    const p = Math.max(
      0,
      Math.min(
        100,
        Math.round((100 * el.scrollTop) / (el.scrollHeight - el.clientHeight)),
      ),
    );
    update(reduced ? Math.round(p / 100) * 100 : p);
  }
  useEffect(() => {
    if (!playing) return;
    let id: number;
    let start: number | undefined;
    const from = position.current,
      sign = direction.current;
    function animate(now: number) {
      start ??= now;
      const p = Math.round(from + (sign * (now - start)) / 38);
      set(Math.min(100, Math.max(p, 0)));
      if (sign === 1 ? p >= 100 : p <= 0) play(false);
      else id = window.requestAnimationFrame(animate);
    }
    id = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(id);
  }, [playing]);
  return { scroll, amount, playing, play, reduced, manual, sync };
}
export default function App() {
  const { scroll, amount, playing, play, reduced, manual, sync } = useModel();
  const [view, show] = useState<number | string>("model");
  const heading = useRef<HTMLHeadingElement>(null);
  const returnTo = useRef<HTMLButtonElement | null>(null);
  const model = view === "model";
  const floor = typeof view === "number" ? floors[view] : null;
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  function open(next: number | string, trigger: HTMLButtonElement | null) {
    play(false);
    if (model) returnTo.current = trigger;
    show(next);
  }
  useEffect(() => {
    if (!model) heading.current?.focus({ preventScroll: true });
    else returnTo.current?.focus({ preventScroll: true });
  }, [view, model]);
  function close() {
    show("model");
  }
  const stop = () => play(false);
  return (
    <div
      className="strata-root"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          stop();
          close();
        }
      }}
    >
      <header className="strata-head">
        <Brand />
        <span className="strata-office">Office for Architecture</span>
        <nav aria-label="Information">
          {["Project notes", "Practice"].map((item) => (
            <button
              key={item}
              aria-expanded={view === item}
              onClick={(e) =>
                view === item ? close() : open(item, e.currentTarget)
              }
            >
              {item}
              {view === item ? <X size={16} /> : <ArrowUpRight size={16} />}
            </button>
          ))}
        </nav>
      </header>
      <div
        ref={scroll}
        className="strata-scroll"
        data-model={model}
        onScroll={sync}
        onWheel={stop}
        onTouchStart={stop}
        onKeyDown={(e) => {
          if (!model || e.target !== e.currentTarget) return;
          const next: Record<string, number> = {
            ArrowDown: reduced ? 100 : amount + 10,
            ArrowUp: reduced ? 0 : amount - 10,
            Home: 0,
            End: 100,
            PageDown: 100,
            PageUp: 0,
          };
          if (Object.hasOwn(next, e.key)) {
            e.preventDefault();
            manual(Math.max(0, Math.min(100, next[e.key])));
          }
        }}
        tabIndex={model ? 0 : -1}
        role="region"
        aria-label="Building study"
      >
        <main className="strata-sheet">
          {model ? (
            <Drawing
              amount={amount}
              onPick={(i) => open(i, buttons.current[i])}
            />
          ) : (
            <article className="strata-inspect" key={view}>
              <button onClick={close}>
                <ArrowLeft size={17} />
                Back to model
              </button>
              <h2 tabIndex={-1} ref={heading}>
                {floor ? floor.name : view}
              </h2>
              {floor ? (
                <Plan floor={floor} />
              ) : view === "Practice" ? (
                <>
                  <p>
                    Strata is an independent architecture office in Nagano,
                    Japan. We design houses, small public buildings and gardens.
                  </p>
                  <p>
                    Our drawings begin with what is already growing on site. At
                    Canopy House, two mature trees set the width of the living
                    room.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Two concrete decks sit between the trees in Karuizawa. A red
                    steel stair takes the long way up, along the glazed face of
                    the house.
                  </p>
                  <p>
                    Timber fins shade the bedrooms. On the roof, a narrow garden
                    shelters the terrace from the road.
                  </p>
                  <dl>
                    <dt>Programme</dt>
                    <dd>Private residence</dd>
                    <dt>Completion</dt>
                    <dd>2025</dd>
                    <dt>Floor area</dt>
                    <dd>216 m²</dd>
                  </dl>
                </>
              )}
            </article>
          )}
          <div className="strata-info">
            <div className="strata-caption">
              <i /> Project 04
            </div>
            <h1>
              Canopy <br />
              House<span>.</span>
            </h1>
            <p>
              Karuizawa, Japan <span>/</span> 2025
            </p>
          </div>
          <section className="strata-index" aria-label="Floor plans">
            <div className="strata-caption">Floor plans</div>
            {[2, 1, 0].map((i) => (
              <button
                key={i}
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                onClick={(e) =>
                  view === i ? close() : open(i, e.currentTarget)
                }
                aria-pressed={view === i}
              >
                <svg viewBox="0 0 36 34" aria-hidden="true">
                  {[0, 1, 2].map((j) => (
                    <path
                      key={j}
                      d="M1 9 18 1 35 9 18 17Z"
                      transform={`translate(0 ${(2 - j) * 7})`}
                      stroke={i === j ? "var(--strata-red)" : "currentColor"}
                      fill={
                        i === j ? "var(--strata-red)" : "var(--strata-paper)"
                      }
                    />
                  ))}
                </svg>
                {floors[i].name}
                {view === i ? <X size={15} /> : <Plus size={15} />}
              </button>
            ))}
          </section>
          {model && (
            <div className="strata-figure">
              Fig. 01 &nbsp; / &nbsp; Axonometric
            </div>
          )}
        </main>
        <div className="strata-travel" aria-hidden="true" />
      </div>
      <footer className="strata-foot">
        {model ? (
          <>
            <button
              className="strata-hint"
              onClick={() => manual(amount === 100 ? 0 : 100)}
            >
              <ArrowDown
                size={18}
                style={{ transform: amount === 100 ? "rotate(180deg)" : "" }}
              />
              {amount === 100 ? "Scroll to assemble" : "Scroll to explode"}
            </button>
            <div className="strata-track">
              <button aria-pressed={amount === 0} onClick={() => manual(0)}>
                Assembled
              </button>
              <input
                type="range"
                aria-label="Layer separation"
                min="0"
                max="100"
                value={amount}
                onChange={(e) => manual(e.target.valueAsNumber)}
              />
              <button aria-pressed={amount === 100} onClick={() => manual(100)}>
                Exploded
              </button>
            </div>
            {!reduced && (
              <button
                className="strata-play"
                aria-label={playing ? "Pause animation" : "Play animation"}
                onClick={() => play(!playing)}
              >
                {playing ? (
                  <Pause size={15} fill="currentColor" />
                ) : (
                  <Play size={15} fill="currentColor" />
                )}
              </button>
            )}
          </>
        ) : (
          <button onClick={close}>
            <ArrowLeft size={17} />
            Back to model
          </button>
        )}
        <div className="strata-scale" aria-label="North east bearing">
          <svg
            width="42"
            height="42"
            viewBox="-22 -22 44 44"
            aria-hidden="true"
          >
            <circle
              r="16"
              fill="none"
              stroke="currentColor"
              strokeWidth=".75"
            />
            <path d="M-15 7L18 -8 2 4 0 0Z" fill="currentColor" />
            <path
              d="M-15 7L18 -8 -2 -4 0 0Z"
              stroke="currentColor"
              fill="none"
            />
          </svg>
          N
        </div>
      </footer>
    </div>
  );
}
