import React, { useId, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { series, number, date, type Metric, type Session } from "./model";

export default function Chart({
  sessions,
  explore = false,
}: {
  sessions: Session[];
  explore?: boolean;
}) {
  const [weeks, setWeeks] = useState(12);
  const [offset, setOffset] = useState(0);
  const [metric, setMetric] = useState<Metric>("Training volume");
  const id = "tempo-" + useId().replace(/[^a-z0-9]/gi, "");
  const data = series(sessions, weeks + 1, metric);
  const selected = weeks - offset;
  const { value, start } = data[selected];
  const prev = data[selected - 1].value;
  const change = prev ? Math.round((100 * (value - prev)) / prev) : null;
  const Trend = value >= prev ? TrendingUp : TrendingDown;
  const points = data.slice(1);
  const top = Math.max(...points.map((p) => p.value), 1) * 1.12;
  const x = (i: number) => (100 * i) / (weeks - 1);
  const y = (n: number) => 96 - (92 * n) / top;
  const path = points
    .map((p, i) => {
      if (!i) return "M0 " + y(p.value);
      const mid = (x(i) + x(i - 1)) / 2;
      return `C${mid} ${y(points[i - 1].value)} ${mid} ${y(p.value)} ${x(i)} ${y(p.value)}`;
    })
    .join(" ");
  return (
    <section className="tempo-panel tempo-chart">
      <div className="tempo-between">
        <h2>{metric}</h2>
        <div className="tempo-switch">
          {[4, 8, 12].map((n) => (
            <button
              key={n}
              aria-label={n + " weeks"}
              aria-pressed={n === weeks}
              onClick={() => {
                setWeeks(n);
                setOffset(0);
              }}
            >
              {n}W
            </button>
          ))}
        </div>
      </div>
      {explore && (
        <div className="tempo-switch tempo-metrics">
          {(["Training volume", "Sets", "Reps"] as const).map((m) => (
            <button
              key={m}
              aria-pressed={metric === m}
              onClick={() => setMetric(m)}
            >
              {m}
            </button>
          ))}
        </div>
      )}
      <div className="tempo-stat" aria-live="polite">
        <strong>{number(value)}</strong>
        {metric === "Training volume" && <span>kg</span>}
        {change !== null && (
          <b className={change < 0 ? "tempo-negative" : ""}>
            <Trend size={16} />
            {change > 0 ? "+" : ""}
            {change}%
          </b>
        )}
      </div>
      <p>
        {offset ? "Week of " + date(start) : "This week"} · compared with
        previous week
      </p>
      <div className="tempo-plot">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={id} x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".39" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {[10, 40, 70, 100].map((v) => (
            <path
              key={v}
              d={"M0 " + v + "h100"}
              stroke="#373936"
              strokeDasharray="4 5"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path d={path + "V100H0Z"} fill={"url(#" + id + ")"} />
          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {points.map((p, i) => (
          <button
            key={p.start}
            style={{ left: x(i) + "%", width: 100 / (weeks - 1) + "%" }}
            aria-pressed={selected === i + 1}
            aria-label={
              date(p.start) +
              ", " +
              number(p.value) +
              (metric === "Training volume" ? " kg" : " " + metric)
            }
            onClick={() => setOffset(weeks - 1 - i)}
          >
            <i style={{ top: y(p.value) + "%" }} />
            {(weeks <= 4 ||
              (i % Math.ceil(weeks / 5) === 0 && i < weeks - 2) ||
              i === weeks - 1) && <span>{date(p.start)}</span>}
          </button>
        ))}
      </div>
    </section>
  );
}
