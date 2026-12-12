import React, { useState, useEffect } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Minus,
  Plus,
  Maximize,
  Minimize,
  ChevronDown,
  Scan,
} from "lucide-react";
import Print from "./Print";
import type { Scene } from "./language";

export default function Preview({
  scene,
  stale,
  expanded,
  expand,
  stage,
}: {
  scene: Scene;
  stale: boolean;
  expanded: boolean;
  expand: () => void;
  stage: React.RefObject<HTMLDivElement | null>;
}) {
  const [zoom, setZoom] = useState(100);
  const [seconds, setSeconds] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  useEffect(() => {
    if (!playing) return;
    let start = performance.now();
    let frame: number;
    function tick(now: number) {
      const elapsed = Math.max(0, now - start);
      start = now;
      setSeconds((t) => (t + (elapsed * speed) / 1000) % 12);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed]);
  const toggle = expanded ? "Restore editor" : "Expand preview";
  return (
    <section className="forge-preview" aria-label="Preview">
      <div className="forge-bar">
        <span className="forge-title">
          <Scan size={17} />
          Preview
        </span>
        <span className={stale ? "forge-stale" : "forge-live"}>
          {stale ? "Last valid" : "Live"}
        </span>
        <div className="forge-zoom">
          <button
            aria-label="Zoom out"
            title="Zoom out"
            disabled={zoom <= 50}
            onClick={() => setZoom(zoom - 25)}
          >
            <Minus />
          </button>
          <button
            aria-label="Reset zoom"
            title="Reset zoom"
            onClick={() => setZoom(100)}
          >
            {zoom}%
          </button>
          <button
            aria-label="Zoom in"
            title="Zoom in"
            disabled={zoom >= 200}
            onClick={() => setZoom(zoom + 25)}
          >
            <Plus />
          </button>
        </div>
        <button aria-label={toggle} title={toggle} onClick={expand}>
          {expanded ? <Minimize /> : <Maximize />}
        </button>
      </div>
      <div className="forge-board">
        <svg aria-hidden="true" width="100%" height="100%">
          <rect width="100%" height="100%" fill={scene.paper} />
        </svg>
        <div
          className="forge-art"
          ref={stage}
          style={{ transform: "scale(" + zoom / 100 + ")" }}
        >
          <Print scene={scene} seconds={seconds} />
        </div>
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="forge-transport">
        <button
          aria-label={playing ? "Pause" : "Play"}
          title={playing ? "Pause" : "Play"}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <button
          aria-label="Rewind"
          title="Rewind"
          onClick={() => setSeconds(0)}
        >
          <RotateCcw />
        </button>
        <span>{seconds.toFixed(1)}s</span>
        <input
          aria-label="Time in seconds"
          type="range"
          min="0"
          max="12"
          step="0.01"
          value={seconds}
          onChange={(e) => {
            setPlaying(false);
            setSeconds(Number(e.target.value));
          }}
        />
        <span>12.0s</span>
        <label>
          {speed}× <ChevronDown />
          <select
            aria-label="Playback speed"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          >
            {[0.25, 0.5, 1, 1.5, 2].map((n) => (
              <option value={n} key={n}>
                {n}×
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
