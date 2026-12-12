import React, { useRef, useState } from "react";
import {
  Play,
  Pause,
  Square,
  Minus,
  Plus,
  Undo2,
  Redo2,
  Dices,
  Trash2,
  SlidersVertical,
  Grid2X2,
  RotateCcw,
} from "lucide-react";
import { createScore, names, audible, type Track, type Score } from "./score";
import { useTransport } from "./sound";
import { Dial, Scope, Presets, Voice } from "./Controls";
import "./waveform.css";

const steps = Array.from({ length: 16 }, (_, i) => i + 1);
const pad = (n: number) => String(n).padStart(2, "0");
export default function App() {
  const [history, setHistory] = useState<Score[]>(() => [createScore(0)]);
  const [cursor, setCursor] = useState(0);
  const lastDrag = useRef<symbol | undefined>(undefined);
  const [bank, setBank] = useState(0);
  const score = history[cursor];
  const { tracks, tempo, swing, index, volume } = score;
  const { playing, step, error, toggle, stop, meters } = useTransport(score);
  const dirty = JSON.stringify(createScore(index)) !== JSON.stringify(score);
  function edit(next: Partial<Score>, drag?: symbol) {
    const replace =
      drag && drag === lastDrag.current && cursor === history.length - 1;
    lastDrag.current = drag;
    const updated = [
      ...history.slice(0, replace ? cursor : cursor + 1),
      { ...score, ...next },
    ].slice(-101);
    setHistory(updated);
    setCursor(updated.length - 1);
  }
  function mix(i: number, patch: Partial<Track>, drag?: symbol) {
    edit(
      {
        tracks: tracks.map((track, j) =>
          i === j ? { ...track, ...patch } : track,
        ),
      },
      drag,
    );
  }
  function changePattern(random: boolean) {
    edit({
      tracks: tracks.map((track, i) => ({
        ...track,
        steps: random
          ? steps.filter(
              (n) =>
                Math.random() < [0.25, 0.16, 0.56, 0.14, 0.28, 0.21][i] ||
                (i === 0 && n === 1),
            )
          : [],
      })),
    });
  }
  const empty = tracks.every((t) => !t.steps.length);
  const silent =
    !volume ||
    !tracks.some((t) => audible(tracks, t) && t.level && t.steps.length);
  const status = error
    ? "Audio unavailable. Allow sound and press play again."
    : empty
      ? "Empty pattern. Tap a pad to add a hit."
      : silent
        ? "Silent mix. Check levels, mute and solo."
        : "";
  return (
    <main className="waveform-app">
      <div className="waveform-machine">
        <header className="waveform-top">
          <h1>
            <svg width="43" height="32" viewBox="0 0 43 32" aria-hidden="true">
              {[10, 21, 30, 18, 26, 15, 8].map((h, i) => (
                <rect
                  key={i}
                  x={i * 6}
                  y={16 - h / 2}
                  height={h}
                  width="4.5"
                  rx="2.25"
                  fill="currentColor"
                />
              ))}
            </svg>
            Waveform
          </h1>
          <span className="waveform-model">RHYTHM MACHINE</span>
          <Presets
            index={index}
            dirty={dirty}
            choose={(n) => {
              stop();
              edit(createScore(n));
            }}
          />
          <div className="waveform-history">
            <button
              title="Undo"
              aria-label="Undo"
              disabled={!cursor}
              onClick={() => setCursor(cursor - 1)}
            >
              <Undo2 size={18} />
            </button>
            <button
              title="Redo"
              aria-label="Redo"
              disabled={cursor === history.length - 1}
              onClick={() => setCursor(cursor + 1)}
            >
              <Redo2 size={18} />
            </button>
          </div>
        </header>
        <section
          className="waveform-transport waveform-panel"
          aria-label="Transport"
        >
          <div className="waveform-run">
            <button
              aria-label={playing ? "Pause" : "Play"}
              title={playing ? "Pause" : "Play"}
              onClick={toggle}
            >
              {playing ? (
                <Pause fill="currentColor" />
              ) : (
                <Play fill="currentColor" />
              )}
            </button>
            <button aria-label="Stop" title="Stop" onClick={stop}>
              <Square size={19} fill="currentColor" />
            </button>
          </div>
          <div className="waveform-tempo">
            <button
              aria-label="Decrease tempo"
              disabled={tempo <= 60}
              onClick={() => edit({ tempo: tempo - 1 })}
            >
              <Minus size={15} />
            </button>
            <div>
              <strong>{tempo}</strong>
              <small>BPM</small>
            </div>
            <button
              aria-label="Increase tempo"
              disabled={tempo >= 200}
              onClick={() => edit({ tempo: tempo + 1 })}
            >
              <Plus size={15} />
            </button>
          </div>
          <div className="waveform-control">
            <Dial
              label="Swing"
              max={50}
              value={swing}
              change={(swing, d) => edit({ swing }, d)}
            />
            <span>
              Swing <b>{swing}%</b>
            </span>
          </div>
          <Scope score={score} step={step} volume={volume} />
          <div className="waveform-control">
            <Dial
              label="Master volume"
              value={volume}
              change={(volume, d) => edit({ volume }, d)}
            />
            <span>
              Master <b>{volume}%</b>
            </span>
          </div>
        </section>
        <section
          className="waveform-grid waveform-panel"
          aria-label="Step sequencer"
        >
          <div className="waveform-heading">
            <h2>
              <Grid2X2 size={18} />
              Step sequencer
            </h2>
            <small>16 STEPS</small>
            <button
              onClick={() => changePattern(true)}
              aria-label="Randomise"
              title="Randomise"
            >
              <Dices size={17} />
              <span>Randomise</span>
            </button>
            <button
              onClick={() => changePattern(false)}
              aria-label="Clear"
              title="Clear"
              disabled={empty}
            >
              <Trash2 size={16} />
              <span>Clear</span>
            </button>
          </div>
          <div className="waveform-banks">
            {[0, 1, 2, 3].map((n) => (
              <button
                key={n}
                aria-pressed={bank === n}
                onClick={() => setBank(n)}
              >
                {pad(n * 4 + 1)}–{pad(n * 4 + 4)}
              </button>
            ))}
          </div>
          <div className="waveform-sequence" data-bank={bank}>
            <div className="waveform-row waveform-numbers">
              <div>TRACK</div>
              {steps.map((n) => (
                <span key={n} data-active={step === n}>
                  {pad(n)}
                </span>
              ))}
            </div>
            {tracks.map((t, i) => (
              <div
                key={i}
                className="waveform-row"
                data-muted={!audible(tracks, t)}
              >
                <div className="waveform-channel">
                  <Voice i={i} />
                  <strong>{names[i]}</strong>
                  <button
                    aria-label={"Mute " + names[i]}
                    title="Mute"
                    aria-pressed={t.mute}
                    onClick={() => mix(i, { mute: !t.mute })}
                  >
                    M
                  </button>
                  <button
                    aria-label={"Solo " + names[i]}
                    title="Solo"
                    aria-pressed={t.solo}
                    onClick={() => mix(i, { solo: !t.solo })}
                  >
                    S
                  </button>
                </div>
                {steps.map((n) => {
                  const on = t.steps.includes(n);
                  return (
                    <button
                      key={n}
                      className="waveform-pad"
                      aria-label={names[i] + " step " + n}
                      data-active={step === n}
                      aria-pressed={on}
                      onClick={() =>
                        mix(i, {
                          steps: on
                            ? t.steps.filter((s) => s !== n)
                            : [...t.steps, n].sort((a, b) => a - b),
                        })
                      }
                    />
                  );
                })}
              </div>
            ))}
          </div>
          {status && (
            <div role="status" className="waveform-status">
              {status}
            </div>
          )}
        </section>
        <section className="waveform-mixer waveform-panel" aria-label="Mixer">
          <div className="waveform-heading">
            <h2>
              <SlidersVertical size={18} />
              Mixer
            </h2>
            <button
              title="Reset mix"
              aria-label="Reset mix"
              onClick={() => {
                const defaults = createScore(index);
                edit({
                  volume: defaults.volume,
                  tracks: tracks.map((t, i) => ({
                    ...defaults.tracks[i],
                    steps: t.steps,
                  })),
                });
              }}
            >
              <RotateCcw size={15} />
              Reset mix
            </button>
          </div>
          <div className="waveform-strips">
            {tracks.map((t, i) => {
              const live = audible(tracks, t);

              return (
                <div className="waveform-strip" key={i} data-muted={!live}>
                  <Dial
                    label={names[i] + " volume"}
                    value={t.level}
                    change={(level, d) => mix(i, { level }, d)}
                  />
                  <div>
                    <strong>{names[i]}</strong>
                    <b>{t.level}%</b>
                    <div className="waveform-meter" aria-hidden="true">
                      <span
                        ref={(node) => {
                          meters.current[i] = node;
                        }}
                        style={{
                          width: playing
                            ? "var(--waveform-peak, 0%)"
                            : (live ? t.level : 0) + "%",
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
