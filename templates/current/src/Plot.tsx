import React, { useId, useState } from "react";
import { MoveVertical } from "lucide-react";
import { limit, money, start, type Row } from "./model";

type Axis = { low: number; high: number; ticks: number[] };
function scale(rows: Row[]): Axis {
  const values = rows.map((r) => r.balance);
  const min = Math.min(...values),
    max = Math.max(...values);
  const step =
    [50000, 100000, 150000, 200000, 250000, 500000, 1000000].find(
      (n) => (max - min) / n <= 4.5,
    ) ?? 1500000;
  const bottom = Math.floor(min / step);
  const top = Math.ceil(max / step);
  return {
    low: (bottom - 0.1) * step,
    high: (top + 0.35) * step,
    ticks: Array.from(
      { length: top - bottom + 1 },
      (_, i) => (bottom + i) * step,
    ),
  };
}
type Point = { x: number; y: number };
function curve(points: Point[]) {
  const path = ["M", points[0].x, points[0].y];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    const dx = (b.x - a.x) * 0.42;
    path.push("C", a.x + dx, a.y, b.x - dx, b.y, b.x, b.y);
  }
  return path.join(" ");
}
const axisLabel = (value: number) =>
  value === 0
    ? "$0"
    : (value < 0 ? "−" : "") + "$" + Math.abs(value) / 1000 + "k";
type Drag = {
  index: number;
  id: number;
  origin: number;
  value: number;
  height: number;
  axis: Axis;
  moved: boolean;
};
export default function Plot({
  rows,
  other,
  comparison,
  short,
  onTarget,
  onEdit,
}: {
  rows: Row[];
  other: Row[];
  comparison: string;
  short: boolean;
  onTarget: (i: number, target: number) => void;
  onEdit: (i: number) => void;
}) {
  const uid = "current-" + useId();
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const first = short ? start - 1 : 0;
  const axis =
    drag?.axis ?? scale([...rows.slice(first), ...other.slice(first)]);
  const range = axis.high - axis.low;
  const x = (i: number) => (100 * (i - first)) / (rows.length - 1 - first);
  const y = (amount: number) => (100 * (axis.high - amount)) / range;
  const points = (data: Row[], from: number, to = data.length) =>
    data
      .slice(from, to)
      .map(({ balance }, i) => ({ x: x(i + from), y: y(balance) }));
  // Mid-month cash snapshots between actual closing balances.
  const snapshots = [177500, 214500, 221000, 239000, 329500];
  const past = short
    ? ""
    : curve(
        points(rows, 0, start).flatMap((point, i) =>
          i === start - 1
            ? [point]
            : [point, { x: x(i + 0.5), y: y(snapshots[i]) }],
        ),
      );
  const future = curve(points(rows, start - 1));
  const split = x(start - 1);
  const active = drag?.index ?? hover;
  return (
    <section
      className="current-chart"
      aria-label="Monthly cash balance in Australian dollars"
    >
      <div className="current-legend">
        {!short && <span>Actuals</span>}
        <span className="current-blue">Forecast</span>
        {other.length > 0 && <span className="current-alt">{comparison}</span>}
        <small>
          <MoveVertical size={15} /> Drag points to adjust
        </small>
      </div>
      <div className="current-plot" data-short={short} data-dragging={!!drag}>
        {axis.ticks.map((n) => (
          <div className="current-grid" key={n} style={{ top: y(n) + "%" }}>
            <span>{axisLabel(n)}</span>
          </div>
        ))}
        <svg
          className="current-lines"
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <defs>
            {["#546785", "#3978ff"].map((color, i) => (
              <linearGradient key={i} id={uid + i} x2="0" y2="1">
                <stop stopColor={color} stopOpacity={i ? 0.18 : 0.12} />
                <stop offset="1" stopColor={color} stopOpacity=".012" />
              </linearGradient>
            ))}
          </defs>
          {!short && (
            <path
              d={past + " L " + split + " 100 L 0 100 Z"}
              fill={"url(#" + uid + "0)"}
            />
          )}
          <path
            d={future + " L 100 100 L " + split + " 100 Z"}
            fill={"url(#" + uid + "1)"}
          />
          <clipPath id={uid + "area"} clipPathUnits="objectBoundingBox">
            <path
              transform="scale(.01)"
              d={future + " L 100 100 L " + split + " 100 Z"}
            />
          </clipPath>

          {!short && (
            <path
              d={past}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />
          )}
          {other.length > 0 && (
            <path
              className="current-benchmark"
              d={curve(points(other, start - 1))}
              fill="none"
              strokeWidth="2.5"
              strokeDasharray="6 5"
              vectorEffect="non-scaling-stroke"
            />
          )}
          <path
            className="current-projection"
            d={future}
            fill="none"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div
          className="current-hatch"
          style={{ clipPath: "url(#" + uid + "area)" }}
        />
        {!short && (
          <div className="current-divider" style={{ left: split + "%" }}>
            <span>Today</span>
          </div>
        )}
        {rows.map((row, i) => {
          if (i < first) return null;
          const style = { left: x(i) + "%", top: y(row.balance) + "%" };
          const baseline = row.balance - row.adjustment;
          const bounded = (value: number) =>
            Math.min(baseline + limit, Math.max(baseline - limit, value));
          return (
            <React.Fragment key={row.month}>
              <span
                className="current-tick"
                data-skip={i % 2 === 0}
                style={{ left: style.left }}
              >
                {row.month}
              </span>
              {i < start ? (
                <span
                  className="current-history"
                  tabIndex={0}
                  role="img"
                  aria-label={
                    row.month + " actual balance, " + money(row.balance)
                  }
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setHover(null);
                  }}
                  data-last={i === start - 1}
                  style={style}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                />
              ) : (
                <button
                  type="button"
                  className="current-dot"
                  data-outside={y(row.balance) < 0 || y(row.balance) > 100}
                  style={style}
                  aria-label={
                    "Edit " +
                    row.month +
                    " closing balance, " +
                    money(row.balance)
                  }
                  aria-describedby={uid + "hint"}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onPointerDown={(e) => {
                    if (!e.isPrimary || e.button !== 0) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDrag({
                      index: i,
                      id: e.pointerId,
                      origin: e.clientY,
                      value: row.balance,
                      height: e.currentTarget.parentElement!.clientHeight,
                      axis,
                      moved: false,
                    });
                  }}
                  onPointerMove={(e) => {
                    if (!drag || drag.id !== e.pointerId) return;
                    const dy = drag.origin - e.clientY;
                    if (!drag.moved && Math.abs(dy) < 4) return;
                    setDrag({ ...drag, moved: true });
                    const target =
                      drag.value +
                      Math.round((dy * range) / drag.height / 1000) * 1000;
                    onTarget(
                      i,
                      bounded(
                        Math.round(
                          Math.max(axis.low, Math.min(axis.high, target)),
                        ),
                      ),
                    );
                  }}
                  onPointerUp={(e) => {
                    if (drag?.id === e.pointerId) {
                      if (!drag.moved) {
                        e.currentTarget.focus({ preventScroll: true });
                        onEdit(i);
                      }
                      setDrag(null);
                      setHover(null);
                    }
                  }}
                  onPointerCancel={() => {
                    if (drag) onTarget(i, drag.value);
                    setDrag(null);
                    setHover(null);
                  }}
                  onClick={(e) => {
                    if (e.detail === 0) onEdit(i);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                      e.preventDefault();
                      onTarget(
                        i,
                        bounded(
                          row.balance + (e.key === "ArrowUp" ? 1000 : -1000),
                        ),
                      );
                    }
                    if (e.key === "Escape") setHover(null);
                  }}
                />
              )}
              {active === i && (
                <div
                  className="current-tip"
                  style={style}
                  data-right={x(i) > 67}
                  data-left={x(i) < 27}
                  data-below={y(row.balance) < 20}
                >
                  {row.month} <strong>{money(row.balance)}</strong>
                  {other[i] && i >= start && (
                    <div>
                      {comparison} {money(other[i].balance)}
                    </div>
                  )}
                </div>
              )}
            </React.Fragment>
          );
        })}
        <span className="current-hidden" id={uid + "hint"}>
          Use up and down arrows for $1,000 steps or press Enter to type a
          balance.
        </span>
      </div>
    </section>
  );
}
