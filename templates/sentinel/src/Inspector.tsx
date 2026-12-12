import React, { useState, useId } from "react";
import {
  Server,
  ChevronDown,
  Check,
  UserRound,
  Link2,
  Activity,
  Clock3,
  RotateCcw,
  ShieldCheck,
  ArrowUpRight,
  Unlink,
} from "lucide-react";
import { systems, connections, time, analysts, type Incident } from "./model";

export function Severity({ item }: { item: Incident }) {
  return (
    <span className="sentinel-level" data-level={item.severity}>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        aria-hidden="true"
        fill="currentColor"
      >
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={1 + i * 5}
            y={10 - i * 4}
            width="3"
            height={5 + i * 4}
            opacity={
              i < ["", "Low", "Medium", "High"].indexOf(item.severity)
                ? 1
                : 0.24
            }
          />
        ))}
      </svg>
      {item.severity}
    </span>
  );
}
function Trace({ item }: { item: Incident }) {
  const id = useId();
  const values = Array.from({ length: 121 }, (_, i) => {
    const noise = Math.abs(
      Math.sin(i * 2.49 + item.node) * Math.cos(i * 12.03),
    );
    const burst = Math.max(0, 1 - Math.abs(97 - i) / 16);
    return (
      68 -
      11 * noise -
      (i % 23 === 0 ? 11 : 0) -
      burst * (30 + 32 * noise) -
      (i > 100 ? 14 * noise : 0)
    );
  });
  const d = "M" + values.map((y, i) => i * 3 + "," + y).join("L");
  return (
    <div className="sentinel-trace">
      <div>
        {item.metric}
        <strong>
          <ArrowUpRight />
          {item.peak}
        </strong>
      </div>
      <svg
        viewBox="0 0 360 80"
        preserveAspectRatio="none"
        aria-label={item.metric + " in the 15 minutes before detection"}
      >
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor="#ffac16" stopOpacity=".48" />
            <stop offset="1" stopColor="#ffac16" stopOpacity=".02" />
          </linearGradient>
        </defs>
        {[10, 32, 54, 76].map((y) => (
          <path
            key={y}
            d={`M0 ${y}h360`}
            stroke="#34383e"
            strokeDasharray="3 4"
          />
        ))}
        <path d={d + "V80H0Z"} fill={`url(#${id})`} />
        <path
          d={d}
          stroke="#ffb637"
          strokeWidth="1.8"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <footer>
        <span>−15 min</span>
        <span>−10 min</span>
        <span>−5 min</span>
        <span>Detection</span>
      </footer>
    </div>
  );
}
export function Inspector({
  node,
  item,
  now,
  update,
}: {
  node: number;
  item?: Incident;
  now: number;
  update: (item: Incident) => void;
}) {
  const [expanded, toggle] = useState<number[]>([0]);
  const [linking, link] = useState(false);
  const [chosen, choose] = useState<number[]>([]);
  const [error, warn] = useState("");
  const [name, role] = systems[node];
  const host = (
    <div className="sentinel-hostname">
      <Server />
      {name}
      <span>{role}</span>
    </div>
  );
  if (!item)
    return (
      <div className="sentinel-clear">
        <h2>Asset details</h2>
        {host}
        <ShieldCheck />
        No open incidents<h3>Connected systems</h3>
        {connections
          .filter((pair) => pair.includes(node))
          .map((pair) => {
            const [peer, service] = systems[pair.find((n) => n !== node)!];
            return (
              <p key={peer}>
                {peer}
                <span>{service}</span>
              </p>
            );
          })}
      </div>
    );
  function log(change: Partial<Incident>, title: string, detail: string) {
    if (!item) return;
    warn("");
    update({
      ...item,
      ...change,
      history: [{ at: now, title, detail }, ...item.history],
    });
  }
  const { owner, resolved, linked } = item;
  function correlate() {
    if (chosen.length < 2) return warn("Select at least two alerts to link.");
    log(
      { linked: chosen },
      chosen.length + " alerts linked",
      chosen.map((i) => item!.signals[i].title).join(" · "),
    );
    link(false);
  }
  function resolve() {
    if (!owner) return warn("Assign an analyst before resolving.");
    log(
      { resolved: !resolved },
      resolved ? "Reopened" : "Resolved",
      name + " · " + owner,
    );
  }
  return (
    <>
      <div className="sentinel-details">
        <div className="sentinel-meta">
          INC-{item.id}
          <Severity item={item} />
          <span>{resolved ? "Resolved" : owner ? "Assigned" : "Open"}</span>
        </div>
        <h2>{item.title}</h2>
        {host}
        <Trace item={item} />
      </div>
      <div className="sentinel-events">
        <h3>Incident timeline</h3>
        {item.history.map((event, i) => (
          <details key={item.history.length - i}>
            <summary>
              <Check />
              {event.title}
              <time>{time(event.at)}</time>
            </summary>
            <p>{event.detail}</p>
          </details>
        ))}
        {item.signals.map((event, i) => {
          const open = expanded.includes(i);
          const Icon = linked.includes(i)
            ? Link2
            : [Activity, Server, Clock3][i];
          return (
            <div className="sentinel-event" key={i}>
              {linking && (
                <input
                  type="checkbox"
                  aria-label={event.title}
                  checked={chosen.includes(i)}
                  onChange={(e) => {
                    choose(
                      e.target.checked
                        ? [...chosen, i]
                        : chosen.filter((n) => n !== i),
                    );
                    warn("");
                  }}
                />
              )}
              <button
                aria-expanded={open}
                onClick={() =>
                  toggle(
                    open ? expanded.filter((n) => n !== i) : [...expanded, i],
                  )
                }
              >
                {!linking && <Icon />}
                <span>
                  {event.title}
                  <time>{time(event.at)} UTC</time>
                </span>
                <ChevronDown />
              </button>
              {open && <p>{event.detail}</p>}
            </div>
          );
        })}
        {!resolved && (
          <div className="sentinel-links">
            {linking ? (
              <>
                <button
                  onClick={() => {
                    link(false);
                    warn("");
                  }}
                >
                  Cancel
                </button>
                <button onClick={correlate}>
                  <Link2 />
                  Link alerts
                </button>
              </>
            ) : linked.length ? (
              <button
                onClick={() => log({ linked: [] }, "Alerts unlinked", name)}
              >
                <Unlink />
                Unlink alerts
              </button>
            ) : (
              <button
                onClick={() => {
                  choose([]);
                  link(true);
                  warn("");
                }}
              >
                <Link2 />
                Correlate alerts
              </button>
            )}
          </div>
        )}
      </div>
      <div className="sentinel-actions">
        {!resolved && (
          <label>
            <UserRound />
            Assignee<strong>{owner || "Unassigned"}</strong>
            <ChevronDown />
            <select
              aria-label="Assign analyst"
              value={owner}
              onChange={(e) => {
                const value = e.target.value;
                log(
                  { owner: value },
                  value ? "Assigned to " + value : "Assignment removed",
                  name,
                );
              }}
            >
              <option value="">Unassigned</option>
              {analysts.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button disabled={linking} onClick={resolve}>
          {resolved ? (
            <>
              <RotateCcw />
              Reopen incident
            </>
          ) : (
            <>
              <Check />
              Resolve incident
            </>
          )}
        </button>
      </div>
    </>
  );
}
