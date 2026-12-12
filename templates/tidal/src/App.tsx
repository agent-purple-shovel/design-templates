import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Pause,
  Play,
  Plus,
  X,
  ArrowRight,
} from "lucide-react";
import { Ocean } from "./Ocean";
import { Specimen } from "./Specimen";
import "./tidal.css";

const stops = [
  {
    depth: 12,
    zone: "Sunlight",
    title: "Beneath",
    accent: "the surface",
    species: "Whale shark",
    latin: "Rhincodon typus",
    story: "A busy crossing",
    note: "A whale shark cruises just below the surface, filtering tiny plankton through its gills. The pale spots behind each gill form a pattern researchers can use to recognise the same shark on a later dive.",
    action:
      "A feeding ground can double as a shipping lane. Mapping repeated sightings helps coastal communities choose where to slow boats and give feeding sharks space.",
  },
  {
    depth: 500,
    zone: "Twilight",
    title: "The last",
    accent: "of the light",
    species: "Comb jelly",
    latin: "Ctenophora",
    story: "A journey after dark",
    note: "Look for a ripple of colour running along the jelly’s sides. Rows of tiny beating hairs propel it through the water, scattering a passing dive light into a travelling rainbow.",
    action:
      "Each night, swarms of small animals rise to feed. Before opening new fisheries here, scientists need to understand which predators depend on these travellers.",
  },
  {
    depth: 1500,
    zone: "Midnight",
    title: "A living",
    accent: "lantern",
    species: "Deep-sea anglerfish",
    latin: "Ceratioidei",
    story: "A light in the dark",
    note: "A female anglerfish holds a glowing lure just beyond her teeth. The light comes from bacteria living inside the lure. A curious fish need only come a little closer.",
    action:
      "A bright survey lamp can change how animals behave. Low-light cameras help a research crew watch a hunt without flooding the scene with light.",
  },
  {
    depth: 4500,
    zone: "Abyssal",
    title: "Into",
    accent: "the abyss",
    species: "Dumbo octopus",
    latin: "Grimpoteuthis",
    story: "A nursery on stone",
    note: "A pair of ear-like fins carries this octopus above the seabed. A web joins its arms like an umbrella, opening wide as it settles over small prey.",
    action:
      "Some deep-sea octopuses attach eggs to sponges anchored on hard rock. Mapping these nurseries before disturbing the seabed can help keep a whole generation in place.",
  },
];
const last = stops.length - 1;
const metres = (depth: number) => depth.toLocaleString("en-AU") + " m";

function Mark() {
  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 44 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="22" cy="22" r="20" />
      {[0, 6, 12].map((d) => (
        <path
          key={d}
          d="M 3 17 Q 12 9 22 16 T41 15"
          transform={"translate(0 " + d + ")"}
        />
      ))}
    </svg>
  );
}

export default function App() {
  const scroll = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const [position, setPosition] = useState(0);
  const [paused, setPaused] = useState(
    () =>
      typeof window === "undefined" ||
      !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  const [panel, setPanel] = useState<number | null>(null);
  const open = panel !== null;
  const page = Math.round(position);
  const current = stops[page];
  const field = panel !== null && panel >= 0 ? stops[panel] : null;
  const start = Math.floor(position);
  const depth = Math.round(
    stops[start].depth +
      (stops[Math.min(start + 1, last)].depth - stops[start].depth) *
        (position - start),
  );
  function go(index: number) {
    const el = scroll.current;
    if (!el) return;
    const next = Math.max(0, Math.min(last, index));
    if (el.contains(document.activeElement)) el.focus({ preventScroll: true });
    const top = next * el.clientHeight;
    if (el.scrollTo && el.clientHeight)
      el.scrollTo({ top, behavior: paused ? "instant" : "smooth" });
    else {
      el.scrollTop = top;

      setPosition(next);
    }
  }
  useEffect(() => {
    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const reduce = () => {
      if (query?.matches) setPaused(true);
    };
    query?.addEventListener?.("change", reduce);
    return () => query?.removeEventListener?.("change", reduce);
  }, []);
  useEffect(() => {
    const el = dialog.current;
    if (!el || panel === null) return;
    if (!el.open) el.showModal();
    el.scrollTop = 0;
    el.querySelector("button")?.focus();
  }, [panel]);
  return (
    <main
      className="tidal-root"
      aria-label="Tidal ocean expedition"
      onKeyDown={(event) => {
        if (open || event.altKey || event.metaKey || event.ctrlKey) return;
        const target: Record<string, number> = {
          ArrowDown: page + 1,
          PageDown: page + 1,
          ArrowUp: page - 1,
          PageUp: page - 1,
          Home: 0,
          End: last,
        };
        if (Object.hasOwn(target, event.key)) {
          event.preventDefault();
          go(target[event.key]);
        }
      }}
    >
      <Ocean position={position} paused={paused || open} />
      <header className="tidal-header">
        <button
          className="tidal-brand"
          onClick={() => go(0)}
          aria-label="Tidal, return to surface"
        >
          <Mark />
          Tidal
        </button>
        <button className="tidal-guide" onClick={() => setPanel(-1)}>
          <BookOpen size={19} />
          Field guide
        </button>
        <button
          className="tidal-round"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play animation" : "Pause animation"}
        >
          {paused ? (
            <Play size={15} fill="currentColor" />
          ) : (
            <Pause size={15} fill="currentColor" />
          )}
        </button>
      </header>
      <div
        className="tidal-scroll"
        ref={scroll}
        tabIndex={0}
        aria-label="Dive with scroll or arrow keys"
        onScroll={(e) => {
          const el = e.currentTarget;
          if (!el.clientHeight) return;
          const p = Math.max(0, Math.min(last, el.scrollTop / el.clientHeight));
          setPosition(p);
        }}
      >
        {stops.map((stop, i) => (
          <section
            key={stop.zone}
            className="tidal-scene"
            inert={page !== i}
            aria-label={stop.zone + " zone"}
          >
            <div className="tidal-animal">
              <Specimen index={i} paused={paused || open || page !== i} />
            </div>
            <div className="tidal-copy">
              <div className="tidal-label">
                <span />
                {i === 0
                  ? "An ocean expedition"
                  : stop.zone + " zone • " + metres(stop.depth)}
              </div>
              <h1>
                {stop.title}
                <br />
                <em>{stop.accent}</em>
              </h1>
              <button
                className="tidal-action"
                onClick={() => {
                  go(i === last ? 0 : i + 1);
                }}
              >
                {i === last
                  ? "Return to surface"
                  : i === 0
                    ? "Begin descent"
                    : "Dive deeper"}
                {i === last ? <ArrowUp /> : <ArrowDown />}
              </button>
            </div>
            <button
              className="tidal-tag"
              onClick={() => setPanel(i)}
              aria-label={"Read about " + stop.species}
            >
              <span>
                <Plus size={18} />
              </span>
              {stop.species}
            </button>
          </section>
        ))}
      </div>
      <nav aria-label="Dive stops" className="tidal-rail">
        {stops.map((s, i) => (
          <button
            key={s.zone}
            aria-current={page === i ? "step" : undefined}
            aria-label={s.zone + " zone, " + metres(s.depth)}
            onClick={() => go(i)}
          >
            <span>
              {s.zone} · {metres(s.depth)}
            </span>
          </button>
        ))}
      </nav>
      <footer className="tidal-foot">
        <div className="tidal-depth">
          <svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true">
            {[5, 11, 17].map((y) => (
              <path
                key={y}
                d={"M1 " + y + " q 3.5 -4 7 0 t7 0 t7 0 t7 0"}
                stroke="currentColor"
                fill="none"
                strokeWidth="1.5"
              />
            ))}
          </svg>
          {metres(depth)}
        </div>
        <span aria-live="polite">{current.zone} zone</span>
        <div className="tidal-count">
          0{page + 1}
          <span />
          04
        </div>
      </footer>
      <dialog
        className="tidal-dialog"
        ref={dialog}
        aria-label="Field guide"
        onClose={() => setPanel(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="tidal-paper">
          <div className="tidal-row">
            <BookOpen size={19} /> Field guide
            <button
              className="tidal-round"
              aria-label="Close guide"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
          </div>
          {field ? (
            <>
              <div className="tidal-plate">
                <Specimen index={panel!} paused />
              </div>
              <div className="tidal-label">
                {field.zone} zone · {metres(field.depth)}
              </div>
              <h2>{field.species}</h2>
              <em>{field.latin}</em>
              <p>{field.note}</p>
              <h3>{field.story}</h3>
              <p>{field.action}</p>
              <button className="tidal-action" onClick={() => setPanel(-1)}>
                All species <ArrowRight />
              </button>
            </>
          ) : (
            <>
              <h2>Life by depth</h2>
              <p>Explore a field note at each stop on the descent.</p>
              {stops.map((s, i) => (
                <button
                  className="tidal-entry"
                  key={s.zone}
                  onClick={() => setPanel(i)}
                >
                  <span>
                    <Specimen index={i} paused />
                  </span>
                  <span>
                    {s.species}
                    <small>
                      {s.zone} · {metres(s.depth)}
                    </small>
                  </span>
                  <ArrowRight size={19} />
                </button>
              ))}
            </>
          )}
        </div>
      </dialog>
    </main>
  );
}
