import { useRef, type PointerEvent } from "react";
import { Check } from "lucide-react";
import { incident } from "./incident";
import { clock, type Trace, type Range, type compare } from "./model";

const percent = (minute: number) => (minute / 60) * 100 + "%";
function Wave({
  trace,
  ceiling,
  selected,
}: {
  trace: Trace;
  ceiling: number;
  selected?: string;
}) {
  const paths: { first: number; last: number; d: string }[] = [];
  let start = true;
  for (const sample of trace.samples) {
    if (!sample) {
      start = true;
      continue;
    }
    const x = sample.minute * 10;
    const point = x + "," + (90 - (sample.ms / ceiling) * 84);
    if (start) paths.push({ first: x, last: x, d: "M" + point });
    else {
      const segment = paths[paths.length - 1];
      segment.d += " L" + point;
      segment.last = x;
    }
    start = false;
  }
  return (
    <>
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 600 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={trace.code} x2="0" y2="1">
            <stop stopColor="var(--signal)" stopOpacity=".36" />
            <stop offset="1" stopColor="var(--signal)" stopOpacity=".015" />
          </linearGradient>
        </defs>
        {paths.map(({ first, last, d: path }) => {
          return (
            <g key={first}>
              <path
                d={path + " L" + last + ",90 " + first + ",90 Z"}
                fill={"url(#" + trace.code + ")"}
              />
              <path
                d={path}
                vectorEffect="non-scaling-stroke"
                stroke="var(--signal)"
                strokeWidth="1.7"
                strokeLinejoin="round"
                fill="none"
              />
            </g>
          );
        })}
      </svg>
      {trace.gap && (
        <span
          className="fl-gap absolute inset-y-0"
          style={{
            left: percent(trace.gap[0]),
            width: percent(trace.gap[1] - trace.gap[0]),
          }}
        />
      )}
      {trace.events.map((e) => (
        <i
          key={e.id}
          className="fl-tick"
          data-active={selected === e.id}
          style={{ left: percent(e.minute) }}
        />
      ))}
    </>
  );
}

type Row = ReturnType<typeof compare>;
type Props = {
  rows: Row[];
  excluded: string[];
  toggle: (name: string) => void;
  range: Range;
  change: (range: Range) => void;
  selected?: string;
};
export default function Timeline({
  rows,
  excluded,
  toggle,
  range,
  change,
  selected,
}: Props) {
  const drag = useRef<{ anchor: number; original: Range } | null>(null);
  const [from, to] = range;
  const ceiling =
    Math.ceil(
      Math.max(
        1,
        ...rows.flatMap((r) => r.trace.samples.map((s) => s?.ms ?? 0)),
      ) / 100,
    ) * 100;
  function minute(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.min(
      60,
      Math.max(0, Math.round((60 * (e.clientX - box.left)) / box.width)),
    );
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const a = drag.current.anchor,
      b = minute(e);
    if (a !== b) change([Math.min(a, b), Math.max(a, b)]);
  }
  function begin(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    const m = minute(e);
    drag.current = {
      anchor: m === from ? to : m === to ? from : m,
      original: range,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  const included = rows.filter((r) => !excluded.includes(r.trace.name));
  return (
    <>
      <div
        className="fl-grid"
        style={{ "--lanes": rows.length } as React.CSSProperties}
      >
        <div className="fl-caption self-center">Region</div>
        <div className="relative">
          <div
            className="fl-release"
            style={{ left: percent(incident.release) }}
          >
            Release {incident.version}
            <span className="sr-only"> at {clock(incident.release)} UTC</span>
          </div>
        </div>
        <div className="fl-values fl-caption">
          <span>Peak p95</span>
          <span>Failures</span>
        </div>
        {rows.map((row, index) => {
          const { trace } = row;
          const on = !excluded.includes(trace.name);
          return (
            <div key={trace.code} className="contents">
              <button
                type="button"
                className="fl-region flex items-center gap-3 text-left"
                aria-pressed={on}
                aria-label={trace.name}
                aria-description={
                  trace.gap
                    ? "No data from " +
                      clock(trace.gap[0]) +
                      " to " +
                      clock(trace.gap[1]) +
                      " UTC"
                    : undefined
                }
                disabled={on && included.length === 1}
                onClick={() => toggle(trace.name)}
              >
                <span className="fl-box shrink-0">
                  {on && <Check size={13} strokeWidth={3} />}
                </span>
                <span>
                  {trace.name}
                  <small>{trace.code}</small>
                </span>
              </button>
              <div
                className="fl-wave relative"
                style={{ gridColumn: 2, gridRow: index + 2 }}
                aria-hidden="true"
              >
                {on && (
                  <Wave trace={trace} ceiling={ceiling} selected={selected} />
                )}
              </div>
              <div className="fl-values">{on && <Values row={row} />}</div>
            </div>
          );
        })}
        <div
          className="fl-plot"
          style={{ gridRow: "2 / span " + rows.length }}
          onPointerDown={begin}
          onPointerMove={move}
          onPointerUp={(e) => {
            move(e);
            drag.current = null;
          }}
          onPointerCancel={() => {
            if (drag.current) change(drag.current.original);
            drag.current = null;
          }}
        >
          <div
            className="fl-range"
            style={{ left: percent(from), width: percent(to - from) }}
          />
          <div
            className="fl-marker"
            style={{ left: percent(incident.release) }}
          />
        </div>
        <div className="fl-axis relative col-start-2">
          {Array.from({ length: 13 }, (_, i) => (
            <span key={i} style={{ left: percent(i * 5) }}>
              {clock(i * 5)}
            </span>
          ))}
        </div>
      </div>
      <div className="fl-foot flex items-center justify-between flex-wrap gap-2">
        <span>
          Scale 0–{ceiling} ms <span className="mx-1">·</span> 10 s samples
        </span>
        <span className="hidden md:inline">
          Drag across traces to select a time window
        </span>
        {included.some((r) => r.partial) && <span>* Partial coverage</span>}
      </div>
      <table className="fl-mobile w-full text-left md:hidden">
        <caption className="sr-only">Selected interval by region</caption>
        <thead>
          <tr>
            <th>Region</th>
            <th>Peak p95</th>
            <th>Failures</th>
          </tr>
        </thead>
        <tbody>
          {included.map((row) => (
            <tr key={row.trace.code}>
              <th>{row.trace.name}</th>
              <Values row={row} cell="td" />
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
function Values({
  row: { events, peak, partial },
  cell: Cell = "span",
}: {
  row: Row;
  cell?: "span" | "td";
}) {
  return (
    <>
      <Cell>
        {peak === null ? (
          "No data"
        ) : (
          <>
            {peak}
            <small> ms</small>
            {partial && "*"}
          </>
        )}
      </Cell>
      <Cell className={events.length ? "fl-amber" : ""}>
        {peak === null ? "—" : events.length}
        {partial && "*"}
      </Cell>
    </>
  );
}
