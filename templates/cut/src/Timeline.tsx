import React, { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  Film,
  Minus,
  Plus,
  Type,
  ZoomIn,
  ArrowLeft,
  ArrowRight,
  Trash2,
} from "lucide-react";
import { fps, lengthOf, type Editor } from "./edit";
import { Scene, scenes } from "./Scene";

const wave = Array.from({ length: 540 }, (_, i) => {
  const h =
    2 +
    Math.abs(Math.sin(i * 43) * Math.cos(i * 0.137)) * 14 +
    6 * Math.abs(Math.cos(i * 0.05));
  return "M" + i + " " + (24 - h) + "v" + 2 * h;
}).join(" ");
export function Scrubber({ e, label }: { e: Editor; label: string }) {
  return (
    <input
      type="range"
      aria-label={label}
      min={0}
      max={e.total * fps}
      value={Math.round(e.time * fps)}
      aria-valuetext={e.time.toFixed(2) + " seconds"}
      onChange={(event) => e.scrub(+event.target.value / fps)}
    />
  );
}
export function Timeline({
  e,
  title,
  inspect,
  muted,
  toggleSound,
}: {
  e: Editor;
  title: boolean;
  inspect: (titles: boolean) => void;
  muted: boolean;
  toggleSound: () => void;
}) {
  const [zoom, setZoom] = useState(1);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef(-1);
  const pct = (n: number) => (n * 100) / e.total + "%";
  function choose(i: number, isTitle = false) {
    e.focus(i);
    inspect(isTitle);
  }
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const x = (e.time / e.total) * el.scrollWidth;
    if (x < el.scrollLeft || x > el.scrollLeft + el.clientWidth - 2)
      el.scrollLeft = x - el.clientWidth * 0.25;
  }, [e.time, e.total, zoom]);
  const step =
    e.total / zoom > 48
      ? 10
      : e.total / zoom > 17
        ? 5
        : e.total / zoom > 8
          ? 2
          : 1;
  return (
    <section className="cut-timeline" aria-label="Timeline">
      <div className="cut-tools">
        <strong>Timeline</strong>
        <span className="cut-sep" />
        <button
          aria-label="Move clip left"
          title="Move clip left"
          disabled={!e.index}
          onClick={() => {
            e.move(e.index, e.index - 1);
            inspect(false);
          }}
        >
          <ArrowLeft />
        </button>
        <button
          aria-label="Move clip right"
          title="Move clip right"
          disabled={e.index === e.clips.length - 1}
          onClick={() => {
            e.move(e.index, e.index + 1);
            inspect(false);
          }}
        >
          <ArrowRight />
        </button>
        <button
          aria-label="Delete clip"
          title={
            e.clips.length === 1 ? "Keep at least one clip" : "Delete clip"
          }
          disabled={e.clips.length === 1}
          onClick={() => {
            e.remove();
            inspect(false);
          }}
        >
          <Trash2 />
        </button>
        <span className="cut-sep" />
        <button
          className="cut-add"
          aria-label={e.clip.title === null ? "Add title" : "Edit title"}
          onClick={() => {
            if (e.clip.title === null)
              e.update({ title: scenes[e.clip.scene] });
            else e.focus(e.index);
            inspect(true);
          }}
        >
          <Type />
          <span>{e.clip.title === null ? "Add title" : "Edit title"}</span>
        </button>
        <span className="cut-spacer" />
        <ZoomIn />
        <button
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => setZoom(zoom - 1)}
        >
          <Minus />
        </button>
        <span className="cut-zoom">{zoom * 100}%</span>
        <button
          aria-label="Zoom in"
          disabled={zoom >= 4}
          onClick={() => setZoom(zoom + 1)}
        >
          <Plus />
        </button>
      </div>
      <div className="cut-lanes">
        <div className="cut-labels">
          <span />
          <span>
            <Type /> <b>Titles</b>
          </span>
          <span>
            <Film /> <b>Video</b>
          </span>
          <span>
            <AudioLines /> <b>Audio</b>
          </span>
        </div>
        <div className="cut-scroll" ref={track}>
          <div
            className="cut-grid"
            style={{ width: zoom * 100 + "%", minWidth: e.total * 20 * zoom }}
          >
            <div className="cut-ruler">
              {Array.from({ length: Math.ceil(e.total / step) }, (_, i) => (
                <span key={i} style={{ left: pct(i * step), width: pct(step) }}>
                  {String(Math.floor((i * step) / 60)).padStart(2, "0")}:
                  {String((i * step) % 60).padStart(2, "0")}
                </span>
              ))}
              <Scrubber e={e} label="Scrub timeline" />
            </div>
            <div className="cut-track">
              {e.clips.map((c, i) => (
                <div key={c.id} style={{ width: pct(lengthOf(c)) }}>
                  {c.title !== null && (
                    <button
                      aria-label={"Title " + (i + 1)}
                      aria-pressed={title && i === e.index}
                      onClick={() => choose(i, true)}
                    >
                      <Type />
                      {c.title || "Blank"}
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="cut-film">
              {e.clips.map((c, i) => (
                <button
                  key={c.id}
                  aria-label={"Clip " + (i + 1) + " " + scenes[c.scene]}
                  aria-pressed={i === e.index}
                  style={{ width: pct(lengthOf(c)) }}
                  onClick={() => choose(i)}
                  draggable
                  onDragStart={() => {
                    drag.current = i;
                  }}
                  onDragEnd={() => {
                    drag.current = -1;
                  }}
                  onDragOver={(ev) => ev.preventDefault()}
                  onDrop={(ev) => {
                    ev.preventDefault();
                    e.move(drag.current, i);
                    inspect(false);
                  }}
                >
                  <span>{scenes[c.scene]}</span>
                  <div>
                    {Array.from(
                      { length: Math.ceil(lengthOf(c) * zoom * 0.55) },
                      (_, j) => (
                        <Scene
                          key={j}
                          scene={c.scene}
                          small
                          look={c.look}
                          scale={c.scale}
                          time={c.start + (j / zoom) * 1.8}
                        />
                      ),
                    )}
                  </div>
                </button>
              ))}
            </div>
            <button
              className="cut-wave"
              aria-label={muted ? "Unmute score" : "Mute score"}
              aria-pressed={!muted}
              onClick={toggleSound}
            >
              <svg viewBox="0 0 540 48" preserveAspectRatio="none">
                <path d={wave} stroke="currentColor" strokeWidth=".66" />
              </svg>
              <span>Still waters · {muted ? "Muted" : "Original score"}</span>
            </button>
            <div className="cut-head" style={{ left: pct(e.time) }} />
          </div>
        </div>
      </div>
    </section>
  );
}
