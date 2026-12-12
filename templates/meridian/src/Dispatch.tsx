import React, { useState } from "react";
import { ArrowLeft, Check, ChevronRight } from "lucide-react";
import { fleet, jobs, canAssign } from "./fleet";
export function Dispatch({
  roster,
  change,
}: {
  roster: number[];
  change: (r: number[]) => void;
}) {
  const [job, edit] = useState(-1);
  const [choice, choose] = useState(-1);
  const [previous, remember] = useState<number[] | null>(null);
  const current = jobs[job];
  if (current)
    return (
      <div className="meridian-box">
        <button className="meridian-back" onClick={() => edit(-1)}>
          <ArrowLeft size={16} /> All dispatches
        </button>
        <h3>{current.place}</h3>
        <p>
          {current.time} · {current.drop}
        </p>
        <p>Assigned to {fleet[roster[job]].driver}</p>
        <label>
          Reassign to
          <select
            onKeyDown={(event) => {
              if (event.key === "Escape") event.stopPropagation();
            }}
            value={choice}
            onChange={(e) => choose(Number(e.target.value))}
          >
            <option value={-1}>Choose a vehicle</option>
            {fleet.map((v, i) => {
              const ok = canAssign(roster, job, i);
              return (
                <option key={v.id} value={i} disabled={!ok}>
                  {v.id} · {v.driver}
                  {ok ? "" : v.speed < 0 ? " (offline)" : " (booked)"}
                </option>
              );
            })}
          </select>
        </label>
        <button
          className="meridian-primary"
          disabled={!canAssign(roster, job, choice)}
          onClick={() => {
            if (!canAssign(roster, job, choice)) return;
            remember(roster);
            change(roster.map((who, i) => (i === job ? choice : who)));
            edit(-1);
          }}
        >
          Confirm reassignment
        </button>
      </div>
    );
  return (
    <>
      <p className="meridian-note">Afternoon pickups · Melbourne depot</p>
      {jobs.map(({ place, time }, i) => (
        <button
          className="meridian-row"
          key={place}
          onClick={() => {
            edit(i);
            choose(-1);
          }}
        >
          <span>{time}</span>
          <span>
            <strong>{place}</strong>
            <small>
              {fleet[roster[i]].id} · {fleet[roster[i]].driver}
            </small>
          </span>
          <ChevronRight size={17} />
        </button>
      ))}
      {previous && (
        <div className="meridian-undo" role="status">
          <Check size={16} />
          Dispatch reassigned
          <button
            onClick={() => {
              change(previous);
              remember(null);
            }}
          >
            Undo
          </button>
        </div>
      )}
    </>
  );
}
