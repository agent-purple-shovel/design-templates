import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Pause,
  Play,
  RotateCcw,
  X,
  Orbit,
} from "lucide-react";
import Scene from "./Scene";
import "./event-horizon.css";

const chapters = [
  {
    name: "Approach",
    title: ["Event", "Horizon"],
    text: "A journey through bent light to the edge of a black hole.",
    note: "Follow the light of distant stars as you move towards the dark centre. This fictional observatory uses an artistic model of a black hole.",
  },
  {
    name: "Lensing",
    title: ["Bent", "Light"],
    text: "Gravity bends the paths of distant starlight, drawing arcs around the shadow.",
    note: "Look just outside the bright rim. Light from a star behind the black hole can reach you from more than one direction.",
  },
  {
    name: "Accretion",
    title: ["Inner", "Disc"],
    text: "Hot gas spirals inwards. The side moving towards you shines brighter.",
    note: "The two arcs reveal the far side of a single disc. Curved light paths bring it into view above and below the shadow.",
  },
  {
    name: "Shadow",
    title: ["Last", "Light"],
    text: "The shadow dwarfs the horizon. Beyond it, even light cannot escape.",
    note: "The bright rim traces light that turned sharply around the black hole before escaping. The horizon lies deeper in the dark.",
  },
];
const clamp = (n: number, limit: number) =>
  Math.min(limit, Math.max(-limit, n));
export default function App() {
  const [chapter, setChapter] = useState(0);
  const [turn, setTurn] = useState(0),
    [pitch, setPitch] = useState(0);
  const [reduced, setReduced] = useState(
    () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  const [paused, setPaused] = useState(reduced),
    [reading, setReading] = useState(false);
  const guide = useRef<HTMLDialogElement>(null),
    stage = useRef<HTMLElement>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    turn: number;
    pitch: number;
  } | null>(null);
  const current = chapters[chapter],
    last = chapters.length - 1;
  function reset() {
    setTurn(0);
    setPitch(0);
  }
  function visit(index: number) {
    setChapter(Math.min(last, Math.max(0, index)));
    reset();
  }
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    function change() {
      setReduced(!!media?.matches);
      if (media?.matches) setPaused(true);
    }
    media?.addEventListener("change", change);
    return () => media?.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    const node = stage.current!;
    let total = 0,
      previous = -Infinity,
      lockedUntil = -Infinity;
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || e.defaultPrevented || guide.current?.open || !e.deltaY)
        return;
      if (e.timeStamp - previous > 170) {
        total = 0;
        lockedUntil = -Infinity;
      }
      previous = e.timeStamp;
      const delta = e.deltaY * (e.deltaMode ? 40 : 1);
      const locked = e.timeStamp < lockedUntil;
      const active = Number(node.dataset.chapter);
      if (
        !locked &&
        ((active === 0 && delta < 0) || (active === last && delta > 0))
      )
        return;
      e.preventDefault();
      if (locked) return;
      total += delta;
      if (Math.abs(total) >= 32) {
        lockedUntil = e.timeStamp + 550;

        const direction = Math.sign(total);
        total = 0;
        setChapter((n) => Math.max(0, Math.min(last, n + direction)));
        reset();
      }
    }
    node.addEventListener("wheel", wheel, { passive: false });
    return () => node.removeEventListener("wheel", wheel);
  }, [last]);

  return (
    <main
      ref={stage}
      data-chapter={chapter}
      className="event-horizon-root"
      aria-label="Black hole observatory"
      onKeyDown={(e) => {
        if (reading || e.altKey || e.metaKey || e.ctrlKey) return;
        switch (e.key) {
          case "ArrowDown":
          case "PageDown":
            visit(chapter + 1);
            break;
          case "ArrowUp":
          case "PageUp":
            visit(chapter - 1);
            break;
          case "Home":
            visit(0);
            break;
          case "End":
            visit(last);
            break;
          case "ArrowLeft":
          case "ArrowRight": {
            const sign = e.key === "ArrowLeft" ? -1 : 1;
            if (e.shiftKey) setPitch((p) => clamp(p + 0.045 * sign, 0.2));
            else setTurn((t) => clamp(t + 0.105 * sign, 1.3));
            break;
          }
          default:
            return;
        }
        e.preventDefault();
      }}
    >
      <Scene
        camera={{ chapter, turn, pitch, reduced, paused: paused || reading }}
      />
      <div
        className="event-horizon-viewport"
        role="group"
        aria-label="Orbit with the left and right arrows. Hold Shift to tilt. Up and down change chapter."
        tabIndex={0}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            turn,
            pitch,
          };
        }}
        onPointerMove={(e) => {
          const start = drag.current;
          if (!start || start.id !== e.pointerId) return;
          const dx = e.clientX - start.x,
            dy = e.clientY - start.y;
          if (e.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) return;
          setTurn(clamp(start.turn + dx * 0.004, 1.3));
          setPitch(clamp(start.pitch + dy * 0.0014, 0.2));
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onPointerUp={(e) => {
          const start = drag.current;
          if (!start || start.id !== e.pointerId) return;
          const dy = e.clientY - start.y;
          if (
            e.pointerType === "touch" &&
            Math.abs(dy) > Math.max(44, Math.abs(e.clientX - start.x))
          )
            visit(chapter - Math.sign(dy));
          drag.current = null;
        }}
      />
      <header>
        <div className="event-horizon-brand">
          <svg
            width="44"
            height="40"
            viewBox="0 0 44 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <g transform="rotate(-32 22 20)">
              <circle cx="22" cy="20" r="14" />
              <ellipse cx="22" cy="20" rx="23" ry="6" />
              <ellipse cx="22" cy="20" rx="14" ry="9.5" />
              <path d="M0 20h44" />
            </g>
          </svg>
          Umbra
        </div>
        <div className="event-horizon-tools">
          <button
            className="event-horizon-guide"
            onClick={() => {
              guide.current?.showModal();
              setReading(true);
            }}
          >
            <BookOpen size={16} />
            Field guide
          </button>
          <button
            className="event-horizon-circle"
            aria-label={paused ? "Play animation" : "Pause animation"}
            onClick={() => setPaused(!paused)}
          >
            {paused ? (
              <Play size={15} fill="currentColor" />
            ) : (
              <Pause size={15} fill="currentColor" />
            )}
          </button>
        </div>
      </header>
      <section aria-live="polite" aria-atomic="true">
        <div className="event-horizon-kicker">Observation 0{chapter + 1}</div>
        <h1>
          {current.title[0]}
          <br />
          <em>{current.title[1]}</em>
        </h1>
        <p>{current.text}</p>
        <button
          className="event-horizon-descend"
          onClick={() => visit(chapter === last ? 0 : chapter + 1)}
        >
          <span className="event-horizon-circle">
            {chapter === last ? <ArrowUp size={19} /> : <ArrowDown size={19} />}
          </span>
          {chapter === last ? (
            "Return to start"
          ) : (
            <>
              <span className="event-horizon-wheel">Scroll to descend</span>
              <span className="event-horizon-touch">Swipe to descend</span>
            </>
          )}
        </button>
      </section>
      <div className="event-horizon-orbit">
        {turn || pitch ? (
          <button onClick={reset}>
            <RotateCcw size={16} />
            Reset orbit
          </button>
        ) : (
          <span>
            <Orbit size={17} />
            Drag to orbit
          </span>
        )}
      </div>
      <nav aria-label="Observations">
        {chapters.map(({ name }, i) => (
          <button
            key={name}
            aria-current={i === chapter ? "step" : undefined}
            onClick={() => visit(i)}
          >
            <small>0{i + 1}</small>
            {name}
          </button>
        ))}
      </nav>
      <dialog
        ref={guide}
        onClose={() => setReading(false)}
        aria-label="Field guide"
      >
        <button
          className="event-horizon-circle"
          aria-label="Close guide"
          onClick={() => guide.current?.close()}
        >
          <X size={19} />
        </button>
        <div className="event-horizon-kicker">Field guide</div>
        <h2>{current.name}</h2>
        <p>{current.note}</p>
        <p>
          Scroll, swipe vertically or use ↑ ↓ to move between observations. Drag
          sideways or use ← → to orbit. Shift + ← → adjusts the tilt.
        </p>
      </dialog>
    </main>
  );
}
