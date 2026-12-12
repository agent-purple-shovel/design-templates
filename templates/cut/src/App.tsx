import React, { useState } from "react";
import {
  Undo2,
  Redo2,
  Maximize,
  Minimize,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Plus,
  Film,
  PanelsTopLeft,
  Type,
  SlidersHorizontal,
  ChevronDown,
  Trash2,
  Scissors,
} from "lucide-react";
import { Scene, scenes, looks } from "./Scene";
import {
  fps,
  clipLimit,
  sourceSeconds,
  useEdit,
  clock,
  lengthOf,
  type Editor,
} from "./edit";
import { Scrubber, Timeline } from "./Timeline";
import { useScore } from "./score";
import "./cut.css";

function Library({ e, done }: { e: Editor; done: () => void }) {
  const full = e.clips.length >= clipLimit;
  return (
    <aside className="cut-library">
      <h2>
        <PanelsTopLeft />
        Media pool<span>{scenes.length} clips</span>
      </h2>
      <div className="cut-cards">
        {scenes.map((name, i) => (
          <button
            key={name}
            aria-label={"Append " + name}
            disabled={full}
            onClick={() => {
              e.add(i);
              done();
            }}
          >
            <div>
              <Scene scene={i} small />
              <span>0:0{sourceSeconds}</span>
              <Plus />
            </div>
            {name}
          </button>
        ))}
      </div>
      <p>
        {full
          ? "Timeline full. Delete a clip to add another."
          : "Select a shot to add it to the end."}
      </p>
    </aside>
  );
}
function Inspector({
  e,
  title,
  inspect,
}: {
  e: Editor;
  title: boolean;
  inspect: (t: boolean) => void;
}) {
  const c = e.clip;
  function range(
    label: string,
    key: "start" | "end" | "scale",
    min: number,
    max: number,
  ) {
    return (
      <label className="cut-range">
        {label}
        <output>
          {key === "scale" ? c[key] + "%" : c[key].toFixed(1) + " s"}
        </output>
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          step={key === "scale" ? 1 : 0.5}
          value={c[key]}
          onChange={(ev) => e.update({ [key]: +ev.target.value }, key)}
          onPointerUp={e.endGroup}
          onBlur={e.endGroup}
          style={{
            background:
              "linear-gradient(to right,var(--cut-accent) " +
              ((c[key] - min) * 100) / (max - min) +
              "%,#44454d 0)",
          }}
        />
      </label>
    );
  }
  return (
    <aside className="cut-inspector">
      <h2>
        <SlidersHorizontal />
        Inspector
      </h2>
      <div className="cut-tabs">
        <button aria-pressed={!title} onClick={() => inspect(false)}>
          <Film />
          Clip
        </button>
        <button aria-pressed={title} onClick={() => inspect(true)}>
          <Type />
          Title
        </button>
      </div>
      <div className="cut-name">
        {scenes[c.scene]}
        <span>{lengthOf(c).toFixed(1)} s</span>
      </div>
      {title ? (
        <div className="cut-text">
          {c.title === null ? (
            <>
              <p>No title on this clip.</p>
              <button
                className="cut-primary"
                onClick={() => e.update({ title: scenes[c.scene] })}
              >
                <Plus />
                Add title
              </button>
            </>
          ) : (
            <>
              <label>
                Title text
                <input
                  type="text"
                  maxLength={32}
                  value={c.title}
                  placeholder="Enter a title"
                  onChange={(ev) =>
                    e.update({ title: ev.target.value }, "text")
                  }
                  onBlur={e.endGroup}
                />
              </label>
              {!c.title.trim() && <p>Blank titles are hidden in playback.</p>}
              <label>
                Position
                <div>
                  <select
                    aria-label="Position"
                    value={c.position}
                    onChange={(ev) => e.update({ position: +ev.target.value })}
                  >
                    <option value={0}>Lower left</option>
                    <option value={1}>Centre</option>
                    <option value={2}>Upper right</option>
                  </select>
                  <ChevronDown />
                </div>
              </label>
              <button onClick={() => e.update({ title: null })}>
                <Trash2 />
                Remove title
              </button>
            </>
          )}
        </div>
      ) : (
        <>
          {range("Trim in", "start", 0, c.end - 1)}
          {range("Trim out", "end", c.start + 1, sourceSeconds)}
          {range("Scale", "scale", 100, 160)}
          <div className="cut-grade">Colour grade</div>
          <div className="cut-looks">
            {looks.map((name, i) => (
              <button
                key={name}
                aria-pressed={c.look === i}
                onClick={() => e.update({ look: i })}
              >
                <Scene small scene={c.scene} look={i} />
                {name}
              </button>
            ))}
          </div>
        </>
      )}
    </aside>
  );
}

export default function App() {
  const e = useEdit();
  const { enable, muted, toggleSound } = useScore(e.playing, e.time);
  const [title, setTitle] = useState(false);
  const [wide, expand] = useState(false);
  const [media, pool] = useState(false);

  const clip = e.clip;
  function inspect(t: boolean) {
    pool(false);
    setTitle(t);
    if (e.playing) e.scrub(e.time);
  }
  function toggle() {
    if (!e.playing && !muted) enable();
    e.toggle();
  }
  const caption = clip.title?.trim();
  return (
    <div
      className={
        "cut-root" + (wide ? " cut-wide" : "") + (media ? " cut-pool" : "")
      }
      tabIndex={0}
      onKeyDown={(ev) => {
        if (ev.key === "Escape") {
          expand(false);
          return;
        }
        if (["INPUT", "SELECT"].includes((ev.target as HTMLElement).tagName))
          return;
        if (
          ev.code === "Space" &&
          !(ev.target as HTMLElement).closest("button")
        ) {
          ev.preventDefault();
          if (!ev.repeat) toggle();
        }
        if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
          ev.preventDefault();
          e.scrub(e.time + (ev.key === "ArrowRight" ? 1 : -1) / fps);
        }
        if ((ev.ctrlKey || ev.metaKey) && ev.key === "z") {
          ev.preventDefault();
          e.history(!ev.shiftKey);
        }
      }}
    >
      <header>
        <strong>
          <i />
          Cut
        </strong>
        <span className="cut-sep" />
        <span className="cut-project">Japan in Motion</span>
        <span className="cut-spacer" />
        {!wide && (
          <>
            <button
              aria-label="Undo"
              title="Undo"
              disabled={!e.canUndo}
              onClick={() => e.history(true)}
            >
              <Undo2 />
            </button>
            <button
              aria-label="Redo"
              title="Redo"
              disabled={!e.canRedo}
              onClick={() => e.history(false)}
            >
              <Redo2 />
            </button>
            <span className="cut-sep" />
          </>
        )}
        <button
          className="cut-primary"
          aria-label={wide ? "Exit preview" : "Preview"}
          onClick={() => expand(!wide)}
        >
          {wide ? <Minimize /> : <Maximize />}
          <span>{wide ? "Exit preview" : "Preview"}</span>
        </button>
      </header>
      <div className="cut-work">
        <Library
          e={e}
          done={() => {
            pool(false);
            setTitle(false);
          }}
        />
        <main>
          <div className="cut-monitor">
            <span>
              <i />
              Program
            </span>
            <span>1280 × 720 &nbsp; · &nbsp; {fps} fps</span>
          </div>
          <div className="cut-stage">
            <button
              aria-label={e.playing ? "Pause preview" : "Play preview"}
              onClick={toggle}
              className="cut-frame"
            >
              <Scene
                scene={clip.scene}
                time={clip.start + e.time - e.starts[e.index]}
                scale={clip.scale}
                look={clip.look}
              />
              {caption && (
                <span
                  className={"cut-caption cut-pos" + clip.position}
                  style={{
                    fontSize: Math.min(10, 93 / caption.length) + "cqw",
                  }}
                >
                  {caption}
                </span>
              )}
            </button>
          </div>
          <div className="cut-player">
            <span>
              {clock(e.time)} <b>/ {clock(e.total)}</b>
            </span>
            <div>
              <button
                aria-label="Previous clip"
                onClick={() => e.focus(Math.max(0, e.index - 1))}
              >
                <SkipBack />
              </button>
              <button
                className="cut-play"
                aria-label={e.playing ? "Pause" : "Play"}
                onClick={toggle}
              >
                {e.playing ? <Pause /> : <Play />}
              </button>
              <button
                aria-label="Next clip"
                disabled={e.index === e.clips.length - 1}
                onClick={() => e.focus(e.index + 1)}
              >
                <SkipForward />
              </button>
            </div>
            <button
              aria-label={muted ? "Unmute" : "Mute"}
              onClick={toggleSound}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
          </div>
          {wide && <Scrubber e={e} label="Scrub preview" />}
        </main>
        <nav>
          <button aria-pressed={!media} onClick={() => pool(false)}>
            <Scissors /> Inspector
          </button>
          <button aria-pressed={media} onClick={() => pool(true)}>
            <PanelsTopLeft /> Media pool
          </button>
        </nav>
        <Inspector e={e} title={title} inspect={inspect} />
        <Timeline
          e={e}
          title={title}
          inspect={(t) => {
            pool(false);
            setTitle(t);
          }}
          muted={muted}
          toggleSound={toggleSound}
        />
      </div>
    </div>
  );
}
