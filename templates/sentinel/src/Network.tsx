import React, { useId, useState, useLayoutEffect, useRef } from "react";
import {
  Minus,
  Plus,
  Scan,
  Database,
  Globe,
  Server,
  Layers,
  Shield,
  Box,
  Workflow,
} from "lucide-react";
import { connections, systems, type Incident } from "./model";

const icons = [
  Globe,
  Server,
  Server,
  Shield,
  Workflow,
  Layers,
  Database,
  Box,
  Database,
];
function Machine({
  index,
  selected,
  alert,
  compact,
}: {
  index: number;
  selected: boolean;
  alert: boolean;
  compact: boolean;
}) {
  const Icon = icons[index];
  const height = [2, 3, 3, 2, 4, 2, 3, 3, 3][index];
  const colour = selected ? "#ffb735" : "#94a3b1";
  return (
    <g transform={`scale(${compact ? 0.72 : 1})`}>
      {selected && (
        <>
          <ellipse rx="80" ry="40" fill="#ffa302" opacity=".07" />
          <ellipse
            rx="70"
            ry="35"
            stroke={colour}
            fill="none"
            strokeDasharray="2 5"
            strokeWidth="2"
          />
          <ellipse rx="58" ry="29" stroke={colour} fill="none" opacity=".65" />
        </>
      )}
      <path
        d="M-43 0 0-21 43 0 0 21Z"
        stroke={colour}
        strokeOpacity=".45"
        fill="#10151a"
      />
      <path d="M-35 0 0-17 35 0 0 17Z" fill={colour} opacity=".2" />
      {Array.from({ length: height }, (_, i) => (
        <g
          key={i}
          transform={`translate(0 ${-i * 10 - 6})`}
          stroke={colour}
          strokeLinejoin="round"
          strokeWidth="1"
        >
          <path d="M-27 0V8L0 21V13Z" fill={selected ? "#784007" : "#303944"} />
          <path d="M27 0V8L0 21V13Z" fill={selected ? "#351f0b" : "#141a22"} />
          <path
            d="M-27 0 0-13 27 0 0 13Z"
            fill={selected ? "#ffb738" : "#434e5c"}
          />
          <path d="M5 14l11-5" opacity=".7" />
          <path
            d="M-23 6l2 1m2 1 2 1"
            stroke={alert || selected ? "#ffbf48" : "#d6f4f1"}
            strokeWidth="2.3"
          />
        </g>
      ))}
      <Icon
        aria-hidden
        transform={`translate(0 ${4 - height * 10}) matrix(.82 .4 -.82 .4 0 0) translate(-12 -12)`}
        color={selected ? "#291900" : "#f4f8ff"}
        strokeWidth={2.6}
      />
    </g>
  );
}
export function Network({
  cases,
  current,
  choose,
  paused,
}: {
  cases: Incident[];
  current: number;
  choose: (node: number) => void;
  paused: boolean;
}) {
  const id = useId();
  const [zoom, setZoom] = useState(1);
  const [compact, setCompact] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const element = viewport.current!;
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() =>
      setCompact(element.clientWidth < 600),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const w = compact ? 400 : 900,
    h = compact ? 390 : 456;
  const points = systems.map(([, , x, y]) =>
    compact ? [200 + (x - 450) * 0.431, 194 + (y - 227) * 0.833] : [x, y],
  );
  useLayoutEffect(() => {
    const el = viewport.current!,
      area = svg.current!;
    const [x, y] = points[current];
    el.scrollLeft = (area.clientWidth * x) / w - el.clientWidth / 2;
    el.scrollTop = (area.clientHeight * y) / h - el.clientHeight / 2;
  }, [zoom, current, compact]);
  return (
    <div className="sentinel-map" data-paused={paused}>
      <div className="sentinel-viewport" ref={viewport}>
        <svg
          ref={svg}
          viewBox={`0 0 ${w} ${h}`}
          style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}
          aria-label="Network topology"
        >
          <defs>
            <pattern
              id={id + "grid"}
              width="48"
              height="24"
              patternUnits="userSpaceOnUse"
              x={w / 2}
              y={h / 2}
            >
              <path
                d="M0 0L48 24M48 0L0 24"
                stroke="#68859a"
                strokeWidth=".65"
                opacity=".24"
              />
              <circle cx="24" cy="12" r="1.15" fill="#435162" />
            </pattern>
            <radialGradient id={id + "glow"}>
              <stop stopColor="#ffa10c" stopOpacity=".19" />
              <stop offset="1" stopColor="#ffa10c" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect
            x="-800"
            y="-500"
            width="2600"
            height="1500"
            fill={`url(#${id}grid)`}
          />
          <ellipse
            cx={points[current][0]}
            cy={points[current][1]}
            rx="155"
            ry="106"
            fill={`url(#${id}glow)`}
          />
          {!compact &&
            [0, 1, 2, 3, 5, 6, 7, 8].map((i) => {
              const [x, y] = points[i],
                dx = x < 450 ? -1 : 1,
                dy = y < 227 ? -1 : 1;
              return (
                <g
                  key={i}
                  transform={`translate(${x} ${y}) scale(${dx} ${dy})`}
                  stroke="#425262"
                  fill="none"
                >
                  <path
                    d="M0 0L120 60 240 0M69 34.5L201 100.5 340 31M120 60L120 100"
                    strokeDasharray="4 6"
                  />
                  <path
                    d="M114 60h12m-6-6v12M195 100.5h12m-6-6v12"
                    stroke="#718496"
                  />
                </g>
              );
            })}
          {connections.map(([a, b], i) => {
            const [x, y] = points[a],
              [u, v] = points[b],
              lit = a === current || b === current;
            const d = `M${x} ${y}L${u} ${v}`;
            return (
              <g key={i} fill="none" stroke={lit ? "#fca921" : "#657c92"}>
                <path d={d} strokeWidth="8" opacity=".09" />
                <path d={d} strokeWidth="1.5" />
                <path
                  d={d}
                  pathLength="100"
                  className="sentinel-packet"
                  style={{ animationDelay: -i * 0.63 + "s" }}
                  stroke={lit ? "#ffecc2" : "#c6dcee"}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="4 96"
                />
              </g>
            );
          })}
          {systems.map(([name], i) => {
            const [x, y] = points[i],
              selected = i === current;
            const alert = cases.find(
              (item) => item.node === i && !item.resolved,
            );
            const size = compact ? 11 : 13,
              width = (name.length * 0.61 + 2.2) * size;
            return (
              <g
                key={name}
                role="button"
                aria-label={name}
                aria-pressed={selected}
                tabIndex={0}
                className="sentinel-host"
                transform={`translate(${x} ${y})`}
                onClick={() => choose(i)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    choose(i);
                  }
                }}
              >
                <rect
                  x="-38"
                  y={compact ? -39 : -53}
                  width="76"
                  height={compact ? 73 : 100}
                  fill="transparent"
                />
                <Machine
                  index={i}
                  compact={compact}
                  selected={selected}
                  alert={!!alert}
                />
                <g transform={`translate(0 ${compact ? 26 : 35})`}>
                  <rect
                    className="sentinel-tag"
                    x={-width / 2}
                    y={-size * 0.9}
                    width={width}
                    height={size * 1.8}
                    rx="4"
                    fill={selected ? "#ffb637" : "#10151b"}
                    stroke={selected ? "#ffcb6d" : "#36404a"}
                  />
                  <circle
                    cx={-width / 2 + size * 0.86}
                    r={size * 0.25}
                    fill={selected ? "#1f1600" : alert ? "#ffb637" : "#69cab3"}
                  />
                  <text
                    x={size * 0.54}
                    y={size * 0.34}
                    fontSize={size}
                    fontWeight="600"
                    textAnchor="middle"
                    fill={selected ? "#15100a" : "#e0e7ee"}
                  >
                    {name}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="sentinel-tools">
        <div>
          <i />
          Healthy
          <i />
          Incident
        </div>
        <div>
          <button
            aria-label="Zoom out"
            disabled={zoom <= 1}
            onClick={() => setZoom(zoom - 0.5)}
          >
            <Minus />
          </button>
          <button
            disabled={zoom === 1}
            aria-label="Fit network"
            onClick={() => setZoom(1)}
          >
            <Scan />
          </button>
          <button
            aria-label="Zoom in"
            disabled={zoom >= 3}
            onClick={() => setZoom(zoom + 0.5)}
          >
            <Plus />
          </button>
        </div>
      </div>
    </div>
  );
}
