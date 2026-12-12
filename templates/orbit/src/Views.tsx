import React from "react";
import {
  CalendarDays,
  CircleDashed,
  CircleDot,
  CheckCircle2,
  CircleGauge,
  Plus,
  LockKeyhole,
  TriangleAlert,
} from "lucide-react";
import {
  lanes,
  levels,
  tags,
  days,
  dates,
  dependency,
  type Task,
} from "./model";
import { Portrait, Cover } from "./Art";
type Props = { tasks: Task[]; shown: Task[]; edit: (t: Task) => void };
export function Board({
  tasks,
  shown,
  edit,
  lane,
  select,
  add,
}: {
  lane: number;
  select: (lane: number) => void;
  add: (lane: number) => void;
} & Props) {
  const active =
    shown.some((t) => t.lane === lane) || !shown.length ? lane : shown[0].lane;
  return (
    <>
      <div className="orbit-tabs">
        {lanes.map((name, i) => (
          <button
            key={name}
            aria-pressed={active === i}
            disabled={!shown.some((t) => t.lane === i)}
            onClick={() => select(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="orbit-board">
        {lanes.map((name, i) => {
          const Icon = [CircleDashed, CircleGauge, CircleDot, CheckCircle2][i];
          const group = shown.filter((t) => t.lane === i);
          return (
            <section
              className="orbit-lane"
              key={name}
              data-active={i === active}
            >
              <header>
                <Icon size={17} />
                <h2>{name}</h2>
                <span>{group.length}</span>
                <button aria-label={"Add to " + name} onClick={() => add(i)}>
                  <Plus size={17} />
                </button>
              </header>
              {group.map((t) => {
                const { blocked, conflict } = dependency(t, tasks);
                return (
                  <button
                    className="orbit-card"
                    key={t.id}
                    onClick={() => edit(t)}
                    data-task={t.id}
                  >
                    <span className="orbit-id">
                      NVA-{t.id}
                      <span
                        aria-label={levels[t.priority] + " priority"}
                        title={levels[t.priority] + " priority"}
                        className="orbit-priority"
                        data-level={t.priority}
                      >
                        <i />
                        <i />
                        <i />
                      </span>
                    </span>
                    <strong>{t.title}</strong>
                    {t.art && <Cover phone={t.art === "phone"} />}
                    <span className="orbit-chips">
                      <span data-team={t.tag}>{tags[t.tag]}</span>
                      {blocked && (
                        <span>
                          <LockKeyhole size={12} />
                          Blocked
                        </span>
                      )}
                    </span>
                    <span className="orbit-foot">
                      <span className={conflict ? "orbit-warn" : ""}>
                        {conflict ? (
                          <TriangleAlert aria-label="Date conflict" size={15} />
                        ) : (
                          <CalendarDays size={14} />
                        )}
                        {dates(t)}
                      </span>
                      <Portrait id={t.owner} />
                    </span>
                  </button>
                );
              })}
              {!group.length && <p>No tasks here</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}
export function Timeline({ tasks, shown, edit }: Props) {
  // Keep dependent bars adjacent even when a conflict reverses their dates.
  const rows: Task[] = [];
  function append(t: Task) {
    rows.push(t);
    shown.filter((child) => child.after === t.id).forEach(append);
  }
  shown
    .filter((t) => !shown.some((parent) => parent.id === t.after))
    .sort((a, b) => a.start - b.start || a.end - b.end)
    .forEach(append);
  return (
    <div
      className="orbit-scroll"
      tabIndex={0}
      role="region"
      aria-label="Sprint schedule"
    >
      <div className="orbit-time">
        <header>
          <strong>September 2026</strong>
          {days.map((d, i) => (
            <span key={d}>
              {"MTWTFSS"[i % 7]}
              <b>{d}</b>
            </span>
          ))}
        </header>
        <div className="orbit-lines">
          <svg
            aria-hidden="true"
            viewBox={"0 0 1400 " + rows.length * 56}
            preserveAspectRatio="none"
          >
            {rows.map((t, i) => {
              const j = rows.findIndex((r) => r.id === t.after);
              if (j < 0) return null;
              const x = (rows[j].end - 6) * 100 - 14;
              const y = j * 56 + 40;
              const to = (t.start - 7) * 100 + 14;
              const dy = i * 56 + 15;
              return (
                <path
                  key={t.id}
                  d={`M${x} ${y} V${y + 16} H${to} V${dy} m-6 -6 l6 6 6 -6`}
                  fill="none"
                  stroke={dependency(t, tasks).conflict ? "#ffac96" : "#b3a4ed"}
                  strokeWidth="1.5"
                />
              );
            })}
          </svg>
        </div>
        {rows.map((t) => {
          const { blocked, conflict } = dependency(t, tasks);
          return (
            <button
              key={t.id}
              data-task={t.id}
              onClick={() => edit(t)}
              aria-label={
                t.title +
                ", " +
                dates(t) +
                (blocked ? ", blocked" : "") +
                (conflict ? ", date conflict" : "")
              }
            >
              <strong>
                <Portrait id={t.owner} />
                <span>{t.title}</span>
                <small>{dates(t)}</small>
              </strong>
              <span
                className="orbit-bar"
                data-conflict={conflict}
                data-team={t.tag}
                style={{
                  gridColumn: t.start - 5 + " / span " + (t.end - t.start + 1),
                }}
              >
                {conflict ? (
                  <TriangleAlert size={15} />
                ) : blocked ? (
                  <LockKeyhole size={13} />
                ) : null}
                {t.end > t.start ? dates(t) : t.start}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
