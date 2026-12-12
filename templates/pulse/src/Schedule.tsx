import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Coffee,
  Video,
  CircleCheck,
  Plus,
  Clock3,
} from "lucide-react";
import { Portrait } from "./Portrait";
import {
  type Visit,
  breaks,
  clinicians,
  services,
  patients,
  span,
  time,
  clock,
  today,
  shift,
  times,
  dateLabel,
  conflict,
} from "./diary";

export function Filters({
  day,
  choose,
  visible,
  toggle,
}: {
  day: string;
  choose: (day: string) => void;
  visible: number[];
  toggle: (id: number) => void;
}) {
  const [month, setMonth] = useState(day.slice(0, 8) + "01");
  const first = new Date(month);
  const start = shift(month, -((first.getUTCDay() + 6) % 7));
  const last = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const count = Math.ceil((last + ((first.getUTCDay() + 6) % 7)) / 7) * 7;
  return (
    <>
      <div className="pulse-row pulse-month">
        <b>
          {first.toLocaleString("en-AU", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })}
        </b>
        <button
          aria-label="Previous month"
          disabled={month === "1900-01-01"}
          onClick={() => setMonth(shift(month, -1).slice(0, 8) + "01")}
        >
          <ChevronLeft />
        </button>
        <button
          aria-label="Next month"
          disabled={month === "2100-12-01"}
          onClick={() => setMonth(shift(month, last))}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="pulse-calendar">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d}>{d}</span>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const d = shift(start, i);
          return (
            <button
              key={d}
              disabled={d < "1900" || d > "2100-12-31"}
              className={
                d.slice(0, 7) !== month.slice(0, 7) ? "pulse-muted" : ""
              }
              aria-label={dateLabel(d)}
              aria-pressed={day === d}
              onClick={() => choose(d)}
            >
              {Number(d.slice(-2))}
            </button>
          );
        })}
      </div>
      <section className="pulse-options">
        <div className="pulse-row">
          <b>Practitioners</b>
          {visible.length < 4 && (
            <button className="pulse-link" onClick={() => toggle(-1)}>
              Show all
            </button>
          )}
        </div>
        {clinicians.map(([name], id) => (
          <button
            key={name}
            className="pulse-row"
            aria-pressed={visible.includes(id)}
            onClick={() => toggle(id)}
          >
            <span>
              <Check />
            </span>
            {name}
          </button>
        ))}
      </section>
      <section className="pulse-options">
        <b>Appointment types</b>
        {services.map((s, i) => (
          <div key={s} className={"pulse-row pulse-type" + i}>
            <i />
            {s}
          </div>
        ))}
      </section>
    </>
  );
}

function Summary({ v }: { v: Visit }) {
  return (
    <>
      <strong>{patients[v.patient]}</strong>
      {v.arrived && (
        <CircleCheck className="pulse-check" aria-label="Checked in" />
      )}
      <span>{span(v.start, v.length)}</span>
      <small>
        {v.service === 2 && <Video />}
        {services[v.service]}
      </small>
    </>
  );
}
type Props = {
  visits: Visit[];
  day: string;
  visible: number[];
  agenda: boolean;
  edit: (v: Visit) => void;
  add: (staff: number, start: number) => void;
  move: (v: Visit) => void;
};
export function Schedule({
  visits,
  day,
  visible,
  agenda,
  edit,
  add,
  move,
}: Props) {
  const [drag, setDrag] = useState<Visit>();
  const [target, setTarget] = useState<Visit>();
  const entries = visits
    .filter((v) => v.day === day && visible.includes(v.staff))
    .sort((a, b) => a.start - b.start);
  if (agenda)
    return (
      <div className="pulse-agenda">
        {!entries.length && <p>No appointments for this selection.</p>}
        {entries.map((v) => (
          <button
            key={v.id}
            data-visit={v.id}
            className={"pulse-row pulse-type" + v.service}
            onClick={() => edit(v)}
          >
            <i />
            <span>
              {span(v.start, v.length)}
              <strong>{patients[v.patient]}</strong>
              {services[v.service]}
            </span>
            <Portrait id={v.staff} />
            {clinicians[v.staff][0]}
            <ChevronRight />
          </button>
        ))}
      </div>
    );
  function reset() {
    setDrag(undefined);
    setTarget(undefined);
  }
  function slot(e: React.DragEvent, staff: number) {
    if (!drag) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const index = Math.max(
      0,
      Math.min(39, Math.floor(((e.clientY - rect.top) * 40) / rect.height)),
    );
    return { ...drag, staff, start: times[index] };
  }
  return (
    <div
      className="pulse-scroll"
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          setTarget(undefined);
      }}
    >
      <div
        className="pulse-grid"
        style={{
          minWidth: "calc(var(--scale) + " + visible.length + " * var(--lane))",
          gridTemplateColumns:
            "var(--scale) repeat(" +
            visible.length +
            ",minmax(var(--lane),1fr))",
        }}
      >
        <div className="pulse-corner">
          <Clock3 />
        </div>
        {visible.map((id, index) => (
          <div key={id} className="pulse-person pulse-row">
            <Portrait id={id} />
            <div>
              <b>{clinicians[id][0]}</b>
              <span>{clinicians[id][1]}</span>
            </div>
            {visible.length > 1 && (
              <div className="pulse-step">
                {[-1, 1].map((dir) => (
                  <button
                    key={dir}
                    disabled={!visible.includes(visible[index + dir])}
                    aria-label={
                      dir === 1 ? "Next practitioner" : "Previous practitioner"
                    }
                    onClick={(e) => {
                      const person = e.currentTarget.closest(".pulse-person")!;
                      const next =
                        dir === 1
                          ? person.nextElementSibling
                          : person.previousElementSibling;
                      const control =
                        next?.querySelectorAll("button")[dir === 1 ? 1 : 0];
                      const focus = control?.disabled
                        ? next?.querySelector("button:enabled")
                        : control;
                      if (focus instanceof window.HTMLElement)
                        focus.focus({ preventScroll: true });
                      person
                        .closest(".pulse-scroll")
                        ?.scrollBy({ left: dir * person.clientWidth });
                    }}
                  >
                    {dir === 1 ? <ChevronRight /> : <ChevronLeft />}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        <div className="pulse-scale">
          {times
            .filter((t) => t % 60 === 0)
            .map((t) => (
              <span key={t}>{time(t)}</span>
            ))}
          {day === today && <b>10:15</b>}
        </div>
        {visible.map((id) => {
          const [lunch, length] = breaks[id];
          const layout = (start: number, duration: number) => ({
            top: (start - 480) / 6 + "%",
            height: "calc(" + duration / 6 + "% - 4px)",
          });
          return (
            <div
              key={id}
              className="pulse-lane"
              onDragOver={(e) => {
                const v = slot(e, id);
                if (v && (v.start !== target?.start || id !== target.staff))
                  setTarget(v);
              }}
              onDrop={(e) => {
                const v = slot(e, id);
                reset();
                if (v) move(v);
              }}
            >
              {times.map((t) => (
                <button
                  key={t}
                  className="pulse-slot"
                  tabIndex={-1}
                  aria-label={"Book " + clinicians[id][0] + " at " + time(t)}
                  onClick={() => add(id, t)}
                >
                  <Plus />
                  {time(t)}
                </button>
              ))}
              <div className="pulse-break" style={layout(lunch, length)}>
                <Coffee /> Lunch
              </div>
              {entries
                .filter((v) => v.staff === id)
                .map((v) => (
                  <button
                    data-visit={v.id}
                    draggable
                    key={v.id}
                    className={
                      "pulse-event pulse-type" +
                      v.service +
                      " pulse-min" +
                      v.length
                    }
                    style={layout(v.start, v.length)}
                    aria-label={
                      patients[v.patient] +
                      ", " +
                      services[v.service] +
                      ", " +
                      span(v.start, v.length) +
                      ", " +
                      clinicians[id][0] +
                      (v.arrived ? ", checked in" : "")
                    }
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", String(v.id));
                      e.dataTransfer.effectAllowed = "move";
                      setDrag(v);
                    }}
                    onDragEnd={reset}
                    onClick={() => edit(v)}
                  >
                    <Summary v={v} />
                  </button>
                ))}
              {day === today && <div className="pulse-now" />}
              {target?.staff === id && (
                <div
                  className={
                    "pulse-target" +
                    (conflict(target, visits) ? " pulse-invalid" : "")
                  }
                  style={layout(target.start, target.length)}
                >
                  {clock(target.start)} ·{" "}
                  {conflict(target, visits)
                    ? "Conflict"
                    : patients[target.patient]}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
