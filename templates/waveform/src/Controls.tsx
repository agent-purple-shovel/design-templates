import React, { useRef, useState, useEffect } from "react";
import { Check, ChevronDown } from "lucide-react";
import { audible, beats, type Score } from "./score";

type DialProps = {
  label: string;
  value: number;
  change: (n: number, drag?: symbol) => void;
  max?: number;
};
export function Dial({ label, value, change, max = 100 }: DialProps) {
  const start = useRef({ x: 0, y: 0, value: 0, drag: Symbol() });
  return (
    <span
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.querySelector("input")?.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { x: e.clientX, y: e.clientY, value, drag: Symbol() };
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const p = start.current;
        const next = Math.max(
          0,
          Math.min(
            max,
            Math.round(
              p.value + ((p.y - e.clientY + e.clientX - p.x) * max) / 125,
            ),
          ),
        );
        if (next !== value) change(next, p.drag);
      }}
      className="waveform-dial"
      style={{
        background: `conic-gradient(from 220deg,var(--waveform-gold) ${(value / max) * 280}deg,#080b10 0deg 280deg,transparent 280deg)`,
      }}
    >
      <span style={{ transform: `rotate(${(value / max) * 280 - 140}deg)` }} />
      <input
        type="range"
        min="0"
        max={max}
        value={value}
        aria-label={label}
        aria-valuetext={value + "%"}
        title={label + " · Drag up or right to increase"}
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </span>
  );
}

export function Presets({
  index,
  choose,
  dirty,
}: {
  index: number;
  choose: (n: number) => void;
  dirty: boolean;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!panel.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  return (
    <div
      className="waveform-presets"
      ref={panel}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        aria-label={"Load beat, " + beats[index].title}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={"waveform-cover waveform-art" + index} />
        {beats[index].title}
        {dirty ? " *" : ""}
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="waveform-options">
          {beats.map((b, i) => (
            <button
              key={i}
              onClick={() => {
                choose(i);
                setOpen(false);
                button.current?.focus();
              }}
            >
              <span className={"waveform-cover waveform-art" + i} />
              {b.title}
              {i === index && <Check size={14} />}
              <small>{b.tempo} BPM</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Scope({
  score,
  step,
  volume,
}: {
  score: Score;
  step: number;
  volume: number;
}) {
  const bars = React.useMemo(
    () =>
      Array.from({ length: 16 }, (_, j) => {
        const energy = score.tracks.reduce(
          (sum, t, i) =>
            sum +
            (audible(score.tracks, t) && t.steps.includes(j + 1)
              ? t.level * [1, 0.85, 0.32, 0.48, 0.72, 0.42][i]
              : 0),
          0,
        );
        return Array.from({ length: 22 }, (_, k) => {
          const a = Math.min(
            38,
            (Math.min(29, energy * 0.26) *
              Math.exp(-k / 13) *
              (0.62 +
                0.45 * Math.sin(j * 42 + k * 54) +
                0.2 * Math.cos(k * 22 + j)) *
              volume) /
              80,
          );
          return "M" + (22 * j + k) + " " + (40 - a) + "v" + 2 * a;
        }).join("");
      }).join(""),
    [score, volume],
  );
  return (
    <div className="waveform-scope" aria-hidden="true">
      <svg viewBox="0 0 352 80" preserveAspectRatio="none">
        <path d="M0 40H352" />
        <path d={bars} strokeWidth=".78" />
        {step > 0 && (
          <path stroke="white" d={"M" + ((step - 1) * 22 + 0.5) + " 0v80"} />
        )}
      </svg>
    </div>
  );
}

const shapes = [
  "M1 15 Q4 -4 8 12 T15 13 T22 12",
  "M1 12H4L6 5L8 18L10 3L12 21L14 6L16 17L18 8L20 12H23",
  "M2 8L22 12L2 16M12 12V20M5 20H19",
  "M2 9L12 5L22 9ZM2 13H22M12 14V20M6 20H18",
  "M1 12V6H7V18H13V6H19V12H23",
  "M2 17L8 6L12 17L17 6L22 17",
];
export function Voice({ i }: { i: number }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={shapes[i]} />
    </svg>
  );
}
