import React, { useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";
import { audiences, type Draft } from "./model";

const times = ["1h", "2h", "4h", "8h", "12h", "24h"];
export default function Report({
  campaign,
  sent,
}: {
  campaign: Draft;
  sent: boolean;
}) {
  const [tab, select] = useState(0);
  const [point, setPoint] = useState(5);
  const total = audiences[campaign.audience].size;
  const rates = sent
    ? [
        [12, 22, 31, 38, 43, 49],
        [1, 2, 4, 6, 7, 9],
      ]
    : [
        [8, 16, 25, 32, 37, 42],
        [1, 2, 3, 4, 5, 7],
      ];
  const links = campaign.blocks.some((b) => b.kind === "Button");
  const count = (rate: number) =>
    Math.round((total * rate) / 100).toLocaleString("en-AU");
  return (
    <section className="broadcast-report">
      <ChartNoAxesCombined size={32} />
      <small>
        {sent ? "Simulated send complete" : "Last campaign"} · Sample data
      </small>
      <h2>{campaign.subject}</h2>
      <p>
        {audiences[campaign.audience].name} · {count(100)} recipients
      </p>
      <div className="broadcast-metrics">
        {["Open rate", "Click rate"].map((label, i) => (
          <button
            key={label}
            aria-pressed={tab === i}
            disabled={i === 1 && !links}
            onClick={() => select(i)}
          >
            {label}
            <b>{i === 1 && !links ? "No links" : rates[i][5] + "%"}</b>
          </button>
        ))}
      </div>
      <strong aria-live="polite">
        {count(rates[tab][point])} unique {tab ? "clicks" : "opens"} after{" "}
        {times[point]}
      </strong>
      <div className="broadcast-bars">
        {rates[tab].map((rate, i) => (
          <button
            key={i}
            aria-pressed={point === i}
            onClick={() => setPoint(i)}
            aria-label={times[i] + ", " + rate + "%"}
          >
            <span style={{ height: (rate / rates[tab][5]) * 80 + "%" }} />
            {times[i]}
          </button>
        ))}
      </div>
    </section>
  );
}
