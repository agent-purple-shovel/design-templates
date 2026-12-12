import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
  Minus,
  Search,
  Trash2,
} from "lucide-react";
import {
  lifts,
  groups,
  date,
  number,
  valid,
  volume,
  today,
  type Session,
  type SetRow,
} from "./model";

function Field({
  row,
  field,
  index,
  update,
}: {
  row: SetRow;
  field: "reps" | "kg";
  index: number;
  update: (value: number) => void;
}) {
  const value = row[field];
  return (
    <input
      aria-label={row.name + " set " + index + " " + field}
      type="number"
      inputMode={field === "kg" ? "decimal" : "numeric"}
      min={field === "kg" ? 0 : 1}
      max={999}
      step={field === "kg" ? 0.01 : 1}
      value={Number.isNaN(value) ? "" : value}
      onChange={(e) => update(e.target.valueAsNumber)}
    />
  );
}
export default function Workout({
  initial,
  building,
  cancel,
  save,
}: {
  initial: Session;
  building: boolean;
  cancel: () => void;
  save: (s: Session) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [session, setSession] = useState(initial);
  const [build, setBuild] = useState(building);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const { rows, title, day, complete } = session;
  const names = groups(rows);
  const logged = rows.filter((r) => r.done);
  const future = day > today;
  function change(patch: Partial<Session>) {
    setError("");
    setSession({ ...session, ...patch });
  }
  function update(row: SetRow, patch: Partial<SetRow>) {
    change({ rows: rows.map((r) => (r === row ? { ...r, ...patch } : r)) });
  }
  function remove(row: SetRow) {
    change({ rows: rows.filter((r) => r !== row) });
  }
  function finish() {
    if (!title.trim()) return setError("Name your workout to continue.");
    if (!rows.length)
      return setError(
        complete
          ? "Keep at least one set or cancel the edit."
          : "Add an exercise to continue.",
      );
    if (build) {
      if (future) save({ ...session, title: title.trim() });
      else {
        heading.current?.focus();
        setBuild(false);
        setError("");
      }
      return;
    }
    if (!logged.length)
      return setError("Tick at least one set to complete this session.");
    if (!logged.every(valid))
      return setError(
        "Check logged sets. Enter 1–999 whole reps and 0–999 kg (up to two decimal places).",
      );
    save({ ...session, title: title.trim(), rows: logged, complete: true });
  }
  const matches = lifts.filter(
    (l) =>
      l.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      !names.includes(l.name),
  );
  return (
    <main className="tempo-wrap tempo-editor">
      <button className="tempo-link" onClick={cancel}>
        <ArrowLeft size={16} />
        Cancel
      </button>
      <div className="tempo-between tempo-heading">
        <h1 ref={heading} tabIndex={-1}>
          {build ? "Build workout" : complete ? "Edit session" : title}
        </h1>
        <span>{date(day)}</span>
      </div>
      {build ? (
        <section className="tempo-panel">
          <label>
            Workout name
            <input
              maxLength={36}
              placeholder="e.g. Strength A"
              value={title}
              onChange={(e) => change({ title: e.target.value })}
            />
          </label>
        </section>
      ) : (
        <div className="tempo-between tempo-summary">
          <span>
            {logged.length} / {rows.length} sets logged
          </span>
          <strong>{number(volume(logged.filter(valid)))} kg</strong>
        </div>
      )}
      {names.map((name) => {
        const sets = rows.filter((r) => r.name === name);
        const last = sets[sets.length - 1];
        return (
          <section key={name} className="tempo-panel">
            <div className="tempo-between">
              <h2>{name}</h2>
              {build ? (
                <div className="tempo-controls">
                  <button
                    aria-label={"Remove set from " + name}
                    onClick={() => remove(last)}
                  >
                    {sets.length === 1 ? <Trash2 /> : <Minus />}
                  </button>
                  {sets.length} {sets.length === 1 ? "set" : "sets"}
                  <button
                    aria-label={"Add set to " + name}
                    onClick={() => change({ rows: [...rows, { ...last }] })}
                  >
                    <Plus />
                  </button>
                </div>
              ) : (
                <button
                  className="tempo-link"
                  onClick={() =>
                    change({ rows: [...rows, { ...last, done: complete }] })
                  }
                >
                  <Plus size={16} />
                  Add set
                </button>
              )}
            </div>
            {!build && (
              <>
                <div className="tempo-set">
                  <span>Set</span>
                  <span>kg</span>
                  <span>Reps</span>
                  <span>{complete ? "Delete" : "Log"}</span>
                </div>
                {sets.map((r, i) => (
                  <div className="tempo-set" key={i}>
                    <span>{i + 1}</span>
                    <Field
                      row={r}
                      index={i + 1}
                      field="kg"
                      update={(kg) => update(r, { kg })}
                    />
                    <Field
                      row={r}
                      index={i + 1}
                      field="reps"
                      update={(reps) => update(r, { reps })}
                    />
                    {complete ? (
                      <button
                        aria-label={"Delete " + name + " set " + (i + 1)}
                        onClick={() => remove(r)}
                      >
                        <Trash2 size={17} />
                      </button>
                    ) : (
                      <button
                        aria-label={"Log " + name + " set " + (i + 1)}
                        aria-pressed={r.done}
                        onClick={() => update(r, { done: !r.done })}
                      >
                        <Check size={19} />
                      </button>
                    )}
                  </div>
                ))}
              </>
            )}
          </section>
        );
      })}
      {build && (
        <section className="tempo-panel">
          <h2>Add exercises</h2>
          <label className="tempo-search">
            <Search size={18} />
            <input
              aria-label="Find exercise"
              placeholder="Find exercise"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="tempo-library">
            {matches.map((l) => (
              <button
                key={l.name}
                onClick={() => {
                  change({
                    rows: [
                      ...rows,
                      ...Array.from({ length: 3 }, () => ({
                        ...l,
                        done: false,
                      })),
                    ],
                  });
                  setQuery("");
                }}
              >
                <Plus size={15} />
                {l.name}
              </button>
            ))}
            {!matches.length && (
              <p>
                {query
                  ? "No matches. Try another exercise."
                  : "All exercises added."}
              </p>
            )}
          </div>
        </section>
      )}
      <div className="tempo-actions">
        {error && <p role="alert">{error}</p>}
        {!build && !complete && (
          <p>Only ticked sets will count towards your session.</p>
        )}
        <button className="tempo-primary" onClick={finish}>
          {build
            ? future
              ? "Save workout"
              : "Start workout"
            : complete
              ? "Save changes"
              : "Complete session"}
          <ArrowRight size={18} />
        </button>
      </div>
    </main>
  );
}
