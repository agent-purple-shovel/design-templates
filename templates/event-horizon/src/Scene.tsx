import React, { useEffect, useRef, useState } from "react";
import { makeMaps, type View } from "./sky";
import { lens, paint } from "./light";

export type Camera = {
  chapter: number;
  turn: number;
  pitch: number;
  paused: boolean;
  reduced: boolean;
};
const shots = [
  [1, -0.21, 0.155],
  [1.38, 0.16, 0.085],
  [1.74, -0.29, 0.32],
  [2.52, -0.08, 0.105],
];
function frame(
  width: number,
  height: number,
  position: number,
  turn: number,
  pitch: number,
  phase: number,
): View {
  const i = Math.floor(position),
    a = shots[i],
    b = shots[Math.min(i + 1, 3)];
  const [distance, angle, tilt] = a.map(
    (value, k) => value + (b[k] - value) * (position - i),
  );
  const narrow = width / height < 0.93;
  return {
    x: width * (narrow ? 0.51 : 0.684),
    y: height * (narrow ? 0.307 : 0.47),
    radius:
      (narrow
        ? Math.min(width * 0.214, height * 0.122)
        : Math.min(width * 0.155, height * 0.226)) * distance,
    angle: angle + turn,
    tilt: Math.min(0.54, Math.max(0.052, tilt + pitch)),
    phase,
    zoom: 1.04 + position * 0.14,
    pan: turn * 0.15 + phase * 0.0006 + position * 0.025,
  };
}

export default function Scene({ camera }: { camera: Camera }) {
  const main = useRef<HTMLCanvasElement>(null),
    backup = useRef<HTMLCanvasElement>(null);
  const target = useRef(camera),
    refresh = useRef(() => {});
  const [mode, setMode] = useState("webgl");
  useEffect(() => {
    target.current = camera;
    refresh.current();
  }, [camera]);
  useEffect(() => {
    const canvas = main.current!,
      fallback = backup.current!;
    const maps = (() => {
      try {
        return makeMaps();
      } catch {
        return null;
      }
    })();
    if (!maps) {
      setMode("static");
      return;
    }
    let renderer = lens(canvas, maps);
    let ctx: CanvasRenderingContext2D | null = null;
    let position = target.current.chapter,
      phase = 0,
      last = 0,
      request = 0;
    function update(time: number) {
      request = 0;
      const { chapter, turn, pitch, paused, reduced } = target.current;
      if (document.hidden || (!renderer && !ctx)) return;
      const dt = last ? Math.min(0.08, (time - last) / 1000) : 0.016;
      last = time;
      if (!paused) phase += dt;
      position =
        paused || reduced || Math.abs(position - chapter) < 0.003
          ? chapter
          : position + (chapter - position) * (1 - Math.exp(-dt * 5.4));
      const { width, height } = renderer ? canvas : fallback;
      const view = frame(width, height, position, turn, pitch, phase);
      if (renderer) renderer.draw(view);
      else if (ctx && maps) paint(ctx, maps, view);
      if (!paused) refresh.current();
    }
    refresh.current = () => {
      if (!request) request = window.requestAnimationFrame(update);
    };
    function resize() {
      const { clientWidth: w, clientHeight: h } = canvas;
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        2,
        Math.sqrt(2200000 / Math.max(1, w * h)),
      );
      const surface = renderer ? canvas : fallback;
      surface.width = Math.max(1, Math.round(w * ratio));
      surface.height = Math.max(1, Math.round(h * ratio));
      refresh.current();
    }
    function switchToCanvas() {
      renderer?.dispose();
      renderer = undefined;
      ctx = fallback.getContext("2d");
      setMode(ctx ? "canvas" : "static");
      resize();
    }
    if (!renderer) switchToCanvas();
    else {
      setMode("webgl");
      resize();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("webglcontextlost", switchToCanvas);
    const resume = () => {
      last = 0;
      refresh.current();
    };
    document.addEventListener("visibilitychange", resume);
    return () => {
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", switchToCanvas);
      document.removeEventListener("visibilitychange", resume);
      window.cancelAnimationFrame(request);
      refresh.current = () => {};
      renderer?.dispose();
    };
  }, []);
  return (
    <div
      className="event-horizon-scene"
      data-renderer={mode}
      aria-hidden="true"
    >
      <canvas
        ref={main}
        style={{ visibility: mode === "webgl" ? "visible" : "hidden" }}
      />
      <canvas
        ref={backup}
        style={{ visibility: mode === "canvas" ? "visible" : "hidden" }}
      />
      {mode === "static" && (
        <span
          style={{
            transform: `translate(-50%, -50%) rotate(${camera.turn + shots[camera.chapter][1]}rad) scale(${shots[camera.chapter][0]})`,
            animationPlayState: camera.paused ? "paused" : "running",
          }}
        >
          <i style={{ transform: `scaleY(${1 + camera.pitch * 3})` }} />
        </span>
      )}
    </div>
  );
}
