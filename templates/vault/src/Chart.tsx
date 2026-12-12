import React, { useState } from "react";
import { ChartCandlestick, ChartLine } from "lucide-react";
import { stocks, type Stock, money, percent, signed, tone } from "./model";

const ranges = { "1D": 48, "1M": 22, "3M": 66, "6M": 132, "1Y": 260 };
type Range = keyof typeof ranges;
const trajectory = [
  0, 2, 1, 4, 2, 3, 1, -2, 1, 0, 2, 5, 4, 7, 6, 9, 8, 11, 9, 7, 8, 5, 4, 7, 6,
  8, 11, 10, 13, 16, 14, 17, 19, 18, 21, 19, 16, 17, 14, 12, 15, 13, 15, 18, 17,
  20, 22, 25, 23, 27, 28, 26, 29, 27, 24, 23, 25, 22, 24, 27, 26, 29, 32, 30,
  32, 31, 35,
];

const dateLabel = new Intl.DateTimeFormat("en-AU", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
});

function series(stock: Stock, intraday: boolean) {
  let seed = stock.seed + (intraday ? 500 : 0);
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const count = intraday ? 48 : 260;
  const scale = stock.price / (intraday ? 340 : 170);
  const date = new Date(Date.UTC(2026, 5, 30, 16));
  let close = stock.price;
  // Generate backwards from the quoted close. All daily windows share one tape.
  return Array.from({ length: count }, (_, i) => {
    const end = close;
    let open = end + Math.round((random() - 0.54) * scale * 5);
    if (intraday) {
      const trend = stock.price - (stock.change * (i + 1)) / count;
      open =
        i === count - 1
          ? stock.price - stock.change
          : Math.round(trend + (open - trend) * 0.89);
    } else if (i === 0) open = end - stock.change;
    else if (stock.seed === 18 && i < 66)
      open = Math.round(
        stock.price + (trajectory[65 - i] - 35 + random() * 1.8 - 0.9) * scale,
      );
    const high =
      Math.max(open, end) + Math.ceil((0.35 + random() * 1.9) * scale);
    const low =
      Math.min(open, end) - Math.ceil((0.35 + random() * 1.9) * scale);
    const volume = 10 + random() ** 3 * 64 + (Math.abs(end - open) / scale) * 6;
    const label = intraday
      ? date.toISOString().slice(11, 16)
      : dateLabel.format(date);
    if (intraday) date.setUTCMinutes(date.getUTCMinutes() - 10);
    else
      do {
        date.setUTCDate(date.getUTCDate() - 1);
      } while ([0, 6].includes(date.getUTCDay()));
    close = open;
    return { open, high, low, close: end, label, volume };
  }).reverse();
}
const tapes = stocks.map((stock) => {
  const daily = series(stock, false);
  const day = series(stock, true);
  const latest = daily[daily.length - 1];
  latest.high = Math.max(...day.map((c) => c.high));
  latest.low = Math.min(...day.map((c) => c.low));
  return { daily, day };
});
function tape(stock: Stock, range: Range) {
  const data = tapes[stocks.indexOf(stock)];
  const bars = data.daily.slice(-ranges[range]);
  if (range === "1D") return data.day;
  // Group longer windows so the bodies stay legible even on a phone.
  const size = range === "1Y" ? 5 : range === "6M" ? 2 : 1;
  if (size === 1) return bars;
  return Array.from({ length: bars.length / size }, (_, i) => {
    const group = bars.slice(i * size, (i + 1) * size);
    return {
      ...group[size - 1],
      open: group[0].open,
      low: Math.min(...group.map((b) => b.low)),
      high: Math.max(...group.map((b) => b.high)),
      volume: group.reduce((sum, b) => sum + b.volume, 0) / size,
    };
  });
}

export function Spark({ stock }: { stock: Stock }) {
  const data = tape(stock, "1D");
  const prices = data.map((c) => c.close);
  const min = Math.min(...prices);
  const span = Math.max(...prices) - min;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 36"
      className={"vault-spark " + tone(stock.change)}
    >
      <polyline
        points={prices
          .map((p, i) => [i * 2 + 1, 32 - (28 * (p - min)) / span].join(","))
          .join(" ")}
        stroke="currentColor"
        fill="none"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export default function Chart({ stock }: { stock: Stock }) {
  const [range, setRange] = useState<Range>("3M");
  const [line, setLine] = useState(false);
  const [cursor, setCursor] = useState<number | null>(null);
  const data = tape(stock, range);
  const min = Math.min(...data.map((c) => c.low));
  const max = Math.max(...data.map((c) => c.high));
  const step = Math.ceil((max - min) / 4 / 100) * 100;
  const bottom = Math.floor(min / step) * step;
  const top = Math.ceil(max / step) * step;
  const grid = Array.from(
    { length: Math.round((top - bottom) / step) + 1 },
    (_, i) => bottom + i * step,
  );
  const y = (p: number) => 5 + (72 * (top - p)) / (top - bottom) + "%";
  const x = (i: number) => ((i + 0.5) * 100) / data.length + "%";
  const index = cursor ?? data.length - 1;
  const bar = data[index];
  const change = stock.price - data[0].open;
  const path = data
    .map((c, i) =>
      [
        ((i + 0.5) * 1000) / data.length,
        5 + (72 * (top - c.close)) / (top - bottom),
      ].join(","),
    )
    .join(" ");
  const details = [
    ["O", bar.open],
    ["H", bar.high],
    ["L", bar.low],
    ["C", bar.close],
  ] as const;
  return (
    <>
      <div className="vault-quote">
        <strong>{money(stock.price)}</strong>
        <span className={tone(change)}>
          {signed(change)} ({percent(change, data[0].open)})
        </span>
        <span>{range === "1D" ? "Today" : range}</span>
      </div>
      <div className="vault-between vault-tools">
        <div>
          {(Object.keys(ranges) as Range[]).map((r) => (
            <button
              key={r}
              aria-pressed={range === r}
              onClick={() => {
                setRange(r);
                setCursor(null);
              }}
            >
              {r}
            </button>
          ))}
        </div>
        <div>
          {[ChartCandlestick, ChartLine].map((Icon, i) => (
            <button
              key={i}
              aria-label={i ? "Line chart" : "Candlestick chart"}
              aria-pressed={line === !!i}
              onClick={() => setLine(!!i)}
            >
              <Icon size={17} />
            </button>
          ))}
        </div>
      </div>
      <div className="vault-readout">
        <b>{bar.label}</b>
        {details.map(([k, v]) => (
          <span key={k}>
            {k}{" "}
            <b className={tone(bar.close - bar.open)}>{(v / 100).toFixed(2)}</b>
          </span>
        ))}
      </div>
      <div className="vault-plot">
        <svg width="100%" height="100%" aria-hidden="true">
          {grid.map((p) => (
            <g key={p}>
              <line x2="100%" y1={y(p)} y2={y(p)} stroke="var(--grid)" />
              {Math.abs(stock.price - p) / (top - bottom) > 0.118 && (
                <text x="102%" y={y(p)} dy="0.35em">
                  {(p / 100).toFixed(2)}
                </text>
              )}
            </g>
          ))}
          {Array.from({ length: 5 }, (_, i) => {
            const j = Math.round((i * (data.length - 1)) / 4);
            return (
              <g key={i} className={i % 2 ? "vault-minor" : "vault-tick"}>
                <line
                  x1={x(j)}
                  x2={x(j)}
                  y2="98%"
                  stroke="var(--grid)"
                  strokeDasharray="3 5"
                />
                <text
                  x={x(j)}
                  y="104%"
                  dy="0.6em"
                  textAnchor={i === 0 ? "start" : i === 4 ? "end" : "middle"}
                >
                  {data[j].label}
                </text>
              </g>
            );
          })}
          {data.map((c, i) => {
            const width = 70 / data.length;
            const left = ((i + 0.15) * 100) / data.length + "%";
            return (
              <g key={i} className={tone(c.close - c.open)} fill="currentColor">
                {!line && (
                  <>
                    <line
                      x1={x(i)}
                      x2={x(i)}
                      y1={y(c.high)}
                      y2={y(c.low)}
                      stroke="currentColor"
                      strokeWidth="1"
                    />
                    <rect
                      x={left}
                      width={width + "%"}
                      y={y(Math.max(c.open, c.close))}
                      height={
                        Math.max(
                          0.45,
                          (72 * Math.abs(c.close - c.open)) / (top - bottom),
                        ) + "%"
                      }
                      rx=".6"
                    />
                  </>
                )}
                <rect
                  x={left}
                  width={width + "%"}
                  y={98 - c.volume * 0.16 + "%"}
                  height={c.volume * 0.16 + "%"}
                  opacity=".38"
                />
              </g>
            );
          })}
          {line && (
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none">
              <polyline
                points={path}
                fill="none"
                stroke="currentColor"
                className={tone(change)}
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          )}
          <line
            x2="100%"
            y1={y(stock.price)}
            y2={y(stock.price)}
            stroke="currentColor"
            className={tone(stock.change)}
            strokeDasharray="4 3"
          />
          {cursor !== null && (
            <g stroke="#c4cccf" strokeDasharray="4 4">
              <line x1={x(index)} x2={x(index)} y2="98%" />
              <line y1={y(bar.close)} y2={y(bar.close)} x2="100%" />
              <circle cx={x(index)} cy={y(bar.close)} r="4" fill="white" />
            </g>
          )}
        </svg>
        <span
          className={"vault-tag " + tone(stock.change)}
          style={{ top: y(stock.price) }}
        >
          {(stock.price / 100).toFixed(2)}
        </span>
        <input
          type="range"
          aria-label="Inspect price"
          aria-valuetext={
            bar.label +
            " " +
            details.map(([k, v]) => k + " " + money(v)).join(", ")
          }
          min="0"
          max={data.length - 1}
          value={index}
          onChange={(e) => setCursor(Number(e.target.value))}
          onFocus={() => setCursor(index)}
          onBlur={() => setCursor(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setCursor(null);
          }}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse")
              setCursor(Number(e.currentTarget.value));
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") {
              const rect = e.currentTarget.getBoundingClientRect();
              setCursor(
                Math.max(
                  0,
                  Math.min(
                    data.length - 1,
                    Math.floor(
                      ((e.clientX - rect.left) / rect.width) * data.length,
                    ),
                  ),
                ),
              );
            }
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setCursor(null);
          }}
        />
      </div>
    </>
  );
}
