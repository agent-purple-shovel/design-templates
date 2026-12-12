import React, { useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, X, LockKeyhole, TriangleAlert } from "lucide-react";
import {
  lanes,
  people,
  tags,
  levels,
  days,
  dependency,
  problem,
  dates,
  type Task,
} from "./model";

export function Choice({
  label,
  options,
  value,
  change,
}: {
  label: string;
  options: string[];
  value: number;
  change: (v: number) => void;
}) {
  return (
    <label className="orbit-choice">
      <span>{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(Number(e.target.value))}
      >
        {options.map((name, i) => (
          <option key={name} value={i}>
            {name}
          </option>
        ))}
      </select>
      <ChevronDown size={15} />
    </label>
  );
}

export default function Editor({
  task,
  tasks,
  close,
  save,
}: {
  task: Task;
  tasks: Task[];
  close: () => void;
  save: (t: Task) => void;
}) {
  const [draft, set] = useState(task);
  const [error, fail] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const { parent, blocked, conflict } = dependency(draft, tasks);
  const fresh = !task.title;
  const options = days.map((d) => d + " Sep");
  const update = (patch: Partial<Task>) => {
    set({ ...draft, ...patch });
    fail("");
  };
  const end = parent ? parent.end + 1 + draft.end - draft.start : 0;
  return (
    <dialog
      ref={dialog}
      className="orbit-dialog"
      aria-labelledby="orbit-editor-title"
      onCancel={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const message = problem(draft, tasks);
          if (message) fail(message);
          else save({ ...draft, title: draft.title.trim() });
        }}
      >
        <header>
          <h2 id="orbit-editor-title">
            {fresh ? "New task" : "NVA-" + task.id}
          </h2>
          <button aria-label="Close" type="button" onClick={close}>
            <X size={19} />
          </button>
        </header>
        <label>
          Task name
          <input
            value={draft.title}
            maxLength={80}
            onChange={(e) => update({ title: e.target.value })}
          />
        </label>
        <div className="orbit-pair">
          <Choice
            label="Assignee"
            options={people}
            value={draft.owner}
            change={(owner) => update({ owner })}
          />
          <Choice
            label="Status"
            options={lanes}
            value={draft.lane}
            change={(lane) => update({ lane })}
          />
          <Choice
            label="Priority"
            options={levels}
            value={draft.priority}
            change={(priority) => update({ priority })}
          />
          <Choice
            label="Team"
            options={tags}
            value={draft.tag}
            change={(tag) => update({ tag })}
          />
          <Choice
            label="Start"
            options={options}
            value={draft.start - 7}
            change={(i) => update({ start: i + 7 })}
          />
          <Choice
            label="Finish"
            options={options}
            value={draft.end - 7}
            change={(i) => update({ end: i + 7 })}
          />
        </div>
        {parent && (
          <section className="orbit-notice">
            <strong>
              {blocked ? <LockKeyhole size={15} /> : null}
              {blocked ? "Blocked by" : "Depends on"} {parent.title}
            </strong>
            <p>
              NVA-{parent.id} · {dates(parent)} · {lanes[parent.lane]}
            </p>
            {conflict && draft.end >= draft.start && (
              <>
                <strong className="orbit-warn">
                  <TriangleAlert size={15} />
                  Date conflict
                </strong>
                {end <= 20 ? (
                  <button
                    className="orbit-secondary"
                    type="button"
                    onClick={() => update({ start: parent.end + 1, end })}
                  >
                    Move to {dates({ ...draft, start: parent.end + 1, end })}
                  </button>
                ) : (
                  <p>
                    Shorten this task or bring the prerequisite forward to fit
                    this sprint.
                  </p>
                )}
              </>
            )}
          </section>
        )}
        {error && (
          <p role="alert" className="orbit-warn">
            {error}
          </p>
        )}
        <footer>
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="orbit-primary">
            {fresh ? "Create task" : "Save changes"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
