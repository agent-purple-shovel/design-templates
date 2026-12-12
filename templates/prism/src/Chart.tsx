import React, { useState } from "react";
import { format, type Result, type View } from "./model";

type Point = [number, number];
function curve(points: Point[]) {
  return points
    .map(([x, y], i) => {
      if (!i) return "M" + x + "," + y;
      const [px, py] = points[i - 1];
      const gap = (x - px) * 0.42;
      return (
        "C" +
        (px + gap) +
        "," +
        py +
        " " +
        (x - gap) +
        "," +
        y +
        " " +
        x +
        "," +
        y
      );
    })
    .join(" ");
}
export function Spark({ values, fill }: { values: number[]; fill: string }) {
  const low = Math.min(...values),
    range = Math.max(...values) - low;
  return (
    <svg aria-hidden="true" className="prism-spark" viewBox="0 0 104 26">
      <path
        d={
          values.length === 1
            ? "M2 13H102"
            : curve(
                values.map((n, i) => [
                  2 + (100 * i) / (values.length - 1),
                  range ? 22 - (18 * (n - low)) / range : 13,
                ]),
              )
        }
        strokeWidth="2"
        strokeLinecap="round"
        stroke={fill}
        fill="none"
      />
    </svg>
  );
}

export default function Chart({
  view,
  result,
}: {
  view: View;
  result: Result;
}) {
  const { series, labels } = result;
  const [hover, setHover] = useState<number | null>(null);
  const [pin, setPin] = useState<number | null>(null);
  const active = pin ?? hover;
  const n = labels.length;
  const bars = view.chart === "Bar" || n === 1;
  const stacked = view.aggregate === "Sum" && (bars || view.chart === "Area");
  const w = 1000,
    h = 300;
  const spacing = w / (bars ? n : n - 1);
  const x = (i: number) => spacing * (i + (bars ? 0.5 : 0));
  const base = labels.map(() => 0);
  const layers = series.map((s) => {
    const bottom = [...base];
    const top = s.points.map((value, i) =>
      stacked ? (base[i] += value) : value,
    );
    return { ...s, bottom, top };
  });
  const peak = Math.max(1, ...layers.flatMap((s) => s.top));
  const unit = 10 ** Math.floor(Math.log10(peak / 4));
  const step = (Math.ceil((peak / 4 / unit) * 2) * unit) / 2;
  const y = (v: number) => h - (h * v) / (4 * step);
  const point = (v: number, i: number): Point => [x(i), y(v)];
  const width = (spacing * 0.68) / (stacked ? 1 : series.length);
  return (
    <div
      className="prism-chart"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setPin(null);
          setHover(null);
        }
      }}
    >
      {[0, 1, 2, 3, 4].map((tick) => (
        <div
          className="prism-grid"
          key={tick}
          style={{ bottom: tick * 25 + "%" }}
        >
          <span>{format(view.y, tick * step, true)}</span>
        </div>
      ))}
      <svg
        className="prism-plot"
        viewBox="0 0 1000 300"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {layers.map((s, j) =>
          bars ? (
            <g fill={s.fill} key={s.name}>
              {s.top.map((v, i) => (
                <rect
                  key={i}
                  x={x(i) - spacing * 0.34 + (stacked ? 0 : j * width)}
                  width={width * 0.98}
                  y={y(v)}
                  height={y(s.bottom[i]) - y(v)}
                  rx={3}
                />
              ))}
            </g>
          ) : stacked ? (
            <path
              key={s.name}
              d={
                curve(s.top.map(point)) +
                " " +
                curve(s.bottom.map(point).reverse()).replace("M", "L") +
                " Z"
              }
              fill={s.fill}
              stroke="white"
              strokeWidth="1.7"
              vectorEffect="non-scaling-stroke"
            />
          ) : (
            <path
              key={s.name}
              d={curve(s.top.map(point))}
              stroke={s.fill}
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
              fill="none"
            />
          ),
        )}
      </svg>
      {labels.map((label, i) => {
        const left = x(i) / 10 + "%";
        const selected = i === active;
        return (
          <React.Fragment key={label}>
            <span
              className="prism-tick"
              data-edge={
                bars ? "" : i === 0 ? "first" : i === n - 1 ? "last" : ""
              }
              data-skip={n > 6 && i % 2 === 1}
              style={{ left }}
            >
              {label === "Queensland"
                ? "Qld"
                : label === "Victoria"
                  ? "Vic"
                  : label === "Paid search" && n === 5
                    ? "Paid"
                    : label}
            </span>
            <button
              className="prism-hit"
              style={{
                left: Math.max(0, x(i) - spacing / 2) / 10 + "%",
                width:
                  (bars || (i > 0 && i < n - 1) ? spacing : spacing / 2) / 10 +
                  "%",
              }}
              aria-pressed={pin === i}
              aria-label={
                label +
                ", " +
                series
                  .map((s) => s.name + " " + format(view.y, s.points[i]))
                  .join(", ")
              }
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setHover(i);
              }}
              onPointerLeave={() => setHover(null)}
              onFocus={(e) => {
                if (e.target.matches(":focus-visible")) {
                  setPin(null);
                  setHover(i);
                }
              }}
              onBlur={() => {
                setHover(null);
                setPin(null);
              }}
              onClick={() => {
                setPin(pin === i ? null : i);
                setHover(null);
              }}
            />
            {selected && (
              <div className="prism-marker" style={{ left }}>
                {!bars &&
                  layers.map((s) => (
                    <i
                      key={s.name}
                      style={{ top: y(s.top[i]) / 3 + "%", background: s.fill }}
                    />
                  ))}
              </div>
            )}
          </React.Fragment>
        );
      })}
      {active !== null && (
        <div
          className="prism-tooltip"
          aria-hidden="true"
          style={x(active) > 500 ? { left: 0 } : { right: 0 }}
        >
          <strong>
            {labels[active]} · {view.y}
          </strong>
          {series.map((s) => (
            <div key={s.name}>
              <i className="prism-dot" style={{ background: s.fill }} />
              {s.name}
              <b>{format(view.y, s.points[active])}</b>
            </div>
          ))}
          {stacked && series.length > 1 && (
            <div>
              Total<b>{format(view.y, base[active])}</b>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
