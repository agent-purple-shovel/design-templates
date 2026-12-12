import React from "react";
import { ChevronRight } from "lucide-react";
import {
  type Visit,
  patients,
  clinicians,
  services,
  times,
  time,
  span,
  conflict,
  opening,
} from "./diary";

type Props = {
  draft: Visit;
  visits: Visit[];
  change: (patch: Partial<Visit>) => void;
  save: (v: Visit, remove?: boolean) => void;
  record: (id: number) => void;
};
export function Booking({ draft, visits, change, save, record }: Props) {
  const problem = conflict(draft, visits);
  const suggestion = problem ? opening(draft, visits) : undefined;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(draft);
      }}
    >
      {draft.id === -1 ? (
        <label>
          Patient
          <select
            value={draft.patient}
            onChange={(e) => change({ patient: +e.target.value })}
          >
            {patients.map((p, i) => (
              <option value={i} key={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <button
          type="button"
          className="pulse-history"
          onClick={() => record(draft.patient)}
        >
          <b>{patients[draft.patient]}</b>Patient record <ChevronRight />
        </button>
      )}
      <label>
        Practitioner
        <select
          value={draft.staff}
          onChange={(e) => change({ staff: +e.target.value })}
        >
          {clinicians.map(([p], i) => (
            <option value={i} key={p}>
              {p}
            </option>
          ))}
        </select>
      </label>
      <label>
        Appointment type
        <select
          value={draft.service}
          onChange={(e) => change({ service: +e.target.value })}
        >
          {services.map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label>
        Date
        <input
          type="date"
          value={draft.day}
          min="1900-01-01"
          max="2100-12-31"
          required
          onChange={(e) => change({ day: e.target.value })}
        />
      </label>
      <div className="pulse-row">
        <label>
          Start time
          <select
            value={draft.start}
            onChange={(e) => change({ start: +e.target.value })}
          >
            {times.map((t) => (
              <option value={t} key={t}>
                {time(t)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Duration
          <select
            value={draft.length}
            onChange={(e) => change({ length: +e.target.value })}
          >
            {[15, 30, 45, 60, 75, 90].map((l) => (
              <option value={l} key={l}>
                {l} min
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="pulse-row">
        <input
          type="checkbox"
          checked={draft.arrived}
          onChange={(e) => change({ arrived: e.target.checked })}
        />
        Checked in
      </label>
      {problem && (
        <div role="alert">
          {problem}{" "}
          {suggestion !== undefined ? (
            <button
              className="pulse-link"
              type="button"
              onClick={() => change({ start: suggestion })}
            >
              Use {span(suggestion, draft.length)}
            </button>
          ) : (
            "Choose another time or date."
          )}
        </div>
      )}
      <div className="pulse-row pulse-actions">
        {draft.id !== -1 && (
          <button
            type="button"
            className="pulse-cancel"
            onClick={() => save(draft, true)}
          >
            Cancel appointment
          </button>
        )}
        <button className="pulse-primary" disabled={!!problem}>
          {draft.id !== -1 ? "Save changes" : "Book appointment"}
        </button>
      </div>
    </form>
  );
}
