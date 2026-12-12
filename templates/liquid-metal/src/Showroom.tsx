import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  X,
  Columns2,
} from "lucide-react";
import { Speaker } from "./Speaker";

const finishes = [
  { name: "Chrome", colour: [1, 1, 1] },
  { name: "Champagne", colour: [1.1, 0.85, 0.61] },
  { name: "Graphite", colour: [0.36, 0.38, 0.42] },
];
const start = 326;
function wrap(degrees: number) {
  return ((Math.round(degrees) % 360) + 360) % 360;
}
export function Showroom() {
  const [angle, turn] = useState(start);
  const [finish, select] = useState(0);
  const [pinned, pin] = useState<number | null>(null);
  const [paused, pause] = useState(
    () =>
      typeof window === "undefined" ||
      (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true),
  );
  const light = useRef([0, 0]);
  const drag = useRef<{ x: number; angle: number; id: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const comparing = pinned !== null;
  const left = finishes[pinned ?? finish];
  const right = finishes[finish];
  useEffect(() => {
    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const reduce = () => {
      if (query.matches) pause(true);
    };
    query?.addEventListener("change", reduce);
    return () => query?.removeEventListener("change", reduce);
  }, []);
  function compare() {
    if (comparing) {
      pin(null);
      return;
    }
    pin(finish);
    select((finish + 1) % finishes.length);
  }
  function step(delta: number) {
    turn((a) => wrap(a + delta));
  }
  return (
    <main
      className="liquid-metal"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        light.current = [
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          1 - ((e.clientY - rect.top) / rect.height) * 2,
        ];
      }}
      onPointerLeave={() => {
        light.current = [0, 0];
      }}
    >
      <header>
        <div className="liquid-metal-brand">
          <svg width="42" height="40" viewBox="0 0 42 40" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <ellipse
                key={i}
                cx={10 + 5.5 * i}
                cy="20"
                rx="6.2"
                ry="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                transform="rotate(17 21 20)"
              />
            ))}
          </svg>
          Orra
        </div>
        <nav>
          <button onClick={() => dialog.current?.showModal()}>
            Specifications <ArrowUpRight size={17} />
          </button>
          <button
            className="liquid-metal-round"
            onClick={() => pause(!paused)}
            aria-label={paused ? "Play liquid motion" : "Pause liquid motion"}
          >
            {paused ? (
              <Play size={15} fill="currentColor" />
            ) : (
              <Pause size={15} fill="currentColor" />
            )}
          </button>
        </nav>
      </header>
      <section className="liquid-metal-intro">
        <div className="liquid-metal-label">
          <i /> Wireless speaker
        </div>
        <h1>
          Sona<sup>01</sup>
        </h1>
        <p>
          Room-filling sound in a seamless
          <br /> liquid-metal shell.
        </p>
      </section>
      <div className="liquid-metal-stage">
        <div
          role="slider"
          aria-label="Speaker rotation"
          aria-valuemin={0}
          aria-valuemax={359}
          aria-valuenow={angle}
          aria-valuetext={angle + " degrees"}
          tabIndex={0}
          className="liquid-metal-orb"
          onKeyDown={(e) => {
            const steps: Record<string, number> = {
              ArrowLeft: -5,
              ArrowDown: -5,
              ArrowRight: 5,
              ArrowUp: 5,
              PageUp: 30,
              PageDown: -30,
            };
            if (e.key === "Home") turn(0);
            else if (e.key === "End") turn(359);
            else if (Object.hasOwn(steps, e.key)) step(steps[e.key]);
            else return;
            e.preventDefault();
          }}
          onPointerDown={(e) => {
            if (e.button !== 0 || drag.current) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, angle, id: e.pointerId };
          }}
          onPointerMove={(e) => {
            const origin = drag.current;
            if (origin && origin.id === e.pointerId)
              turn(
                wrap(
                  origin.angle +
                    ((e.clientX - origin.x) * 300) /
                      e.currentTarget.clientWidth,
                ),
              );
          }}
          onLostPointerCapture={(e) => {
            if (drag.current?.id === e.pointerId) drag.current = null;
          }}
        >
          <Speaker
            angle={angle}
            left={left.colour}
            right={right.colour}
            light={light}
            paused={paused}
          />
          {comparing && <span className="liquid-metal-divider" />}
        </div>
      </div>
      <div className="liquid-metal-finishes">
        <div className="liquid-metal-label" aria-live="polite">
          {comparing
            ? left.name + " / " + right.name
            : "Finish — " + right.name}
        </div>
        <div className="liquid-metal-options">
          {finishes.map((item, i) => (
            <button
              key={item.name}
              aria-label={item.name}
              disabled={i === pinned}
              aria-pressed={i === finish}
              onClick={() => select(i)}
            >
              <span />
            </button>
          ))}
          <button
            className="liquid-metal-compare"
            aria-pressed={comparing}
            onClick={compare}
          >
            {comparing ? <X size={16} /> : <Columns2 size={16} />}
            {comparing ? "Done" : "Compare"}
          </button>
        </div>
      </div>
      <div className="liquid-metal-rotate">
        <button
          className="liquid-metal-round"
          aria-label="Rotate left"
          onClick={() => step(-15)}
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <div
            className="liquid-metal-scale"
            style={{ backgroundPositionX: angle + "px" }}
          />
          <span>Drag to rotate</span>
        </div>
        <button
          className="liquid-metal-round"
          aria-label="Rotate right"
          onClick={() => step(15)}
        >
          <ArrowRight size={18} />
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-label="Speaker specifications"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <article>
          <button
            className="liquid-metal-round"
            aria-label="Close specifications"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
          <div className="liquid-metal-label">
            <i />
            Specifications
          </div>
          <h2>Sona 01</h2>
          <dl>
            {[
              ["Driver", "130 mm coaxial"],
              ["Amplifier", "120 W Class D"],
              ["Frequency range", "38 Hz – 22 kHz"],
              ["Connection", "Wi-Fi / Bluetooth 5.3"],
              ["Diameter", "290 mm"],
              ["Weight", "5.6 kg"],
              ["Finish", right.name],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </article>
      </dialog>
    </main>
  );
}
