import React, { useState, useRef, useEffect, useId } from "react";
import {
  Layers,
  LocateFixed,
  Maximize,
  Plus,
  Minus,
  Navigation2,
  Pause,
  WifiOff,
  Flag,
} from "lucide-react";
import { City } from "./City";
import { fleet, position, status } from "./fleet";

export type Camera = { x: number; y: number; zoom: number };
export const overview: Camera = { x: 0, y: 0, zoom: 1 };
export const focus = (index: number, second: number): Camera => ({
  ...position(fleet[index], second),
  zoom: 1.4,
});
const clamp = (n: number, max: number) => Math.min(max, Math.max(-max, n));
export function MapView({
  selected,
  visible,
  second,
  onSelect,
  camera,
  move,
  detail,
}: {
  selected: number;
  visible: number[];
  second: number;
  onSelect: (i: number) => void;
  camera: Camera;
  move: (c: Camera) => void;
  detail: boolean;
}) {
  const id = "meridian-" + useId().replace(/:/g, "");
  const [simple, setSimple] = useState(false);
  const [size, setSize] = useState({ w: 1060, h: 820 });
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    start: Camera;
    pointer: number;
  } | null>(null);
  useEffect(() => {
    if (!box.current || !window.ResizeObserver) return;
    const resize = new ResizeObserver(([{ contentRect: r }]) =>
      setSize({ w: r.width, h: r.height }),
    );
    resize.observe(box.current);
    return () => resize.disconnect();
  }, []);
  const phone = size.w < 620;
  const unit = Math.max(
    0.73,
    Math.min(size.w / 1000, size.h / 777),
    size.w / 2000,
    size.h / 1650,
  );
  const route = fleet[selected];
  const snapshot = route && position(route, 60);
  const minZoom = Math.max(0.42, Math.min(0.64, (size.w - 80) / 790 / unit));
  let view = camera;
  if (camera === overview && detail && route) {
    const xs = route.points.map((p) => p[0]),
      ys = route.points.map((p) => p[1]);
    const left = Math.min(...xs),
      right = Math.max(...xs),
      top = Math.min(...ys),
      bottom = Math.max(...ys);
    view = {
      x: (left + right) / 2,
      y: (top + bottom) / 2,
      zoom: Math.max(
        minZoom,
        Math.min(
          1.45,
          (size.w - 80) / (right - left) / unit,
          (size.h - 100) / (bottom - top) / unit,
        ),
      ),
    };
  }
  const z = view.zoom * unit;
  const centred = phone && view === overview && snapshot;
  const baseX = centred ? snapshot.x + 15 : view.x;
  const baseY = centred ? snapshot.y - 7 : view.y;
  const sx = (x: number) => (x - baseX) * z;
  const sy = (y: number) => (y - baseY) * z;
  const zoom = (factor: number) =>
    move({
      x: baseX,
      y: baseY,
      zoom: Math.min(3, Math.max(minZoom, view.zoom * factor)),
    });
  const pan = (x: number, y: number) =>
    move({ x: clamp(x, 555), y: clamp(y, 440), zoom: view.zoom });
  const directions: Record<string, number[]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  const stop = route?.points.at(-1);
  return (
    <>
      <div
        ref={box}
        className="meridian-map"
        tabIndex={0}
        aria-label="Fleet map. Use arrow keys to pan, plus and minus to zoom, Home to reset."
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          const dir = directions[e.key];
          if (dir) pan(baseX + (dir[0] * 60) / z, baseY + (dir[1] * 60) / z);
          else if (e.key === "+" || e.key === "=") zoom(1.25);
          else if (e.key === "-") zoom(0.8);
          else if (e.key === "Home") move(overview);
          else return;
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          if (e.target !== e.currentTarget || e.button !== 0 || !e.isPrimary)
            return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            start: { x: baseX, y: baseY, zoom: view.zoom },
            pointer: e.pointerId,
          };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d?.pointer === e.pointerId)
            pan(
              d.start.x + (d.x - e.clientX) / z,
              d.start.y + (d.y - e.clientY) / z,
            );
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <svg className="meridian-city" aria-hidden="true" width="1" height="1">
          <g transform={`scale(${z}) translate(${-baseX} ${-baseY})`}>
            <City simple={simple} id={id} />
            {[...visible.filter((i) => i !== selected), selected].map((i) => {
              const v = fleet[i];
              if (!v?.speed || v.speed < 0 || (detail && i !== selected))
                return null;
              const active = i === selected;
              const { x, y, i: segment } = position(v, second);
              const points = [[x, y], ...v.points.slice(segment)].join(" ");
              const past = [...v.points.slice(0, segment), [x, y]].join(" ");
              return (
                <g
                  key={i}
                  strokeLinejoin="round"
                  fill="none"
                  strokeLinecap="round"
                  opacity={active ? 1 : 0.82}
                >
                  <polyline points={past} stroke="white" strokeWidth={6 / z} />
                  <polyline
                    points={past}
                    stroke={active ? "#3978ff" : "#6596fb"}
                    strokeDasharray={`${5 / z} ${6 / z}`}
                    strokeWidth={4 / z}
                  />
                  <polyline
                    points={points}
                    stroke="white"
                    strokeWidth={(active ? 10 : 7) / z}
                  />
                  <polyline
                    points={points}
                    stroke={active ? "#1155ff" : "#4685ff"}
                    strokeWidth={(active ? 6 : 4) / z}
                  />
                  {active &&
                    v.points.slice(segment + 1).map(([a, b], k) => {
                      const [c, d] = v.points[segment + 2 + k] ?? [a, b];
                      if (Math.hypot(c - a, d - b) * z < 82) return null;
                      return (
                        <path
                          key={k}
                          transform={`translate(${(a + c) / 2} ${(b + d) / 2}) rotate(${(Math.atan2(d - b, c - a) * 180) / Math.PI}) scale(${1 / z})`}
                          d="M-2 -2L1 0L-2 2"
                          stroke="white"
                          strokeWidth="1.6"
                        />
                      );
                    })}
                  {[v.points[0], v.points.at(-1)!, v.points[segment + 1]].map(
                    ([cx, cy], k) => (
                      <circle
                        key={k}
                        cx={cx}
                        cy={cy}
                        r={(active ? 5 : 4) / z}
                        fill="white"
                        stroke="#215dff"
                        strokeWidth={3 / z}
                      />
                    ),
                  )}
                </g>
              );
            })}
          </g>
        </svg>
        {visible.map((i) => {
          const v = fleet[i],
            p = position(v, second),
            active = i === selected;
          const Marker =
            v.speed < 0 ? WifiOff : v.speed === 0 ? Pause : Navigation2;
          const left = sx(p.x),
            top = sy(p.y);
          if (
            Math.abs(left) > size.w / 2 - 14 ||
            Math.abs(top) > size.h / 2 - 14 ||
            (detail && !active)
          )
            return null;
          return (
            <button
              key={i}
              className={"meridian-pin meridian-" + status(v)}
              style={{ marginLeft: left, marginTop: top }}
              aria-label={"Locate " + v.id}
              aria-pressed={active}
              onClick={() => onSelect(i)}
            >
              <span>
                <Marker
                  size={active ? 24 : 18}
                  strokeWidth={v.speed > 0 ? 0.8 : 2}
                  fill={v.speed >= 0 ? "currentColor" : "none"}
                  style={{
                    transform:
                      v.speed > 0 ? `rotate(${p.angle}deg)` : undefined,
                  }}
                />
              </span>
              {(view.zoom > 0.75 || active) && <b>{v.id}</b>}
            </button>
          );
        })}
        {stop && route.speed > 0 && (
          <div
            className="meridian-flag"
            style={{ marginLeft: sx(stop[0]), marginTop: sy(stop[1]) }}
          >
            <Flag size={14} fill="white" />
          </div>
        )}
      </div>
      <div className="meridian-tools">
        <button
          title="Simplify map labels"
          aria-pressed={simple}
          onClick={() => setSimple(!simple)}
        >
          <Layers />
        </button>
        <button title="Reset map" onClick={() => move(overview)}>
          <Maximize />
        </button>
      </div>
      <div className="meridian-tools meridian-zoom">
        {selected >= 0 && (
          <button
            title="Centre selected vehicle"
            onClick={() => move(focus(selected, second))}
          >
            <LocateFixed />
          </button>
        )}
        <div>
          <button
            title="Zoom in"
            disabled={view.zoom >= 3}
            onClick={() => zoom(1.25)}
          >
            <Plus />
          </button>
          <button
            title="Zoom out"
            disabled={view.zoom <= minZoom}
            onClick={() => zoom(0.8)}
          >
            <Minus />
          </button>
        </div>
      </div>
    </>
  );
}
