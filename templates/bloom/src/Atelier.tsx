import React, { useEffect, useRef, useState } from "react";
import Flower from "./Flower";
import Specimen, { Emblem } from "./Specimen";

const layers = [
  {
    name: "Top",
    role: "The first impression, bright and fleeting.",
    notes: [
      ["Bergamot", "a spark of green citrus"],
      ["Mandarin", "a twist of sweet orange peel"],
      ["Pink pepper", "a flash of rosy spice"],
    ],
  },
  {
    name: "Heart",
    role: "The floral centre that emerges as the top fades.",
    notes: [
      ["Peony", "Dewy peony petals"],
      ["Iris", "Powdery iris blooms"],
      ["Marigold", "Golden marigold flowers"],
    ],
  },
  {
    name: "Base",
    role: "The lingering scent left on the skin.",
    notes: [
      ["Sandalwood", "warm sandalwood"],
      ["Amber", "honeyed amber"],
      ["White musk", "soft white musk"],
    ],
  },
];
const accents = ["Velvet", "Gilded", "Silken"];
const icons = {
  guide: "M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21",
  pause: "M9 5V19M15 5V19",
  play: "M7 4L19 12L7 20Z",
  close: "M5 5L19 19M19 5L5 19",
  shuffle:
    "M2 6H5C11 6 13 18 18 18H22M18 14L22 18L18 22M2 18H5Q7 18 9 15M15 8Q17 6 18 6H22M18 2L22 6L18 10",
  next: "M5 9L12 16L19 9",
  arrow: "M3 12H21M14 5L21 12L14 19",
  check: "M4 12L9 17L20 6",
  undo: "M4 11A8 8 0 1 1 6 18M4 4V11H11",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  );
}

type Panel = "guide" | "formula" | number;

export default function Atelier() {
  const [mix, setMix] = useState([0, 0, 0]);
  const [previous, setPrevious] = useState<number[]>();
  const [paused, setPaused] = useState(
    () =>
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  );
  const [panel, setPanel] = useState<Panel | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    function change() {
      setPaused(!!media?.matches);
    }
    media?.addEventListener?.("change", change);
    return () => media?.removeEventListener?.("change", change);
  }, []);
  const [top, heart, base] = mix;
  const notes = layers.map((layer, i) => layer.notes[mix[i]]);
  const number = String(1 + top + 3 * heart + 9 * base).padStart(2, "0");
  const title = accents[base] + " " + notes[1][0];
  const copy =
    notes[1][1] + " with " + notes[0][1] + ", resting on " + notes[2][1] + ".";
  React.useLayoutEffect(() => {
    const element = dialog.current;
    if (panel === null || !element) return;
    if (!element.open) element.showModal();
    element.scrollTop = 0;
    element.querySelector("h2")?.focus();
  }, [panel]);
  function blend(next: number[]) {
    if (mix.some((v, i) => next[i] !== v)) {
      setPrevious(mix);
      setMix(next);
    }
    if (dialog.current?.open) dialog.current.close();
  }
  return (
    <div className="bloom-page" data-long={heart === 2} data-paused={paused}>
      <header className="bloom-header">
        <div className="bloom-brand">
          <Emblem />
          Bloom<span className="bloom-label">Botanical perfumery</span>
        </div>
        <div className="bloom-tools">
          <button onClick={() => setPanel("guide")}>
            <Icon name="guide" />
            Note guide
          </button>
          <button
            className="bloom-circle"
            aria-label={paused ? "Play animation" : "Pause animation"}
            onClick={() => setPaused(!paused)}
          >
            <Icon name={paused ? "play" : "pause"} />
          </button>
        </div>
      </header>
      <main className="bloom-main">
        <Flower paused={paused} top={top} heart={heart} base={base} />
        <div className="bloom-intro">
          <div aria-live="polite" aria-atomic="true">
            <div className="bloom-label bloom-edition">
              Eau de parfum <span /> N° {number}
            </div>
            <h1>
              {accents[base]} <em>{notes[1][0]}</em>
            </h1>
            <p>{copy}</p>
          </div>
          <button className="bloom-cta" onClick={() => setPanel("formula")}>
            View formula
            <Icon name="arrow" />
          </button>
        </div>
      </main>
      <section aria-label="Compose your fragrance" className="bloom-tray">
        {notes.map(([name], i) => (
          <button
            key={i}
            className="bloom-note"
            aria-haspopup="dialog"
            onClick={() => setPanel(i)}
          >
            <Specimen name={name} />
            <span>
              <span className="bloom-label">{layers[i].name} note</span>
              {name}
            </span>
            <span className="bloom-circle">
              <Icon name="next" />
            </span>
          </button>
        ))}
        <div className="bloom-actions">
          <button
            onClick={() =>
              blend(mix.map((n) => (n + 1 + Math.floor(Math.random() * 2)) % 3))
            }
          >
            <Icon name="shuffle" />
            Surprise me
          </button>
          {previous && (
            <button
              aria-label="Undo last change"
              onClick={() => {
                setMix(previous);
                setPrevious(undefined);
              }}
            >
              <Icon name="undo" />
            </button>
          )}
        </div>
      </section>
      <dialog
        className="bloom-dialog"
        ref={dialog}
        onClose={() => setPanel(null)}
        aria-label={
          typeof panel === "number"
            ? layers[panel].name + " note"
            : panel === "guide"
              ? "Note guide"
              : "Your formula"
        }
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        {panel !== null && (
          <div className="bloom-paper">
            <button
              className="bloom-close bloom-circle"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="close" />
            </button>
            <div className="bloom-label">
              Bloom &nbsp; / &nbsp;{" "}
              {panel === "formula"
                ? "Formula N° " + number
                : "Botanical perfumery"}
            </div>
            <h2 tabIndex={-1}>
              {typeof panel === "number"
                ? layers[panel].name + " note"
                : panel === "guide"
                  ? "Note guide"
                  : title}
            </h2>
            <p>
              {typeof panel === "number"
                ? layers[panel].role
                : panel === "guide"
                  ? "Choose one note from each layer to compose your fragrance."
                  : "A twelve-drop accord"}
            </p>
            {typeof panel === "number"
              ? layers[panel].notes.map(([name, detail], i) => (
                  <button
                    className="bloom-row"
                    key={name}
                    aria-pressed={mix[panel] === i}
                    onClick={() =>
                      blend(mix.map((n, j) => (j === panel ? i : n)))
                    }
                  >
                    <Specimen name={name} />
                    <span>
                      {name}
                      <small>{detail}</small>
                    </span>
                    {mix[panel] === i && <Icon name="check" />}
                  </button>
                ))
              : layers.map((layer, i) => (
                  <button
                    className="bloom-row"
                    key={i}
                    onClick={() => setPanel(i)}
                  >
                    <Specimen name={notes[i][0]} />
                    <span>
                      {panel === "guide" ? layer.name + " note" : notes[i][0]}
                      <small>
                        {panel === "guide"
                          ? layer.role
                          : layer.name + " · " + [3, 6, 3][i] + " drops"}
                      </small>
                    </span>
                    <Icon name="arrow" />
                  </button>
                ))}
          </div>
        )}
      </dialog>
    </div>
  );
}
