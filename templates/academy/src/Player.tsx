import React, { useEffect, useRef, useState } from "react";
import {
  Captions,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { Scene } from "./Art";
import { clock, lessons, type Shade } from "./course";

const speeds = [1, 1.25, 1.5, 2, 0.75];
export default function Player({
  index,
  time,
  seek,
  choice,
  clear,
}: {
  index: number;
  time: number;
  seek: (time: number) => void;
  choice?: Shade;
  clear: () => void;
}) {
  const lesson = lessons[index];
  const duration = lesson.seconds;
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [captions, setCaptions] = useState(false);
  const [wide, setWide] = useState(false);
  const expand = useRef<HTMLButtonElement>(null);
  const fraction = time / duration;
  const finished = time >= duration;
  useEffect(() => {
    if (choice || finished) setPlaying(false);
  }, [choice, finished]);
  useEffect(() => {
    if (!playing || choice || finished) return;
    const start = performance.now();
    const frame = window.setTimeout(
      () =>
        seek(
          Math.min(
            duration,
            time + ((performance.now() - start) * speed) / 1000,
          ),
        ),
      60,
    );
    return () => window.clearTimeout(frame);
  }, [time, speed, playing, choice, finished, duration, seek]);
  function toggle() {
    clear();
    if (finished) seek(0);
    setPlaying(!playing);
  }
  function resize() {
    setWide(!wide);
    window.requestAnimationFrame(() =>
      expand.current?.closest("section")?.scrollIntoView({ block: "nearest" }),
    );
  }
  const label = playing ? "Pause" : finished ? "Replay" : "Play";
  const icon = playing ? (
    <Pause fill="currentColor" />
  ) : finished ? (
    <RotateCcw />
  ) : (
    <Play fill="currentColor" />
  );
  return (
    <section
      className={"academy-player" + (wide ? " academy-wide" : "")}
      aria-label="Lesson player"
      onKeyDown={(e) => {
        if (e.key === "Escape" && wide) resize();
      }}
    >
      <Scene index={index} fraction={fraction} choice={choice} />
      <button
        className="academy-overlay"
        onClick={toggle}
        tabIndex={-1}
        aria-hidden="true"
      >
        {!playing && !choice && <span>{icon}</span>}
      </button>
      {captions && !choice && (
        <span className="academy-caption">
          {lesson.beats[Math.min(2, Math.floor(fraction * 3))]}
        </span>
      )}
      <div className="academy-controls">
        <input
          type="range"
          min="0"
          max={duration}
          step="0.1"
          aria-label="Seek lesson"
          aria-valuetext={clock(time) + " of " + clock(duration)}
          value={time}
          style={
            { "--academy-fill": fraction * 100 + "%" } as React.CSSProperties
          }
          onInput={(e) => {
            clear();
            seek(Number(e.currentTarget.value));
          }}
        />
        <div>
          <button aria-label={label} onClick={toggle}>
            {icon}
          </button>
          <button
            aria-label="Back 10 seconds"
            title="Back 10 seconds"
            onClick={() => {
              clear();
              seek(Math.max(0, time - 10));
            }}
          >
            <RotateCcw />
            <small>10</small>
          </button>
          <span>
            {clock(time)} <i>/</i> {clock(duration)}
          </span>
          <button
            aria-label={`Playback speed ${speed}×, change speed`}
            title="Change playback speed"
            onClick={() =>
              setSpeed(speeds[(speeds.indexOf(speed) + 1) % speeds.length])
            }
          >
            {speed}×
          </button>
          <button
            aria-label="Captions"
            aria-pressed={captions}
            onClick={() => setCaptions(!captions)}
          >
            <Captions />
          </button>
          <button
            ref={expand}
            aria-label={wide ? "Exit theatre mode" : "Theatre mode"}
            aria-pressed={wide}
            onClick={resize}
          >
            {wide ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </div>
    </section>
  );
}
