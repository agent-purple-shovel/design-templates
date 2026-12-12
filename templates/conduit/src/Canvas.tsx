import { useId, useRef, useState, useEffect, type CSSProperties } from "react";
import { Minus, Plus, Scan, Check, Hand, MousePointer2 } from "lucide-react";
import {
  steps,
  initial,
  issue,
  type Links,
  ids,
  ports,
  source,
  captions,
  type Step,
  type Port,
  type Flow,
} from "./flow";
import { Symbol } from "./Symbol";

type Point = [number, number];
type Layout = Record<Step, Point>;
// Place steps in execution order. Keep disconnected steps visible during repairs.
function positions(edges: Links) {
  function chain(first: Step | "") {
    const path: Step[] = [];
    let id = first;
    while (id) {
      path.push(id);
      if (id === "score" || id === "list" || id === "alert") break;
      id = edges[id];
    }
    return path;
  }
  const trunk = chain("form"),
    yes = chain(edges.yes),
    no = chain(edges.no);
  const depth = trunk.length + Math.max(yes.length, no.length);
  const gap = 940 / (depth - 1);
  const wide = {} as Layout,
    small = {} as Layout;
  function place(path: Step[], lane: number) {
    path.forEach((id, i) => {
      const column = i + (lane ? trunk.length : 0);
      wide[id] = [100 + column * gap + (lane ? 50 : 0), 225 + 145 * lane];
      small[id] = [
        lane < 0 ? 40 : lane > 0 ? 222 : 122,
        45 + column * 113 + (lane ? 31 : 0),
      ];
    });
  }
  place(trunk, 0);
  place(yes, -1);
  place(no, 1);
  return { wide, small, depth };
}
function route(start: Point, end: Point, phone: boolean, port: Port) {
  const [x, y] = start,
    [a, b] = end;
  const split = port === "yes" || port === "no";
  const sign = port === "yes" ? -1 : 1;
  if (phone) {
    const u = x + (split ? sign * 14 : 0);
    if (b <= y || b - y > 160) {
      const rail = a < 150 ? 3 : 206;
      return `M${u} ${y} v37 Q${u} ${y + 43} ${rail} ${y + 43} V${b - 44} Q${a} ${b - 44} ${a} ${b - 31} V${b}`;
    }
    return `M${u} ${y} C${u} ${y + 98} ${a} ${b - 98} ${a} ${b}`;
  }
  const v = y + (split ? sign * 19 : 0);
  if (a <= x || a - x > 530) {
    const rail = (y + b) / 2 + (y + b > 450 ? -95 : 95);
    return `M${x} ${v} h55 C${x + 140} ${v} ${x + 65} ${rail} ${x + 128} ${rail} H${a - 128} C${a - 65} ${rail} ${a - 140} ${b} ${a - 55} ${b} H${a}`;
  }
  return `M${x} ${v} C${x + 196} ${v} ${a - 196} ${b} ${a} ${b}`;
}

type Props = {
  flow: Flow;
  done: Step[];
  running: boolean;
  open: (id: Step) => void;
  connect: (p: Port) => void;
};
export function Canvas({ flow, done, running, open, connect }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState([1200, 600]);
  const [zoom, setZoom] = useState(1);
  const [hand, setHand] = useState(false);
  const [pan, setPan] = useState([0, 0]);
  const drag = useRef<number[]>([]);
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const obs = new ResizeObserver(([{ contentRect: r }]) => {
      setSize([r.width, r.height]);
      setPan([0, 0]);
    });
    obs.observe(box.current!);
    return () => obs.disconnect();
  }, []);
  const [w, h] = size;
  const phone = w < 680 && h > w * 0.85;
  const routes = issue(flow.links) ? initial.links : flow.links;
  const { wide, small, depth } = positions(routes);
  const layout = phone ? small : wide;
  const width = phone ? 388 : 1200,
    height = phone ? 578 + (depth - 5) * 113 : 500;
  const scale = Math.min(w / width, h / height, phone ? 1.28 : 1.3) * zoom;
  const names = captions(flow.settings);
  const reset = () => {
    setZoom(1);
    setPan([0, 0]);
  };
  return (
    <>
      <div
        className={"conduit-view " + (hand ? "conduit-hand" : "")}
        ref={box}
        tabIndex={0}
        role="group"
        aria-label="Canvas. Use arrow keys to pan and Home to fit."
        onKeyDown={(e) => {
          const [x, y] = pan;
          const moves: Record<string, number[]> = {
            ArrowUp: [x, y + 50],
            ArrowDown: [x, y - 50],
            ArrowLeft: [x + 50, y],
            ArrowRight: [x - 50, y],
          };
          if (e.key === "Home") {
            e.preventDefault();
            reset();
          }
          if (moves[e.key]) {
            e.preventDefault();
            setPan(moves[e.key]);
          }
        }}
        onFocus={(e) => {
          if (
            e.target !== e.currentTarget &&
            (zoom !== 1 || pan[0] || pan[1]) &&
            e.target.matches(":focus-visible")
          )
            reset();
        }}
        onPointerDown={(e) => {
          if (!hand && (e.target as Element).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = [e.clientX - pan[0], e.clientY - pan[1]];
        }}
        onPointerMove={(e) => {
          if (
            !e.currentTarget.hasPointerCapture(e.pointerId) ||
            !drag.current.length
          )
            return;
          setPan([e.clientX - drag.current[0], e.clientY - drag.current[1]]);
        }}
        onLostPointerCapture={() => (drag.current = [])}
      >
        <div
          className={"conduit-map " + (phone ? "conduit-vertical" : "")}
          style={{
            width,
            height,
            transform: `translate(-50%,-50%) translate(${pan[0]}px,${pan[1]}px) scale(${scale})`,
          }}
        >
          <svg
            className="conduit-wires"
            width={width}
            height={height}
            aria-hidden
          >
            {ports.map((p) => {
              const end = flow.links[p];
              if (!end) return null;
              const start = source(p);
              const id = "conduit-" + uid + p;
              const from = layout[start],
                to = layout[end];
              const d = route(from, to, phone, p);
              return (
                <g
                  key={p}
                  opacity={done.length && !done.includes(end) ? 0.32 : 1}
                >
                  <defs>
                    <linearGradient
                      id={id}
                      gradientUnits="userSpaceOnUse"
                      x1={from[0]}
                      y1={from[1]}
                      x2={to[0]}
                      y2={to[1]}
                    >
                      <stop stopColor={steps[start].colour} />
                      <stop offset="1" stopColor={steps[end].colour} />
                    </linearGradient>
                  </defs>
                  <g stroke={`url(#${id})`} fill="none">
                    <path d={d} strokeWidth="10" className="conduit-bloom" />
                    <path d={d} strokeWidth="2.5" opacity=".87" />
                  </g>
                  <circle
                    r="3.2"
                    fill="white"
                    className="conduit-pulse"
                    style={{
                      offsetPath: `path("${d}")`,
                      animationDelay:
                        "-" + (ports.indexOf(p) * 0.37 + 0.8) + "s",
                    }}
                  />
                </g>
              );
            })}
          </svg>
          {(["yes", "no"] as const).map((p, i) => (
            <button
              key={p}
              disabled={running}
              aria-label={"Connect " + (i ? "No" : "Yes")}
              onClick={() => connect(p)}
              className={"conduit-branch conduit-" + p}
              style={{
                left: phone
                  ? i
                    ? 179
                    : 74
                  : (wide.score[0] + wide[routes[p] || "score"][0]) / 2,
                top: phone ? small.score[1] + 72 : i ? 307 : 143,
              }}
            >
              {i ? "No" : "Yes"}
            </button>
          ))}
          {ids.map((id) => {
            const [left, top] = layout[id];
            const inputs = Object.values(flow.links).includes(id);
            return (
              <div
                key={id}
                className="conduit-step"
                style={
                  {
                    left,
                    top,
                    "--conduit-ink": steps[id].colour,
                  } as CSSProperties
                }
              >
                <button
                  className="conduit-node"
                  onClick={() => open(id)}
                  disabled={running}
                  aria-label={steps[id].title}
                >
                  <span className="conduit-tile">
                    <Symbol id={id} />
                  </span>
                  <span className="conduit-caption">
                    <strong>{steps[id].title}</strong>
                    <span>{names[id]}</span>
                  </span>
                  {done.includes(id) && (
                    <span className="conduit-done">
                      <Check size={15} />
                    </span>
                  )}
                </button>
                {id !== "form" && (
                  <i
                    className={
                      "conduit-in " + (!inputs ? "conduit-missing" : "")
                    }
                  />
                )}
                {ports
                  .filter((p) => source(p) === id)
                  .map((p) => (
                    <button
                      key={p}
                      disabled={running}
                      aria-label={
                        "Connect from " +
                        steps[id].title +
                        (p === "yes" ? " Yes" : p === "no" ? " No" : "")
                      }
                      onClick={() => connect(p)}
                      className={
                        "conduit-port conduit-out-" +
                        p +
                        (!flow.links[p] ? " conduit-missing" : "")
                      }
                    />
                  ))}
              </div>
            );
          })}
        </div>
      </div>
      <div className="conduit-tools conduit-zoom">
        <button
          aria-label={hand ? "Select steps" : "Pan canvas"}
          title={hand ? "Select steps" : "Pan canvas"}
          aria-pressed={hand}
          onClick={() => setHand(!hand)}
        >
          {hand ? <Hand /> : <MousePointer2 />}
        </button>
        <span className="conduit-rule" />
        <button
          aria-label="Zoom out"
          disabled={zoom <= 0.61}
          onClick={() => setZoom(zoom - 0.2)}
        >
          <Minus />
        </button>
        <button aria-label="Reset view" onClick={reset}>
          {Math.round(zoom * 100)}%
        </button>
        <button
          aria-label="Zoom in"
          disabled={zoom >= 1.99}
          onClick={() => setZoom(zoom + 0.2)}
        >
          <Plus />
        </button>
        <span className="conduit-rule" />
        <button aria-label="Fit workflow" title="Fit workflow" onClick={reset}>
          <Scan />
        </button>
      </div>
      <button
        className="conduit-mini"
        aria-label="Centre workflow"
        onClick={reset}
      >
        <svg width="136" height="60" viewBox="0 0 1200 500" aria-hidden>
          {ports.map(
            (p) =>
              flow.links[p] && (
                <path
                  key={p}
                  fill="none"
                  stroke="#827ba8"
                  strokeWidth="15"
                  d={route(wide[source(p)], wide[flow.links[p]], false, p)}
                />
              ),
          )}
          {ids.map((id) => (
            <rect
              key={id}
              x={wide[id][0] - 45}
              y={wide[id][1] - 45}
              width="90"
              height="90"
              rx="20"
              fill={steps[id].colour}
            />
          ))}
        </svg>
      </button>
    </>
  );
}
