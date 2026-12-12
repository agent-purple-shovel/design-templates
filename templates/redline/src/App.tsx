import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Camera, Pause, Play, RotateCcw, X } from "lucide-react";
import { Scene } from "./Scene";
import {
  duration,
  frame,
  lengthMetres,
  locationAt,
  names,
  outline,
  reference,
  splits,
  stamp,
  views,
} from "./lap";
import "./style.css";

function Title() {
  return (
    <h1 aria-label="Redline">
      <svg viewBox="0 0 666 128" aria-hidden="true">
        <g
          transform="translate(28 2) skewX(-12)"
          fill="currentColor"
          fillRule="evenodd"
        >
          <path d="M0 0H77L94 16V52L79 65 91 78V124H57V81L52 77H34V124H0ZM34 26V52H57L60 49V29L57 26Z" />
          <path
            id="redline-e"
            d="M102 0H187V27H136V48H181V74H136V97H187V124H102Z"
          />
          <path d="M195 0H268L288 20V104L268 124H195ZM229 27V97H247L254 90V34L247 27Z" />
          <path d="M297 0H331V96H377V124H297ZM385 0H419V124H385ZM428 0H462L494 66V0H525V124H491L459 59V124H428Z" />
          <use href="#redline-e" x="432" />
        </g>
      </svg>
    </h1>
  );
}
function delta(value: number) {
  return (value < 0 ? "−" : "+") + Math.abs(value).toFixed(3);
}
function Comparison({
  close,
  jump,
}: {
  close: () => void;
  jump: (s: number) => void;
}) {
  const total = reference.reduce((a, b) => a + b);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const panel = dialog.current;
    panel?.showModal?.();
    return () => panel?.close?.();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="redline-compare"
      className="redline-dialog"
      open={typeof window.HTMLDialogElement?.prototype.showModal !== "function"}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div>
        <header>
          <span>KURO PASS / GT 06</span>
          <button aria-label="Close comparison" onClick={close}>
            <X />
          </button>
        </header>
        <h2 id="redline-compare">Sector comparison</h2>
        <p>Lap 06 against lap 05. Select a sector to cue the replay.</p>
        <table>
          <thead>
            <tr>
              <th>Sector</th>
              <th>Lap 06</th>
              <th>Lap 05</th>
              <th>Delta</th>
            </tr>
          </thead>
          <tbody>
            {names.map((name, i) => {
              const time = splits[i + 1] - splits[i];
              return (
                <tr key={name}>
                  <th>
                    <button onClick={() => jump(i)}>
                      S{i + 1} <ArrowUpRight size={15} />
                    </button>
                  </th>
                  <td>{time.toFixed(3)}</td>
                  <td>{reference[i].toFixed(3)}</td>
                  <td>{delta(time - reference[i])}</td>
                </tr>
              );
            })}
            <tr>
              <th>Total (s)</th>
              <td>{duration.toFixed(3)}</td>
              <td>{total.toFixed(3)}</td>
              <td>{delta(duration - total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </dialog>
  );
}
const opening = frame(0, 1);
function reduced() {
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  );
}
export default function App() {
  const [time, setTime] = useState(0);
  const [view, setView] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [compare, setCompare] = useState(false);
  const [still, setStill] = useState(reduced);
  const shot = frame(time, still ? 1 : view);
  const [x, y] = locationAt(shot.metres);
  const running = playing && time < duration;
  useEffect(() => {
    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const change = () => {
      setStill(reduced());
      setPlaying(false);
    };
    query?.addEventListener?.("change", change);
    return () => query?.removeEventListener?.("change", change);
  }, []);
  useEffect(() => {
    if (!running) return;
    let id: number;
    let previous: number | undefined;
    function tick(now: number) {
      const elapsed = previous === undefined ? 0 : (now - previous) / 1000;
      previous = now;
      setTime((t) => Math.min(duration, t + elapsed));
      id = window.requestAnimationFrame(tick);
    }
    function hide() {
      if (document.hidden) setPlaying(false);
    }
    document.addEventListener("visibilitychange", hide);
    id = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(id);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [running]);
  function seek(value: number) {
    setPlaying(false);
    setTime(value);
  }
  function cue(i: number) {
    seek(splits[i]);
    setCompare(false);
  }
  return (
    <main
      className={`redline-root ${running && !still ? "redline-running" : ""}`}
    >
      <section className="redline-stage" aria-label="Kuro Pass lap replay">
        <Scene shot={still ? opening : shot} motion={!still} />
        <header className="redline-nav">
          <div className="redline-brand">
            <svg viewBox="0 0 60 31" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 31 16 0H29L13 31ZM17 31 33 0H46L30 31ZM34 31 50 0H60L47 31Z"
              />
            </svg>
            VECTOR
          </div>
          <div>
            {!still && (
              <button
                aria-label={`Change camera, current view ${views[view]}`}
                onClick={() => setView((v) => (v + 1) % views.length)}
              >
                <Camera size={17} />
                <span aria-live="polite">{views[view]}</span>
              </button>
            )}
            <button
              onClick={() => {
                setPlaying(false);
                setCompare(true);
              }}
            >
              Compare<span> sectors</span>
              <ArrowUpRight size={17} />
            </button>
          </div>
        </header>
        <div className="redline-title">
          <div>
            <i />
            Time attack <b>/</b> Lap 06
          </div>
          <Title />
          <p>
            Kuro Pass Circuit <b>/</b> Japan
          </p>
        </div>
        <div className="redline-data">
          <div>
            <div className="redline-speed">
              <strong>{shot.speed}</strong> KM/H <em>{shot.gear}</em> GEAR
            </div>
            <div className="redline-revs" aria-hidden="true">
              {Array.from({ length: 34 }, (_, i) => (
                <i
                  key={i}
                  style={{ opacity: i < shot.speed / 10 + 2 ? 1 : 0.24 }}
                />
              ))}
            </div>
          </div>
          <div className="redline-map">
            <svg viewBox="-3 0 193 74" aria-label="Circuit position" role="img">
              <polyline
                points={outline}
                stroke="currentColor"
                fill="none"
                strokeWidth="4"
              />
              <circle
                cx={x}
                cy={y}
                r="7"
                fill="#ff3f17"
                stroke="#fff"
                strokeWidth="2"
              />
            </svg>
            <div>
              S{shot.sector + 1} <b>/</b> {names[shot.sector]}
            </div>
          </div>
        </div>
      </section>
      <footer className="redline-controls">
        <div className="redline-playback">
          <button
            className="redline-play"
            aria-label={
              running ? "Pause" : time === duration ? "Replay lap" : "Play lap"
            }
            onClick={() => {
              if (time === duration) setTime(0);
              setPlaying(!running);
            }}
          >
            {running ? (
              <Pause fill="currentColor" />
            ) : (
              <Play fill="currentColor" />
            )}
          </button>
          <button aria-label="Reset lap" onClick={() => seek(0)}>
            <RotateCcw size={20} />
          </button>
          <div className="redline-clock">
            {stamp(time)}
            <small> / {stamp(duration)}</small>
          </div>
        </div>
        <div className="redline-strip">
          <div className="redline-slider">
            <div style={{ width: `${(time / duration) * 100}%` }} />
            <input
              type="range"
              min={0}
              max={duration}
              step=".01"
              aria-label="Lap time"
              aria-valuetext={stamp(time)}
              value={time}
              onInput={(e) => seek(e.currentTarget.valueAsNumber)}
            />
          </div>
          <div className="redline-sectors">
            {names.map((name, i) => (
              <button
                key={name}
                aria-label={`Cue sector ${i + 1}, ${name}`}
                aria-current={shot.sector === i}
                style={{
                  width: `${((splits[i + 1] - splits[i]) / duration) * 100}%`,
                }}
                onClick={() => cue(i)}
              >
                S{i + 1}
                <span>{(splits[i + 1] - splits[i]).toFixed(3)}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="redline-distance">
          {(shot.metres / 1000).toFixed(2)} / {(lengthMetres / 1000).toFixed(2)}{" "}
          KM
        </div>
      </footer>
      {compare && <Comparison close={() => setCompare(false)} jump={cue} />}
    </main>
  );
}
